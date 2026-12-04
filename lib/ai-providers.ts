/**
 * The free AI providers Offerazi can use, and the order it tries them in.
 * All of them speak the OpenAI "chat completions" format, so one client works for every one.
 *
 * Plain data, no imports: lib/ai.ts uses it, and so does `npm run ai:check` (scripts/ai-check.mjs).
 * Every model can be swapped in .env.local without touching code, e.g. GEMINI_MODEL_SMART=...
 */

export type ProviderId = "gemini" | "groq" | "nvidia" | "openrouter" | "kimi" | "cloudflare";
export type Tier = "smart" | "fast";
type Env = Record<string, string | undefined>;

export type Provider = {
  id: ProviderId;
  label: string;
  /** The .env.local lines this provider needs. If any is empty, the provider is skipped. */
  needs: string[];
  baseURL: (env: Env) => string;
  apiKey: (env: Env) => string | undefined;
  /** Default model for each tier. Override with <ID>_MODEL_SMART / <ID>_MODEL_FAST in .env.local. */
  models: Record<Tier, string>;
  /** Extra request fields this provider understands (others would reject them). */
  extra?: Record<string, unknown>;
  /** Extra fields for one tier only (e.g. switch "thinking" off for quick replies). */
  extraFor?: Partial<Record<Tier, Record<string, unknown>>>;
  headers?: Record<string, string>;
};

export const PROVIDERS: Record<ProviderId, Provider> = {
  gemini: {
    id: "gemini",
    label: "Google Gemini",
    needs: ["GEMINI_API_KEY"],
    baseURL: () => "https://generativelanguage.googleapis.com/v1beta/openai/",
    apiKey: (env) => env.GEMINI_API_KEY,
    models: { smart: "gemini-3.6-flash", fast: "gemini-3.5-flash-lite" },
  },
  groq: {
    id: "groq",
    label: "Groq",
    needs: ["GROQ_API_KEY"],
    baseURL: () => "https://api.groq.com/openai/v1",
    apiKey: (env) => env.GROQ_API_KEY,
    models: { smart: "openai/gpt-oss-120b", fast: "openai/gpt-oss-120b" },
    // gpt-oss "thinks" before answering; keep that short so live turns stay quick.
    extra: { reasoning_effort: "low" },
  },
  nvidia: {
    id: "nvidia",
    label: "NVIDIA NIM",
    needs: ["NVIDIA_API_KEY"],
    baseURL: () => "https://integrate.api.nvidia.com/v1",
    apiKey: (env) => env.NVIDIA_API_KEY,
    models: { smart: "nvidia/nemotron-3-ultra-550b-a55b", fast: "nvidia/nemotron-3.5-lightning-30b-a3b" },
    // The quick model "thinks" by default, which is slow and can leave the reply empty. Off for FAST.
    extraFor: { fast: { chat_template_kwargs: { enable_thinking: false } } },
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter (free models)",
    needs: ["OPENROUTER_API_KEY"],
    baseURL: () => "https://openrouter.ai/api/v1",
    apiKey: (env) => env.OPENROUTER_API_KEY,
    // Only ":free" models. lib/ai.ts refuses any OpenRouter model without the ":free" ending.
    models: { smart: "google/gemma-4-31b-it:free", fast: "google/gemma-4-26b-a4b-it:free" },
    headers: { "X-Title": "Offerazi" },
  },
  kimi: {
    id: "kimi",
    label: "Kimi (Moonshot AI)",
    needs: ["KIMI_API_KEY"],
    // International platform (platform.moonshot.ai). China accounts: set KIMI_BASE_URL=https://api.moonshot.cn/v1
    baseURL: (env) => env.KIMI_BASE_URL?.trim() || "https://api.moonshot.ai/v1",
    apiKey: (env) => env.KIMI_API_KEY,
    // Kimi models always "think" first, so they're strong but slow: used for SMART tasks only.
    models: { smart: "kimi-k3.1-pro", fast: "kimi-k3.1-pro" },
  },
  cloudflare: {
    id: "cloudflare",
    label: "Cloudflare Workers AI",
    needs: ["CLOUDFLARE_ACCOUNT_ID", "CLOUDFLARE_API_TOKEN"],
    baseURL: (env) => `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID ?? ""}/ai/v1`,
    apiKey: (env) => env.CLOUDFLARE_API_TOKEN,
    models: { smart: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", fast: "@cf/meta/llama-3.3-70b-instruct-fp8-fast" },
  },
};

/** One stop on a route: a provider and which of its models to use. */
export type Step = { provider: ProviderId; tier: Tier };

/** SMART = resume, company brief, questions, scorecard. FAST = interview turns, practice feedback. */
export const ROUTES: Record<Tier, Step[]> = {
  smart: [
    { provider: "gemini", tier: "smart" },
    { provider: "openrouter", tier: "smart" },
    { provider: "nvidia", tier: "smart" },
    { provider: "kimi", tier: "smart" },
    { provider: "cloudflare", tier: "smart" },
  ],
  fast: [
    { provider: "groq", tier: "fast" },
    { provider: "nvidia", tier: "fast" },
    { provider: "cloudflare", tier: "fast" },
    { provider: "gemini", tier: "fast" }, // Flash-Lite
  ],
};

export function hasKeys(p: Provider, env: Env) {
  return p.needs.every((name) => (env[name] ?? "").trim().length > 0);
}

/** The extra request fields for a provider at a tier. */
export function extraFor(p: Provider, tier: Tier): Record<string, unknown> {
  return { ...p.extra, ...p.extraFor?.[tier] };
}

export function modelFor(p: Provider, tier: Tier, env: Env) {
  const override = env[`${p.id.toUpperCase()}_MODEL_${tier.toUpperCase()}`]?.trim();
  return override || p.models[tier];
}
