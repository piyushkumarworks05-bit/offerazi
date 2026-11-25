// Checks every AI provider you have a key for: is the key accepted, does each chosen model exist,
// and does it answer a tiny JSON question? Keys are never printed.
// Run:  npm run ai:check
import { PROVIDERS, ROUTES, extraFor, hasKeys, modelFor } from "../lib/ai-providers.ts";

const env = process.env;
const pad = (s, n) => String(s).padEnd(n);
// Never print a key, even one pasted into the wrong line.
const secrets = Object.values(PROVIDERS).flatMap((p) => p.needs.map((n) => env[n]?.trim())).filter((v) => v && v.length >= 8);
const hide = (text) => secrets.reduce((t, v) => t.split(v).join("[hidden]"), String(text));

async function listModels(p) {
  try {
    const res = await fetch(`${p.baseURL(env).replace(/\/$/, "")}/models`, {
      headers: { Authorization: `Bearer ${p.apiKey(env)}` },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return { error: `HTTP ${res.status}` };
    const body = await res.json();
    const items = Array.isArray(body.data) ? body.data : Array.isArray(body.result) ? body.result : [];
    return { ids: new Set(items.map((m) => String(m.id ?? m.name ?? "").replace(/^models\//, ""))) };
  } catch (e) {
    return { error: e.message };
  }
}

async function tryModel(p, tier, model) {
  const t0 = Date.now();
  try {
    const res = await fetch(`${p.baseURL(env).replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${p.apiKey(env)}`, "Content-Type": "application/json", ...(p.headers ?? {}) },
      body: JSON.stringify({
        model,
        max_tokens: 300,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Reply with one JSON object only." },
          { role: "user", content: 'Return {"ok": true, "word": "<any one word>"}' },
        ],
        ...extraFor(p, tier),
      }),
      signal: AbortSignal.timeout(60_000),
    });
    const secs = ((Date.now() - t0) / 1000).toFixed(1);
    const text = await res.text();
    if (!res.ok) return `FAIL  HTTP ${res.status} in ${secs}s: ${text.replace(/\s+/g, " ").slice(0, 220)}`;
    const content = JSON.parse(text).choices?.[0]?.message?.content ?? "";
    const json = content.replace(/<think>[\s\S]*?<\/think>/gi, "").match(/\{[\s\S]*\}/)?.[0];
    try {
      return JSON.parse(json ?? "").ok === true ? `OK    ${secs}s` : `ODD   ${secs}s: ${content.slice(0, 120)}`;
    } catch {
      return `ODD   ${secs}s, not JSON: ${content.slice(0, 120)}`;
    }
  } catch (e) {
    return `FAIL  ${e.message}`;
  }
}

console.log("\nAI provider check (keys are never shown)\n");
for (const p of Object.values(PROVIDERS)) {
  if (!hasKeys(p, env)) {
    console.log(`${pad(p.label, 26)} skipped: add ${p.needs.join(" and ")} to .env.local`);
    continue;
  }
  const list = await listModels(p);
  const tiers = [...new Set(["smart", "fast"].filter((t) => ROUTES[t].some((s) => s.provider === p.id)))];
  for (const tier of tiers) {
    const model = modelFor(p, tier, env);
    const listed = list.ids ? (list.ids.has(model) ? "listed" : "NOT LISTED") : `list failed (${list.error})`;
    console.log(hide(`${pad(p.label, 26)} ${pad(tier.toUpperCase(), 6)} ${pad(model, 44)} ${pad(listed, 12)} ${await tryModel(p, tier, model)}`));
    if (listed === "NOT LISTED" && list.ids.size <= 60) console.log(`${pad("", 26)}        available: ${[...list.ids].join(", ")}`);
  }
}
console.log("\nRoutes: SMART " + ROUTES.smart.map((s) => s.provider).join(" → ") + "   FAST " + ROUTES.fast.map((s) => s.provider).join(" → ") + "\n");
