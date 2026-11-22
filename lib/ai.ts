import "server-only";
import OpenAI from "openai";
import type { z } from "zod";
import { mockAi } from "@/lib/ai-mock";

/**
 * The ONE place that talks to the AI provider (OpenRouter, OpenAI-compatible).
 * - Server only: the key never reaches the browser.
 * - Every call returns JSON that is checked against a zod schema.
 * - One retry, a timeout per attempt, then a friendly AiError.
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

export type AiTask = "tailor_resume";

type AiCall<T> = {
  /** Which job this is (used for logs and by the test-mode AI). */
  task: AiTask;
  /** SMART for résumé, brief, questions, scorecard. FAST for live turns and practice feedback. */
  model: "smart" | "fast";
  system: string;
  user: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
  timeoutMs?: number;
};

/** Test mode: a fake AI that only the automated tests switch on. Never active in production. */
export function aiMockEnabled() {
  return process.env.LLM_MOCK === "1" && process.env.VERCEL_ENV !== "production";
}

let client: OpenAI | null = null;
function getClient() {
  const baseURL = process.env.LLM_BASE_URL;
  const apiKey = process.env.LLM_API_KEY;
  if (!baseURL || !apiKey) {
    throw new AiError("LLM_BASE_URL or LLM_API_KEY is missing in .env.local", "The AI isn't set up yet. Ask the site owner to add the AI key.");
  }
  client ??= new OpenAI({
    baseURL,
    apiKey,
    maxRetries: 0, // we retry ourselves, once
    defaultHeaders: { "X-Title": "Offerazi" },
  });
  return client;
}

function modelName(kind: "smart" | "fast") {
  const name = kind === "smart" ? process.env.LLM_MODEL_SMART : process.env.LLM_MODEL_FAST;
  if (!name) throw new AiError(`LLM_MODEL_${kind.toUpperCase()} is missing in .env.local`, "The AI isn't set up yet. Ask the site owner to add the AI model names.");
  return name;
}

/** Pulls the first JSON object out of a reply (some models wrap JSON in ``` fences). */
function parseJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new Error("Reply was not JSON");
  }
}

async function attempt<T>(call: AiCall<T>): Promise<T> {
  let raw: unknown;
  if (aiMockEnabled()) {
    raw = await mockAi(call.task, call.user);
  } else {
    const res = await getClient().chat.completions.create(
      {
        model: modelName(call.model),
        temperature: 0.2,
        max_tokens: call.maxTokens ?? 4000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: `${call.system}\n\nReply with one JSON object only. No prose, no markdown.` },
          { role: "user", content: call.user },
        ],
      },
      { timeout: call.timeoutMs ?? 90_000 },
    );
    const text = res.choices[0]?.message?.content;
    if (!text) throw new Error(`Empty reply (finish_reason: ${res.choices[0]?.finish_reason ?? "unknown"})`);
    raw = parseJson(text);
  }
  const parsed = call.schema.safeParse(raw);
  if (!parsed.success) throw new Error(`Reply failed schema check: ${parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  return parsed.data;
}

/** Runs an AI call: validated JSON, one retry, then a friendly AiError. */
export async function aiJson<T>(call: AiCall<T>): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < 2; i++) {
    try {
      return await attempt(call);
    } catch (err) {
      if (err instanceof AiError) throw err; // setup problems won't fix themselves on retry
      lastError = err;
      console.error(`[ai] ${call.task} attempt ${i + 1} failed:`, err instanceof Error ? err.message : err);
      // Account problems (bad key, no credits, unknown model) won't fix themselves on retry.
      const status = (err as { status?: unknown }).status;
      if (typeof status === "number" && [400, 401, 402, 403, 404].includes(status)) break;
    }
  }
  throw new AiError(`${call.task} failed twice: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}
