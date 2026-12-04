# Offerazi: project rules for Claude Code

Read this file AND `SPEC.md` before every task. SPEC.md describes the full product: the user flow, what each screen does, the data tables, the AI rules and the milestones. Follow both unless I say otherwise.

## About me
I am not a developer. I can follow clear steps and paste things into the terminal.
- Explain any manual step (accounts, dashboards, settings) in plain words, one step at a time.
- When you need a value from me, stop and ask. Never invent placeholder values that silently fail.
- Never ask me to paste secret keys into the chat. Tell me which line to add to `.env.local`.

## Connections already set up
- **Stitch MCP:** the design source (my Offerazi project, 10 screens, design system "Filmi Kitsch Pop"). Fallback: `design/stitch/` from `offerazi_stitch_fixed.zip`.
- **Supabase MCP:** create tables, Row Level Security policies and the storage bucket through it. Always show me the SQL or the action first, in one short summary.
- **Apinex:** the AI model provider (an API key). All AI calls go through `lib/ai.ts`, using env vars `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL_SMART` and `LLM_MODEL_FAST`.

## Tech stack (don't change without asking)
- Next.js (latest stable, App Router), TypeScript strict mode, Tailwind CSS.
- Supabase JS client (`@supabase/ssr`) for auth, data and storage.
- AI only on the server (route handlers or server actions). The key never reaches the browser.
- Voice interview: browser Web Speech API (speech-to-text) + speechSynthesis (text-to-speech) first. The Simli avatar comes later.
- Resume export: PDF and DOCX generated on the server.
- Tests: Playwright end-to-end.
- Later: Vercel hosting, GitHub repo, Razorpay.

## Design rules
- Match the Stitch screens closely: layout, colours, fonts (Anton, Unbounded, Sora), copy and personality. Turn them into clean React components; don't paste raw HTML.
- Build shared components once: Sidebar, TopBar, PageFooter, Sticker, TicketCard, Receipt, ScoreBar, Button, Input, Chip, Toast.
- Put all colours, fonts and radii in ONE theme file (Tailwind + CSS variables). The "Pro" look and the Filmi/Pro switch come later as a theme swap.
- Spelling: always write "Resume" (plain English, no accents) everywhere: sidebar, titles, headings, buttons, onboarding, toasts, emails, export file names, tests, docs. Never "Résumé".
- Fix Stitch's inconsistencies: top-bar titles match the page, and scores match everywhere.
- Fictional company names only in sample content. No real logos, celebrity names or likenesses.
- Desktop 1440px first. Works at 390px (the sidebar becomes a slide-out menu).

## Quality bar: "no mistakes" means
1. `npm run build`, `npm run lint` and `npx tsc --noEmit` pass with zero errors before you say anything is done.
2. No dead buttons or links. Every action goes somewhere real.
3. Loading, empty and error states on every data screen. Long AI jobs show progress.
4. Forms: labels above fields, validation on blur, kind error messages, no double submits.
5. Keyboard access, visible focus rings, reduced-motion respected.
6. RLS on every table. CVs in a private bucket. Secrets only in `.env.local`, which is in `.gitignore`.
7. Playwright tests cover the main flows of each milestone. Run them and fix failures until all pass.
8. Git commit after each finished milestone.

## How to work
- Build ONE milestone at a time from SPEC.md section 5.
- Before coding a milestone, show me a short plan (pages, components, tables, tests) and wait for "go".
- After a milestone, tell me in 3–5 plain lines what works, and exactly how to see it (`npm run dev` → which URL → what to click). Then stop and wait.
- If something is ambiguous, choose what keeps the user flow simplest, and tell me what you chose.
- Never delete my files or the design folder.
