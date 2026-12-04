# OFFERAZI: product spec (read with CLAUDE.md)

You are building **Offerazi** (Offer + Paparazzi), a real, working web app, not a demo.

It prepares ONE candidate for ONE specific job, end to end:
- **Input:** their CV, the job description and the company's website.
- **Output:**
  - a tailored resume
  - a company brief
  - likely interview questions with practice and feedback
  - two AI mock interviews with an AI interviewer named **Naisha** (Round 1 role, Round 2 HR)
  - a scorecard with fixes

**Spelling:** always "Resume" (plain English, no accents) in every screen, email, export file name, test and doc. Never "Résumé".

**Preparation only.** Nothing runs during a real interview.

I am not a developer.
- Explain any step I must do myself in plain words.
- When you need a key or setting from me, stop and ask. Never use fake placeholder values that silently fail.

Build in the MILESTONES at the end. Stop after each one, tell me what works and how to test it, and wait for "go".

---

## 1. Connections (already set up, use them)

### Stitch (design)
- The Stitch MCP is connected to Claude Code. Use it to open my Stitch project for Offerazi. If it isn't reachable, use the export in `design/stitch/` (unzip `offerazi_stitch_fixed.zip`) instead. Use its 10 screens as the design source of truth:
  - landing, upload, signup, login
  - overview, resume, company_brief, questions, mock_interview, scorecard
  - plus the design system "Filmi Kitsch Pop"
- **Match them closely:** layout, colours, fonts (Anton, Unbounded, Sora), copy and personality.
- **Build shared components once and reuse them:** Sidebar, TopBar, PageFooter, Sticker, TicketCard, Receipt, ScoreBar, Button, Input, Chip, Toast.
- **Put all colours, fonts and radii in ONE theme file.** A second look, "Pro" (minimal black and white), plus a Filmi/Pro switch comes later. It must be a theme swap, not a rewrite.
- **Fix Stitch's inconsistencies:**
  - The top-bar title always matches the page.
  - Scores match across screens.
  - The user is shown by their real name from sign-up.
- **Use fictional company names only** (Paisa Labs, Dhanda Pay, Tiffin Co and invented rivals). No real logos, celebrity names or likenesses.

### Supabase (auth, database, storage)
The Supabase MCP is connected to Claude Code. Use it to create the tables, policies and bucket directly (show me what you'll run first). The app talks to Supabase with the URL and anon key in `.env.local`; ask me to copy them from the dashboard. Use it for everything:
- **Auth:** email and password. Email confirmation OFF for now (tell me where to switch it), plus forgot/reset password.
- **Postgres tables** (create them via migrations, with Row Level Security so users only see their own rows):
  - `profiles`: id, full_name, phone (optional), look ('filmi' default), onboarded (bool), created_at
  - `jobs`: id, user_id, company_name, role_title, jd_text, company_url, cv_path, cv_text, interview_date (nullable), status, created_at
  - `job_progress`: job_id, step, status (not_started / in_progress / done), updated_at
  - `resume_results`: job_id, ats_before, ats_after, keywords_before, keywords_after, missing_skills (json), changes (json), accepted (json), created_at
  - `company_briefs`: job_id, sections (json), talking_points (json), questions_to_ask (json), sources (json), created_at
  - `questions`: id, job_id, text, category (role / resume / behavioural / company), source_label, why_they_ask, practised (bool), weak (bool)
  - `practice_answers`: id, question_id, answer_text, scores (json), feedback (json), created_at
  - `interviews`: id, job_id, round (1 = role, 2 = hr), status, started_at, ended_at, duration_sec, transcript (json), plan (json)
  - `scorecards`: interview_id, overall, dimensions (json), delivery_stats (json), inconsistencies (json), top_fixes (json), directors_cut (json), archetype, verdict
- **Storage:** private bucket `cvs`, per-user access. Max 5 MB, PDF or DOCX only.

### AI model (Apinex API key)
- I have an API key from Apinex. Ask me for its base URL and model names. I will put the key into `.env.local` myself (never ask me to paste it in chat). Env vars: `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL_SMART`, `LLM_MODEL_FAST`.
- If Apinex is OpenAI-compatible, use the OpenAI SDK with that base URL. If not, tell me what you found.
- Keep `.env.local` in `.gitignore`, and keep `.env.example` up to date (names only, no values).
- **All AI calls go through ONE backend service file:**
  - Every call returns validated JSON (schema checked).
  - Retry once on failure, with a timeout.
  - A clear user-facing error if it still fails ("Naisha's stuck in traffic. Try again.").
  - Never call the AI from the browser. The key stays on the server.
- **Model use:** SMART for resume, company brief, questions and scorecard. FAST for live interview turns and practice feedback.

---

## 2. The complete user flow

### Public pages
1. **`/` Landing.**
   - Every nav link scrolls to its section.
   - Every "Upload your CV" button goes to `/start`; "Log in" goes to `/login`.
   - Pricing shows Free ₹0 / Job Pack ₹999 / Job Hunt ₹2,499 / Placement Season ₹3,999. Buttons go to `/start`; no payments yet.
2. **`/start` Upload your job.**
   - **CV:** PDF/DOCX ≤ 5 MB, showing the file name, size and remove button.
   - **JD:** text, minimum 200 characters, with a live counter.
   - **Company URL:** validated.
   - Save a draft in the browser so nothing is lost on refresh.
   - "Start the shoot" goes to `/signup`. If the user is already logged in, it creates the job and goes to onboarding.
3. **`/signup` Create account.**
   - Chips from the draft (CV name · role · company).
   - Fields: full name, email, password with strength bar, optional +91 phone, Terms checkbox.
   - **On success:**
     - create the profile
     - upload the CV to Storage and extract its text
     - create the job
     - clear the draft
     - go to `/onboarding`
   - **Duplicate email:** "That email already has an account. Log in instead?" with a link. The draft is kept.
4. **`/login`.**
   - After login: go to the last job's Overview. If the user has no job but a draft exists, create the job. If there is neither, go to `/start`.
   - Support `?next=` to return to the page they wanted.
5. **`/forgot-password` and `/reset-password`:** the full working flow.
6. **`/terms` and `/privacy`:** simple placeholder pages. **404:** "THIS SCENE WAS CUT." **Error page:** in the same style.

### Onboarding (first time per job)
- **Step 1, "Confirm the cast":** role title and company name, pre-filled by the AI from the JD and URL, editable.
- **Step 2, "When's the premiere?":** interview date (date picker or "Not scheduled yet"). This drives the "Premiere in X days" sticker.
- **Step 3, "Building your prep":** a live progress screen that REALLY runs the jobs in the background:
  - CV read ✓
  - Resume tailored ✓
  - Company researched ✓
  - Questions found ✓
  - Each tick appears when its job actually finishes. Show a friendly retry if one fails; the user can continue anyway.
- Then go to the Overview. Onboarded users never see this again for that job.

### The app (logged in; otherwise redirect to `/login?next=...`)
- **Routes:** `/app/jobs/:jobId/{overview|resume|company|questions|interview|scorecard}`, plus `/app/new` and `/app/settings`.
- **Sidebar:**
  - Logo · "+ Add a job" (→ `/app/new`)
  - MY JOBS: the user's real jobs, click to switch
  - PREP STEPS: Overview, Resume, Company, Questions, Mock interview, Scorecard, with the current step highlighted and done steps ticked
  - The user's name at the bottom
- **TopBar:**
  - page title
  - "Premiere in X days" chip (if a date is set)
  - "Start mock interview" button
  - avatar menu (Settings, Log out)
- **Footer:** "← Back: [previous step]" and "Next: [next step] →".
- **Locking:** everything is open except the Scorecard, which is locked (tooltip "Finish a mock round first") until a round is completed.
- **Progress:** opening a step marks it in_progress. The step's main action marks it done.
- **Overview readiness %:** resume done 20, company read 15, ≥10 questions practised 25, Round 1 done 20, Round 2 done 20. It always matches the sidebar.

---

## 3. What each screen REALLY does

**Overview.**
- Greeting with the real first name.
- Readiness % and gauge.
- Naisha's tip: one AI line based on the weakest area.
- The four cards use real numbers:
  - weak spots count
  - ATS before → after
  - mock rounds done / 2
  - questions practised / total
- "Continue" goes to the next unfinished step.

**Resume (tailoring).**
- **AI compares the CV text with the JD and returns:**
  - ATS match before → after
  - keyword coverage before → after
  - impact /10 and seniority fit /10
  - missing skills (must-have / nice-to-have)
  - 10–15 suggested changes, each with before, after, a one-line reason and the keywords added
- **HARD RULE: never invent experience, numbers, employers or skills.**
  - If a change needs a number, show a question card ("By how much? Add the number.") with an input instead of making one up.
  - Missing skills come with "I have this → add it" and "I don't", and are only added when the user confirms.
- Accept / Reject per change, plus Accept all. Counter: "12 of 15 accepted".
- Preview the final resume. **Export PDF and DOCX** (a clean, ATS-friendly single-column layout, not the filmi style).
- "Mark done" = at least one change accepted, or "Looks good" clicked.

**Company brief.**
- **The backend fetches the company website:** homepage plus up to 5 internal pages such as about, careers, product, blog and press. Extract the text and send it to the AI.
- **Sections:** The Plot (what they do), The Cast (founders/leaders, if found), Box Office (funding/revenue, if found), Breaking (recent news, if found), The Rivals, Off-Camera (culture).
- **Every fact shows its source link and an "as of" date.** Anything not found says "Couldn't verify. We're not guessing." **Never make up funding, headcount or news.**
- **Right column:**
  - "Say this, look smart": 3 talking points linking the CV to the company
  - "Ask the interviewer": 5 questions with copy buttons
  - "Quiz me": 5 multiple-choice questions from the brief
- "Mark done" after the quiz or "I've read it".

**Questions (bank + practice).**
- **AI generates 40 questions:** 15 role, 10 from the CV, 8 behavioural, 7 company. Each has "Why they ask this".
- **Source labels must be honest:** "From your CV", "Role-specific", "Behavioural", "Company-specific". Do NOT label anything "Reported" or "Asked here before" unless it comes from a real cited source. Today there is none, so don't use those labels. Update the Stitch copy accordingly.
- Filters: All · Role · Resume · Behavioural · Company · Not practised.
- **Practice panel:** answer box (typing, or voice via the browser's speech-to-text) → "Get feedback".
  - **AI returns:**
    - Content /10, Structure /10 and Specifics /10
    - 2 short fixes
    - STAR check (which parts are missing)
    - a stronger version of the same answer using ONLY the user's facts
  - Below 6/10 → the question is marked weak and added to "Plot holes". Hints: 1 per question. "Model answer" appears after one attempt.

**Mock interview with Naisha (voice first, video later).**
- **Pre-call check:** real camera and mic permission, a mic level meter, and clear help if blocked. Round tabs: Round 1 Role / Round 2 HR.
- **In the room:** full screen, no sidebar.
  - Naisha's tile: a calm still illustration with a gentle "speaking" indicator. The interview is voice only: Naisha asks each question out loud and the user answers out loud (or types). No camera is used.
  - Live captions.
  - Timer (20:00 for Round 1, 15:00 for Round 2).
  - Plan panel: Intro → Resume deep-dive → Projects → Role questions → Wrap-up (Round 2: Intro → Motivation → Behavioural → Culture fit → Salary/notice → Wrap-up).
  - Controls: Mic, Camera, Repeat question, Hint (1 left), End round.
- **How a turn works:**
  1. Naisha speaks: text-to-speech with a warm Indian-English female voice if available.
  2. The user answers by voice: speech-to-text, browser Web Speech API first.
  3. The silence is detected, or the user taps "Done".
  4. The transcript is sent to the backend.
  5. The AI (FAST model) replies as Naisha, using the CV, JD, company brief, plan stage and conversation so far.
- **Naisha's rules:**
  - Professional, polite and relentless.
  - One question at a time.
  - Asks follow-ups when answers are vague or lack numbers ("By how much?").
  - Moves through the plan stages on time.
  - Never gives feedback during the round.
  - No jokes.
- **Fallbacks:** if speech recognition is unsupported or fails, switch to a text answer box automatically. Slow network: voice-only.
- **Save:** the full transcript with timestamps and per-answer durations. "End round" asks to confirm, then saves and builds the scorecard.

**Scorecard.**
- **Compute delivery stats IN CODE from the transcript, not by AI:**
  - words per minute
  - filler word counts ("basically", "like", "actually", "umm", "you know")
  - long pauses (> 4 s)
  - average answer length vs the 90 s target
- **The AI scores 7 dimensions /10:** Content, Structure, Clarity, Delivery, Confidence, Resume ownership, Company knowledge. Each comes with one real timestamped quote.
- **Inconsistencies:** compare what was said with the CV text (e.g. "You said team of 5, your CV says 8").
- **Top 3 fixes:** each with "Drill this", which creates practice questions.
- **Director's Cut:** the weakest answer next to a better version with the same facts (max 2 shown).
- **The box-office RECEIPT** (as designed in Stitch):
  - Round · duration · strongest/weakest moment · filler count · pace
  - OVERALL SCORE x / 10
  - an archetype line
  - a stamp: HIT (≥ 8), SEMI-HIT (6–7.9), FLOP (< 6)
  - "Download" (PNG) and "Share"
- Overall score = the average of the 7 dimensions, rounded to 1 decimal, the same everywhere.
- Buttons: "Retake Round 1" and "Start Round 2: HR". After Round 2, the scorecard shows both rounds with tabs.

**Settings.**
- Name, phone, password change.
- "Delete my account and data": typed confirmation, deletes the jobs, files, results and account.
- Log out.

---

## 4. Quality bar ("no mistakes")
- No dead buttons or links. Everything goes somewhere real.
- Loading skeletons, empty states and error states on every data screen. Long AI jobs show progress, never a frozen screen.
- **Forms:** labels above fields, validation on blur, kind error messages, buttons disabled while submitting, no double submits.
- Toasts for success and failure. Browser tab titles per page ("Resume · Paisa Labs · Offerazi").
- **Responsive:** 1440px desktop first, works at 390px (the sidebar becomes a slide-out menu). Nothing overflows.
- Keyboard and focus rings work. Reduced-motion respected.
- **Secrets only on the server.** RLS on every table. CVs are private.
- **Before saying a milestone is done:** click through every flow yourself, fix every error in the console and logs, and test the edge cases (bad file type, 6 MB file, short JD, bad URL, AI failure, mic blocked, refresh mid-flow, logout/login).

---

## 5. Milestones (stop after each, report, wait for "go")
1. **Shell + auth + flow:** all pages from Stitch, routing, Supabase auth, the upload → signup → onboarding (with simulated progress) → app flow, sidebar/topbar/footer, locking, progress, settings, 404. Sample data only inside the screens.
2. **CV + Resume:** CV text extraction, resume tailoring with the no-invention rule, accept/reject, PDF/DOCX export. Onboarding step 3 now runs this for real.
3. **Company brief + Questions + Practice:** website fetching with sources, the honest question bank, practice feedback, the weak-spot loop.
4. **Mock interview (voice) + Scorecard:** Naisha's voice rounds 1 and 2, transcripts, scorecard maths + AI, the receipt, Overview using real numbers everywhere.
5. **Polish:** the Pro look + Filmi/Pro switch + light/dark for Pro, mobile pass, final full test.
6. *(Later, separate)* Razorpay payments. (The mock interview stays voice only; no video avatar is planned.)

Start with Milestone 1. First, show me a short plan (pages, components, tables) and ask me for anything you need. Then wait for my "go".
