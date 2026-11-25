import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { aiMockEnabled } from "@/lib/ai";

/**
 * Reads a company's own public website: the homepage plus up to 5 useful inner pages
 * (about, team, careers, news…). Only that one site, only http(s), never private network
 * addresses, with a time limit and a size cap on every page.
 */

export type SitePage = { url: string; title: string; text: string };
export type SiteResult = { ok: true; site: string; pages: SitePage[] } | { ok: false; message: string; code: "job_board" | "bad_url" | "unreachable" | "empty" };

const PAGE_TIMEOUT_MS = 8000;
const MAX_BYTES = 600_000;
const MAX_TEXT_PER_PAGE = 5000;
const MAX_INNER_PAGES = 5;

/** Hiring sites: a link there is a job ad, not the company's own website. */
const JOB_BOARDS = [
  "linkedin.com", "naukri.com", "indeed.com", "indeed.co.in", "glassdoor.com", "glassdoor.co.in", "wellfound.com", "angel.co",
  "lever.co", "greenhouse.io", "myworkdayjobs.com", "workday.com", "instahyre.com", "iimjobs.com", "cutshort.io", "ashbyhq.com",
  "smartrecruiters.com", "hirist.tech", "hirist.com", "foundit.in", "internshala.com", "unstop.com", "keka.com", "darwinbox.in",
  "zohorecruit.com", "zohorecruit.in", "freshteam.com", "recruitee.com", "workable.com", "breezy.hr", "jobvite.com", "monster.com",
  "shine.com", "apna.co", "forms.gle", "docs.google.com", "notion.site", "typeform.com",
];

const USEFUL = /(about|company|team|leadership|founder|story|mission|careers?|jobs|culture|life|news|press|media|blog|product|platform|solutions?|customers?|investors?|funding)/i;
const SKIP = /\.(pdf|jpe?g|png|gif|svg|webp|zip|mp4|mp3|css|js|xml|json)(\?|$)|\/(login|signin|signup|register|cart|checkout|privacy|terms|cookie|legal|tag|category|author|wp-)/i;

const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.toLowerCase();
  } catch {
    return "";
  }
};
const baseDomain = (host: string) => host.replace(/^(www|careers|career|jobs|job|apply|hire|hiring|work|join|talent)\./, "");
const sameSite = (a: string, b: string) => baseDomain(a) === baseDomain(b) || a.endsWith(`.${baseDomain(b)}`) || b.endsWith(`.${baseDomain(a)}`);

export function isJobBoard(host: string) {
  return JOB_BOARDS.some((d) => host === d || host.endsWith(`.${d}`));
}

/** "careers.acme.in/jobs/1" → "https://careers.acme.in/jobs/1" (or null if it isn't a web address). */
export function normaliseUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".") || u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
}

function privateAddress(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const mapped = v.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? privateAddress(mapped[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

async function safeHost(host: string) {
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
  if (isIP(host)) return !privateAddress(host);
  try {
    const addrs = await lookup(host, { all: true });
    return addrs.length > 0 && addrs.every((a) => !privateAddress(a.address));
  } catch {
    return false;
  }
}

/** One page: follows up to 3 redirects (each checked), HTML only, size-capped. */
async function fetchHtml(url: string): Promise<{ url: string; html: string } | null> {
  let current = url;
  for (let hop = 0; hop < 4; hop++) {
    const host = hostOf(current);
    if (!(await safeHost(host))) return null;
    let res: Response;
    try {
      res = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(PAGE_TIMEOUT_MS),
        headers: { "user-agent": "Mozilla/5.0 (compatible; OfferaziBot/1.0; interview prep)", accept: "text/html,application/xhtml+xml" },
        cache: "no-store",
      });
    } catch {
      return null;
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) return null;
      current = new URL(loc, current).toString();
      continue;
    }
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html") || !res.body) return null;
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (size < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    void reader.cancel().catch(() => {});
    return { url: current, html: new TextDecoder().decode(Buffer.concat(chunks)) };
  }
  return null;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…", rupee: "₹" };
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });

export function htmlToText(html: string) {
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const metaDesc = decode(html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? "").trim();
  const body = html
    .replace(/<(script|style|noscript|svg|iframe|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|li|h[1-6]|section|article|tr|br|header|footer)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ");
  const text = decode(body)
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 2)
    .filter((l, i, all) => all.indexOf(l) === i)
    .join("\n");
  return { title, text: [metaDesc, text].filter(Boolean).join("\n").slice(0, MAX_TEXT_PER_PAGE) };
}

function innerLinks(html: string, pageUrl: string, site: string) {
  const seen = new Set<string>();
  const out: { url: string; score: number }[] = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u: URL;
    try {
      u = new URL(decode(m[1]), pageUrl);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || !sameSite(u.hostname.toLowerCase(), site)) continue;
    u.hash = "";
    u.search = "";
    const href = u.toString().replace(/\/$/, "");
    if (seen.has(href) || href === pageUrl.replace(/\/$/, "") || SKIP.test(u.pathname)) continue;
    seen.add(href);
    const label = m[2].replace(/<[^>]+>/g, " ");
    const score = (USEFUL.test(u.pathname) ? 2 : 0) + (USEFUL.test(label) ? 1 : 0) - u.pathname.split("/").length * 0.1;
    if (score > 0) out.push({ url: href, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, MAX_INNER_PAGES).map((l) => l.url);
}

/** Test mode: a pretend website, so the automated tests never touch the internet. */
function mockSite(start: string): SiteResult {
  const host = baseDomain(hostOf(start));
  if (host.includes("unreachable")) return { ok: false, code: "unreachable", message: `We couldn't open ${host}. Check the address, or try again later.` };
  const origin = `https://${host}`;
  return {
    ok: true,
    site: origin,
    pages: [
      { url: `${origin}/`, title: "Home", text: "We build simple money tools for small shops in India.\nTrusted by 20,000 merchants across 40 cities." },
      { url: `${origin}/about`, title: "About us", text: "Founded in 2021 in Bengaluru by Asha Rao (CEO) and Vikram Shetty (CTO).\nWe raised a seed round led by Example Ventures in 2023." },
      { url: `${origin}/careers`, title: "Careers", text: "We work in small teams of five. We write things down and ship every week.\nOur values: be honest, be curious, keep it simple." },
      { url: `${origin}/blog/launch`, title: "Launching Ledger Lite", text: "March 2026: we launched Ledger Lite, a free bookkeeping app for kirana stores." },
    ],
  };
}

/** Reads the company's website. Tries the main domain first when given a careers/jobs address. */
export async function readCompanySite(companyUrl: string): Promise<SiteResult> {
  const start = normaliseUrl(companyUrl);
  if (!start) return { ok: false, code: "bad_url", message: "That doesn't look like a website address. Add the company's site, like acme.com." };
  const host = hostOf(start);
  if (isJobBoard(host)) {
    return { ok: false, code: "job_board", message: `That link is a job site (${baseDomain(host)}), not the company's own website. Add their website and we'll read it.` };
  }
  if (aiMockEnabled()) return mockSite(start);

  const root = baseDomain(host);
  const candidates = [...new Set([`https://${root}/`, `https://www.${root}/`, new URL(start).origin + "/"])];
  let home: { url: string; html: string } | null = null;
  for (const c of candidates) {
    home = await fetchHtml(c);
    if (home) break;
  }
  if (!home) return { ok: false, code: "unreachable", message: `We couldn't open ${root}. Check the address, or try again in a minute.` };

  const site = hostOf(home.url);
  const pages: SitePage[] = [];
  const first = htmlToText(home.html);
  if (first.text.length > 40) pages.push({ url: home.url, ...first });

  const links = innerLinks(home.html, home.url, site);
  const results = await Promise.all(links.map((l) => fetchHtml(l)));
  for (const r of results) {
    if (!r || !sameSite(hostOf(r.url), site)) continue;
    const t = htmlToText(r.html);
    if (t.text.length > 80 && !pages.some((p) => p.url === r.url)) pages.push({ url: r.url, ...t });
  }
  if (pages.length === 0) {
    return { ok: false, code: "empty", message: `${root} didn't give us readable text (it may need JavaScript). Try a different page, like their About page.` };
  }
  return { ok: true, site: new URL(home.url).origin, pages };
}
