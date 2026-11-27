import "server-only";
import OpenAI from "openai";
import type { z } from "zod";
import { mockAi } from "@/lib/ai-mock";
import { PROVIDERS, ROUTES, extraFor, hasKeys, modelFor, type Provider, type ProviderId, type Step, type Tier } from "@/lib/ai-providers";

/**
 * The ONE place that talks to AI. It walks a chain of free providers (see lib/ai-providers.ts):
 * - Server only: keys never reach the browser.
 * - Providers whose keys are missing in .env.local are skipped.
 * - Rate limit, used-up quota, timeout, server error or a reply that fails the JSON schema → try the next one.
 * - A provider that hit its limit (or has a bad key) sits out for a while, so we stop knocking on it.
 * - With `stickyKey` (one mock-interview round), the provider that started keeps answering unless it fails.
 * - Which provider answered goes to the server log only. Users only ever see a friendly message.
 */

export const AI_FRIENDLY_ERROR = "Naisha's stuck in traffic. Try again.";

export class AiError extends Error {
  readonly userMessage: string;
  constructor(detail: string, userMessage = AI_FRIENDLY_ERROR) {
    super(detail);
    this.name = "AiError";
    this.userMessage = userMessage;
  }
}

export type AiTask = "tailor_resume" | "company_brief" | "questions" | "practice_feedback" | "hint" | "model_answer" | "interview_turn" | "scorecard";

type AiCall<T> = {
  /** Which job this is (used for logs and by the test-mode AI). */
  task: AiTask;
  /** SMART for résumé, brief, questions, scorecard. FAST for live turns and practice feedback. */
  model: Tier;
  system: string;
  user: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
  /** Time limit for each provider attempt. */
  timeoutMs?: number;
  /** Keep using the same provider for calls that share this key (e.g. one interview round). */
  stickyKey?: string;
};

/** Test mode: a fake AI that only the automated tests switch on. Never active in production. */
export function aiMockEnabled() {
  return process.env.LLM_MOCK === "1" && process.env.VERCEL_ENV !== "production";
}

// ---------- memory shared by all requests in this server process ----------

type Memory = {
  clients: Map<ProviderId, OpenAI>;
  /** "gemini" or "gemini:gemini-3.6-flash" → time it may be tried again. */
  coolUntil: Map<string, number>;
  sticky: Map<string, { slot: string; at: number }>;
};
const mem: Memory = ((globalThis as unknown as { __offeraziAi?: Memory }).__offeraziAi ??= {
  clients: new Map(),
  coolUntil: new Map(),
  sticky: new Map(),
});

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const STICKY_FOR = 3 * 60 * MINUTE;

function client(p: Provider) {
  let c = mem.clients.get(p.id);
  if (!c) {
    c = new OpenAI({ baseURL: p.baseURL(process.env), apiKey: p.apiKey(process.env)!, maxRetries: 0, defaultHeaders: p.headers });
    mem.clients.set(p.id, c);
  }
  return c;
}

const slotOf = (s: Step, model: string) => `${s.provider}:${model}`;

function coolingFor(key: string) {
  const until = mem.coolUntil.get(key) ?? 0;
  return until > Date.now() ? until - Date.now() : 0;
}

function coolDown(key: string, ms: number) {
  mem.coolUntil.set(key, Math.max(mem.coolUntil.get(key) ?? 0, Date.now() + ms));
}

// ---------- understanding failures ----------

type Failure = {
  /** limit: rate limit or quota. auth: bad key / no access. model: model not found. */
  kind: "limit" | "auth" | "model" | "timeout" | "server" | "bad_request" | "bad_output";
  detail: string;
  retryAfterMs?: number;
};

class BadOutput extends Error {}

function retryAfter(err: unknown) {
  const h = (err as { headers?: Headers | Record<string, string> }).headers;
  const raw = h instanceof Headers ? h.get("retry-after") : h?.["retry-after"];
  const secs = raw ? Number(raw) : NaN;
  return Number.isFinite(secs) && secs > 0 ? secs * SECOND : undefined;
}

/** Removes any provider key or ID from text before it is logged. */
function hideSecrets(text: string) {
  const env = process.env;
  return Object.values(PROVIDERS)
    .flatMap((p) => p.needs.map((n) => env[n]?.trim()))
    .filter((v): v is string => !!v && v.length >= 8)
    .reduce((t, v) => t.split(v).join("[hidden]"), text);
}

function classify(err: unknown): Failure {
  const detail = hideSecrets(err instanceof Error ? err.message : String(err));
  if (err instanceof BadOutput) return { kind: "bad_output", detail };
  if (err instanceof OpenAI.APIConnectionTimeoutError || (err instanceof Error && /timed? ?out|aborted/i.test(err.message))) return { kind: "timeout", detail };
  const status = (err as { status?: unknown }).status;
  if (typeof status === "number") {
    // "Insufficient balance" / "recharge" (sometimes sent as 429) is an account problem, not a busy minute.
    if (/insufficient.?balance|recharge|billing|payment required|credits?/i.test(detail)) return { kind: "auth", detail };
    if (status === 429 || /quota|rate.?limit|exhausted/i.test(detail)) return { kind: "limit", detail, retryAfterMs: retryAfter(err) };
    if (status === 401 || status === 402 || status === 403) return { kind: "auth", detail };
    if (status === 404) return { kind: "model", detail };
    if (status >= 500) return { kind: "server", detail };
    return { kind: "bad_request", detail };
  }
  if (err instanceof OpenAI.APIConnectionError) return { kind: "server", detail };
  return { kind: "server", detail };
}

/** How long a slot (provider + model) or a whole provider sits out after a failure. */
function applyCooldown(f: Failure, provider: ProviderId, slot: string) {
  switch (f.kind) {
    case "limit":
      // Per-minute limits clear fast; daily quotas don't, but a minute later we'll just get told again cheaply.
      return coolDown(slot, Math.min(Math.max(f.retryAfterMs ?? MINUTE, 20 * SECOND), 15 * MINUTE));
    case "auth":
      return coolDown(provider, 10 * MINUTE); // bad key or no credit: affects every model
    case "model":
      return coolDown(slot, 10 * MINUTE);
    case "timeout":
    case "server":
      return coolDown(slot, 30 * SECOND);
    default:
      return; // bad request / bad output: just move on, the next call may be fine
  }
}

// ---------- one attempt ----------

/** Pulls the first JSON object out of a reply (some models add ``` fences or <think> notes). */
function parseJson(text: string): unknown {
  const trimmed = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }
    throw new BadOutput("Reply was not JSON");
  }
}

function check<T>(schema: z.ZodType<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new BadOutput(`Reply failed schema check: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  return parsed.data;
}

async function ask<T>(p: Provider, tier: Tier, model: string, call: AiCall<T>): Promise<T> {
  const res = await client(p).chat.completions.create(
    {
      model,
      temperature: 0.2,
      max_tokens: call.maxTokens ?? 4000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${call.system}\n\nReply with one JSON object only. No prose, no markdown.` },
        { role: "user", content: call.user },
      ],
      ...extraFor(p, tier),
    } as OpenAI.Chat.ChatCompletionCreateParamsNonStreaming,
    { timeout: call.timeoutMs ?? (call.model === "smart" ? 90 * SECOND : 25 * SECOND) },
  );
  const choice = res.choices[0];
  const text = choice?.message?.content;
  if (!text) throw new BadOutput(`Empty reply (finish_reason: ${choice?.finish_reason ?? "unknown"})`);
  if (choice.finish_reason === "length") throw new BadOutput("Reply was cut off (too long)");
  return check(call.schema, parseJson(text));
}

// ---------- the chain ----------

type Stop = { step: Step; provider: Provider; model: string; slot: string };

/** The route for this call: keyed providers only, the sticky one first. */
function plan(call: AiCall<unknown>): Stop[] {
  const stops: Stop[] = [];
  for (const step of ROUTES[call.model]) {
    const provider = PROVIDERS[step.provider];
    if (!hasKeys(provider, process.env)) continue;
    const model = modelFor(provider, step.tier, process.env);
    if (provider.id === "openrouter" && !model.endsWith(":free")) {
      console.warn(`[ai] skipping OpenRouter model "${model}": only ":free" models are allowed`);
      continue;
    }
    stops.push({ step, provider, model, slot: slotOf(step, model) });
  }
  const sticky = call.stickyKey ? mem.sticky.get(call.stickyKey) : undefined;
  if (sticky && Date.now() - sticky.at < STICKY_FOR) {
    const i = stops.findIndex((s) => s.slot === sticky.slot);
    if (i > 0) stops.unshift(...stops.splice(i, 1));
  }
  return stops;
}

function remember(stickyKey: string | undefined, slot: string) {
  if (!stickyKey) return;
  mem.sticky.set(stickyKey, { slot, at: Date.now() });
  if (mem.sticky.size > 500) {
    const cutoff = Date.now() - STICKY_FOR;
    for (const [k, v] of mem.sticky) if (v.at < cutoff) mem.sticky.delete(k);
  }
}

async function runMock<T>(call: AiCall<T>): Promise<T> {
  // The fake AI keeps the old "one retry" behaviour, which the tests rely on.
  let last: unknown;
  for (let i = 0; i < 2; i++) {
    try {
      const value = check(call.schema, await mockAi(call.task, call.user));
      console.info(`[ai] ${call.task} answered by mock`);
      return value;
    } catch (err) {
      last = err;
      console.error(`[ai] ${call.task} mock attempt ${i + 1} failed:`, err instanceof Error ? err.message : err);
    }
  }
  throw new AiError(`${call.task} failed twice: ${last instanceof Error ? last.message : String(last)}`);
}

/** Runs an AI call down the provider chain and returns JSON that passed the schema, or throws a friendly AiError. */
export async function aiJson<T>(call: AiCall<T>): Promise<T> {
  if (aiMockEnabled()) return runMock(call);

  const stops = plan(call as AiCall<unknown>);
  if (stops.length === 0) {
    throw new AiError(
      `No AI provider keys for ${call.model.toUpperCase()} tasks in .env.local`,
      "The AI isn't set up yet. Ask the site owner to add an AI key.",
    );
  }

  const tried: string[] = [];
  const started = Date.now();
  for (const stop of stops) {
    const wait = Math.max(coolingFor(stop.provider.id), coolingFor(stop.slot));
    if (wait > 0) {
      tried.push(`${stop.slot} (cooling ${Math.ceil(wait / SECOND)}s)`);
      continue;
    }
    const t0 = Date.now();
    try {
      const value = await ask(stop.provider, stop.step.tier, stop.model, call);
      remember(call.stickyKey, stop.slot);
      const fellBack = tried.length ? ` after ${tried.length} skipped/failed` : "";
      console.info(`[ai] ${call.task} answered by ${stop.provider.id} (${stop.model}) in ${((Date.now() - t0) / SECOND).toFixed(1)}s${fellBack}`);
      return value;
    } catch (err) {
      const f = classify(err);
      applyCooldown(f, stop.provider.id, stop.slot);
      tried.push(`${stop.slot} (${f.kind})`);
      console.warn(`[ai] ${call.task}: ${stop.provider.id} (${stop.model}) failed [${f.kind}] ${f.detail.slice(0, 300)}`);
    }
  }
  throw new AiError(`${call.task} failed on every provider in ${((Date.now() - started) / SECOND).toFixed(1)}s: ${tried.join(", ")}`);
}
