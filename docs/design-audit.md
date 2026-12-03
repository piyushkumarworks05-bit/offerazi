# Offerazi design audit

**Date:** 4 Dec 2026 · **Build:** `e78767a` (voice-only mock interview) · **Look audited:** Filmi (the default). Pro was not audited.
**Method:** every screen captured at 1440×900, 1280×800 and 390×844, both the first screen (the "fold") and the full page. All images are in [`design-audit/`](design-audit/). Sample data: "Asha Test", a Product Analyst role at the fictional company "Paisa Labs", AI in mock mode.
**Lenses:**
- **Apple** (apple-design): clarity, hierarchy, deference, whitespace, alignment, type, materials, consistency, and whether the important things fit the viewport.
- **Impeccable:** overall quality, noise, colour discipline, rhythm, components, accessibility, polish.
- **Emil** (emil-design-eng): press, hover and focus states, easing, timing, how it feels.
- **UX psychology** (ux-heuristics): Hick, Fitts, Jakob, Miller, Von Restorff, progressive disclosure, Gestalt, Doherty, peak-end.

**Scores are out of 10.** 10 means "Apple would ship it". Plenty of 4s and 5s are normal for a first full build. The scores measure how far each screen is from best-in-class, not whether it works. **Everything works.** No screen scrolls sideways at any size, and no link is dead.

> **One-line verdict:** Offerazi has a real personality and a strong hero, but almost every screen says too much, too loudly, all at once. The film-set theme is applied to *everything*: labels, telemetry, barcodes, stickers and stamps. So nothing stands out, and the one thing the user should do next is hard to find. A premium version keeps the voice, but spends it on fewer, bigger moments.

---

## Contents

1. [Scorecard at a glance](#1-scorecard-at-a-glance)
2. [Screen-by-screen](#2-screen-by-screen)
3. [Across the whole app: what differs between screens](#3-across-the-whole-app-what-differs-between-screens)
4. [Craft and motion (Emil table)](#4-craft-and-motion-emil-before--after--why)
5. [Top 20 problems, ranked by impact on the user](#5-top-20-problems-ranked-by-impact-on-the-user)
6. [The 5 changes that would make it feel truly premium](#6-the-5-changes-that-would-make-it-feel-truly-premium)
7. [Measurements](#7-measurements)

---

## 1. Scorecard at a glance

| # | Screen | Apple | Impeccable | Emil | Biggest single issue |
|---|---|:-:|:-:|:-:|---|
| 01 | Landing | 6 | 6 | 5 | 9,700 px long; sticker covers hero text; photo-real person |
| 02 | Upload (start) | 4 | 4 | 5 | Sticker covers the H1; main button below the fold |
| 03 | Sign up | 3 | 4 | 5 | Form buried under decoration; submit below the fold |
| 04 | Log in | 5 | 5 | 5 | Jargon labels; avatar shown while logged out |
| 05 | Onboarding 1 | 4 | 4 | 5 | **Data bug:** company read as "Careers"; two progress bars |
| 06 | Onboarding 2 | 5 | 5 | 5 | Different header; decorative cards look clickable |
| 07 | Onboarding 3 | 4 | 4 | 5 | Real button tiny and late; fake telemetry everywhere |
| 08 | Overview | 4 | 4 | 5 | Three primary buttons; toast covers content |
| 09 | Résumé | 4 | 4 | 5 | Sticky bar covers content; step number wrong |
| 10 | Company brief | 5 | 5 | 5 | Sticky bar covers content; card colour switches mid-page |
| 11 | Questions | 3 | 4 | 5 | 40 identical cards, 7,700 px, no grouping |
| 12 | Mock interview lobby | 5 | 5 | 5 | Duplicates the room's own pre-call check |
| 13a | Room: pre-call | 6 | 6 | 6 | Copy still mentions video |
| 13b | Room: live call | 6 | 5 | 5 | Fake video chips; Send looks disabled |
| 14 | Scorecard (locked) | 6 | 6 | 5 | Fine empty state, large blank area |
| 15 | Scorecard | 4 | 4 | 5 | Score shown three ways; weak ending |
| 16 | Settings | 6 | 6 | 5 | Buttons in three styles; email looks editable |
| | **App average** | **4.7** | **4.8** | **5.1** | |

---

## 2. Screen-by-screen

Each screen has:
- its 1440 fold image;
- links to the other sizes;
- scores;
- **What an Apple designer notices** (max 6);
- **Cut off / overlapping / inconsistent**;
- **Best-in-class version**.

---

### 01 · Landing (`/`)

![Landing at 1440, first screen](design-audit/01-landing-1440.png)

Other sizes: [1280](design-audit/01-landing-1280.png) · [390](design-audit/01-landing-390.png) · full pages: [1440](design-audit/01-landing-1440-full.jpg) · [390](design-audit/01-landing-390-full.jpg)

**Apple 6 · Impeccable 6 · Emil 5**
**UX psychology:**
- Strong Von Restorff: the hero headline wins.
- Hick's law strains in the nav (5 links + Log in + CTA).
- The peak-end rule is lost: the page ends after ~12 sections, so the user is tired before the final CTA.

**What an Apple designer notices**
1. The hero is genuinely good: one idea, one big type moment, a clear pair of buttons. Protect it.
2. The "SHE NOTICES" sticker sits on top of the hero ticket's "The Delivery Curve: 94% Solid" line. Decoration is covering content.
3. 9,672 px at desktop and 16,134 px on a phone. That is about 11 desktop screens and 19 phone screens. Apple product pages are long, but every section earns its screen; here several repeat the same promise.
4. The "Meet Naisha" section uses a photo-realistic woman in an office video call. That breaks the project's own rule (no real likenesses) and contradicts the app, where Naisha is now an illustration and the call is voice only.
5. Too many accent colours compete: lime, pink, orange, blue, purple, newspaper cream, tier-list colours. No colour means anything any more.
6. The wordmark here (with a green dot) is one of 5+ logo variants across the app.

**Cut off / overlapping / inconsistent**
- The sticker overlaps hero text (above).
- The logo differs from Sign up, Onboarding and the app sidebar.
- Naisha is photo-real here but illustrated in the Room.
- "Video call" imagery appears, but the product is voice only.

**Best-in-class version:** Keep the hero exactly. Then cut to about 5 sections: how it works (3 steps), meet Naisha (the same illustration as in the app), one proof section, pricing, and the final CTA. Give each section one accent colour from a fixed set. Nothing overlaps text. End on a big, calm final CTA, a strong "end" moment.

---

### 02 · Upload / start (`/start`)

![Upload at 1440](design-audit/02-upload-1440.png)

Other sizes: [1280](design-audit/02-upload-1280.png) · [390](design-audit/02-upload-390.png) · full: [1440](design-audit/02-upload-1440-full.jpg) · [390](design-audit/02-upload-390-full.jpg)

**Apple 4 · Impeccable 4 · Emil 5**
**UX psychology:**
- Fitts: the main button is off-screen at every size.
- Miller: 3 inputs + 5 decorative ticket stubs + stickers is too much.
- Goal-gradient breaks: "Step 1 of 2" is followed by 3 onboarding scenes.

**What an Apple designer notices**
1. The "PAPARAZZI ON STANDBY" sticker covers the page title. At 1440 it sits over "YOU"; at 390, "CASTING CALL" is unreadable.
2. The one button that matters, "Start the shoot", is below the fold at 1440, 1280 *and* 390.
3. The three input cards each use a different accent colour, so the eye treats them as three different kinds of thing, not one form.
4. Five decorative ticket stubs repeat the value proposition the user has already read on the landing page.
5. Jokey italic helper text under fields slows reading. Helpers should help.
6. The "STEP 1 OF 2" pill is wrong: after signup come 3 onboarding scenes.

**Cut off / overlapping / inconsistent**
- The sticker overlaps the H1.
- The CTA is below the fold.
- The step count disagrees with onboarding.

**Best-in-class version:** One centred column: the title, one sentence, then the three inputs as a single card with one accent. The button sits right under the inputs, visible without scrolling at 1440 and 1280. Decoration moves to the edges, never on text. Use the honest step line "Step 1 of 4 · Your job" and the same counter through onboarding.

---

### 03 · Sign up (`/signup`)

![Sign up at 1440](design-audit/03-signup-1440.png)

Other sizes: [1280](design-audit/03-signup-1280.png) · [390](design-audit/03-signup-390.png) · full: [1440](design-audit/03-signup-1440-full.jpg) · [390](design-audit/03-signup-390-full.jpg)

**Apple 3 · Impeccable 4 · Emil 5**
**UX psychology:**
- Jakob's law broken: signup forms are a known pattern, and this one hides it.
- Hick: many decorative tags compete with three fields.
- Fitts: submit is below the fold, and there are 6 touch targets under 24 px on a phone.

**What an Apple designer notices**
1. The form (3 fields + checkbox + button) is the only thing that matters, and it is the least visible thing on the page.
2. This is a third logo variant (lime "OFFERAZI" + "PREMIERE" tag).
3. Box-office marquee, "HOUSEFULL" watermark, four stacked tags ("First day first show", "100% script ready", "Official admit one", a serial number), a fake date/showtime box and a decorative "STUB" column, all on one signup form.
4. The labels read "ITEM 01 Name" with leader dots. Screen readers announce "ITEM 01 Name", and sighted users have to read past "ITEM 01".
5. The placeholder "e.g. Piyush Sharma" uses a real-sounding personal name, and it is the project owner's.
6. The footer says "© 2025 OFFERAZI PRODUCTIONS"; the year is wrong.

**Cut off / overlapping / inconsistent**
- The submit button is below the fold at 1440 and 1280.
- On a phone, a long scroll comes before the first field, and 6 targets are under 24 px.
- The header differs from Log in.

**Best-in-class version:** A ticket-shaped card holding *just* the form: title, three labelled fields ("Name", "Email", "Password"), the terms checkbox and a full-width "Create account" button. All of it is visible at 1440 without scrolling. One "admit one" stub detail on the card edge carries the theme. On a phone the fields come first.

---

### 04 · Log in (`/login`)

![Log in at 1440](design-audit/04-login-1440.png)

Other sizes: [1280](design-audit/04-login-1280.png) · [390](design-audit/04-login-390.png) · full: [1440](design-audit/04-login-1440-full.jpg)

**Apple 5 · Impeccable 5 · Emil 5**
**UX psychology:**
- Krug's "don't make me think" fails on labels: "Security script (password)", "box-office machine".
- Recognition over recall is fine.

**What an Apple designer notices**
1. The header shows "Log in" *and* an account avatar, on the login page, while logged out. Both make no sense here.
2. Field labels are themed jargon: "REGISTERED WORK EMAIL", "SECURITY SCRIPT (PASSWORD)". A password field must say "Password".
3. "e.g. name@company.com" appears as helper text *and* as the placeholder: the same thing twice.
4. The eyebrow "● • CANDIDATE PORTAL" has two dots.
5. The headline breaks at the hyphen in "CLOSE-UP?", leaving an orphaned "UP?".
6. The card is cut at the fold at 1440 (the barcode stub falls below), so the page looks unfinished at first glance.

**Cut off / overlapping / inconsistent**
- The card is cut at the fold.
- Labels wrap onto two lines at 390.
- The header differs from Sign up and Upload.

**Best-in-class version:** The same card, shortened to fit at 1440. Labels "Email" and "Password", with "Show" on the password and "Forgot password?" under it. The header shows just the logo and "New here? Start free". Keep the personality in the headline and the ticket shape, not in field labels.

---

### 05 · Onboarding 1: Confirm the cast

![Onboarding 1 at 1440](design-audit/05-onboarding-1-1440.png)

Other sizes: [1280](design-audit/05-onboarding-1-1280.png) · [390](design-audit/05-onboarding-1-390.png) · full: [1440](design-audit/05-onboarding-1-1440-full.jpg)

**Apple 4 · Impeccable 4 · Emil 5**
**UX psychology:**
- Two progress indicators break Gestalt similarity: which one is real?
- Clutter around 2 fields hurts the Doherty threshold of *perceived* speed.

**What an Apple designer notices**
1. **Real data bug:** the job link was a careers page, and the company field was pre-filled with **"Careers"**, stamped with a green **"CONFIRMED"** badge. A wrong value with a confident badge is the worst combination; the user may not notice.
2. The real page title (h1 "Confirm the cast") is not what you see. The visible headline is "OFFERAZI SLATE".
3. Two progress bars: the scene steps in the top bar *and* the slate stepper inside the card.
4. Fake telemetry: ROLL / REC timecode, SCENE / TAKE / ROLL / DATE tiles. None of it is information.
5. "Skip & edit later in script notes" is unclear: where are "script notes"?
6. A big empty area to the right and below the two fields.

**Cut off / overlapping / inconsistent**
- The header layout differs from onboarding 2 and 3 (three different headers for one flow).

**Best-in-class version:** Title "Is this the right job?". Two editable fields, Role and Company. Show "We read this from your link: check it", never "CONFIRMED". One progress bar in one place ("1 of 3"). The button "Looks right →" is visible without scrolling. Keep the clapperboard as one illustration, not a dashboard of fake readouts.

---

### 06 · Onboarding 2: When's the premiere?

![Onboarding 2 at 1440](design-audit/06-onboarding-2-1440.png)

Other sizes: [1280](design-audit/06-onboarding-2-1280.png) · [390](design-audit/06-onboarding-2-390.png) · full: [1440](design-audit/06-onboarding-2-1440-full.jpg)

**Apple 5 · Impeccable 5 · Emil 5**
**UX psychology:**
- Hick: 15 clickable things in the first screen for "pick a date".
- Gestalt similarity misleads: the S/A/F pace cards look like buttons but are decorative.

**What an Apple designer notices**
1. A different header from step 1: logo, stage pill, scene tabs, help desk.
2. The week strip starts on Saturday and labels days "RUSH" / "FAST". The labels are clever, but the user has to decode them.
3. On a phone, the date strip is cut at the right edge with no sign it scrolls sideways.
4. The "S / A / F" pace cards look clickable and aren't.
5. The footer has Back, "Build my prep" and a decorative archive pill that looks like a third button.
6. "Rated A (for aaj hi khatam)" and "Genre: Salary high jump": fun once, but it sits between the user and the date picker.

**Cut off / overlapping / inconsistent**
- It mostly fits at 1440. On a phone the dates are clipped with no scroll hint.
- The header differs from steps 1 and 3.

**Best-in-class version:** "When is your interview?" A 14-day strip starting *today*, with a visible "Not scheduled yet" toggle. Show the chosen date large on the ticket, so the ticket is the feedback, not decoration. One primary button.

---

### 07 · Onboarding 3: Cue the applause

![Onboarding 3 at 1440](design-audit/07-onboarding-3-1440.png)

Other sizes: [1280](design-audit/07-onboarding-3-1280.png) · [390](design-audit/07-onboarding-3-390.png) · full: [1440](design-audit/07-onboarding-3-1440-full.jpg)

**Apple 4 · Impeccable 4 · Emil 5**
**UX psychology:**
- **Peak-end:** this is the payoff of onboarding, but the payoff button is small and late.
- Fitts: only 1 button in the first phone screen, and it isn't the right one.

**What an Apple designer notices**
1. The real call to action, "Go to my prep", is a small button *inside* the dossier card. It is below the fold on a phone.
2. A third header, this time with a nav: "Production Overview / Stage Diagnostics / Offer Dossier". "Production Overview" leaves onboarding for `/app` mid-flow. This is an escape hatch nobody asked for.
3. Fake telemetry: "BOLLYWOOD ENGINE V3.4", "LIVE SOUNDSTAGE 04 // 24 FPS", "AUDIO: 48KHZ DESI-SYNC", "VOLT: 240V PURE CINEMA".
4. The stacked "CUE THE APPLAUSE" headline has an odd lime shadow that overlaps the letters.
5. The status line is truncated ("Dossier printed. Your prep kit is re…"), and stickers cover the ticket's "LIVE DISP…" text.
6. The footer copy is close to invisible (very low contrast).

**Cut off / overlapping / inconsistent**
- Truncated status text; stickers over ticket text; the CTA below the fold on a phone.
- The header differs from steps 1 and 2.

**Best-in-class version:** A real celebration moment: one big headline ("Your prep kit is ready, Asha"), a short list of what was made (résumé tweaks, company brief, 40 questions), and one large "Go to my prep" button in the centre. The dossier ticket can animate in once. This is the "end" users remember; make it feel earned.

---

### 08 · Overview

![Overview at 1440](design-audit/08-overview-1440.png)

Other sizes: [1280](design-audit/08-overview-1280.png) · [390](design-audit/08-overview-390.png) · full: [1440](design-audit/08-overview-1440-full.jpg) · [390](design-audit/08-overview-390-full.jpg)

**Apple 4 · Impeccable 4 · Emil 5**
**UX psychology:**
- Von Restorff destroyed: three equally loud primary buttons ("Start mock interview" in the top bar, "Continue: Résumé", "Rehearse scene").
- Miller: 4 colourful stat cards + readiness + roast + stickers.

**What an Apple designer notices**
1. Three primaries fight. The user's real next step ("Continue: Résumé") is not the loudest.
2. A huge "0%" readiness number on a brand-new account, wrapped in "box office" chrome. A big zero reads as failure on day one.
3. "53 → 53 +0 PTS VERIFIED" is a delta with no change. It means nothing.
4. The company initials "PL" run straight into "Paisa Labs", and the "MAIN CHARACTER" sticker sits next to the page title (it sits next to *every* page title).
5. The success toast lands on top of the roast banner, and the roast text is truncated.
6. Four stat cards in four loud colours. Colour should signal state, not decorate.

**Cut off / overlapping / inconsistent**
- The toast overlaps content.
- "Step 2 of 6" here vs "of 5" on the step pages.
- The "PREMIERE DATE NOT SET" sticker floats away from anything it relates to.

**Best-in-class version:** A calm "today" page. A greeting, then **one** big "Next up" card (the next unfinished step, with its button). Then a quiet checklist of the 5 steps with ticks. Hide readiness until it is above 0, or show it as "1 of 5 done". The top-bar "Start mock interview" becomes secondary until the prep is done.

---

### 09 · Résumé

![Résumé at 1440](design-audit/09-resume-1440.png)

Other sizes: [1280](design-audit/09-resume-1280.png) · [390](design-audit/09-resume-390.png) · full: [1440](design-audit/09-resume-1440-full.jpg) · [390](design-audit/09-resume-390-full.jpg)

**Apple 4 · Impeccable 4 · Emil 5**
**UX psychology:**
- Gestalt proximity fails where the sticky bar overlaps stats.
- Progressive disclosure is missing: 3,079 px, all at once.

**What an Apple designer notices**
1. The "STEP 1 OF 5" pill, while the sidebar shows Résumé as step 2.
2. The sticky export bar covers the stat cards and the next section's heading.
3. Four stat cards show values that didn't change ("53→53", "33%→33%", "6→6"), in tiny mono labels.
4. Double arrows: "← ←Back: Overview" and "Next: Company → →".
5. Skill names are in mixed case ("SQL" next to "product managers").
6. Two primary-looking buttons at the bottom.

**Cut off / overlapping / inconsistent**
- The sticky bar overlaps content.
- 3,079 px tall at 1440 and 6,741 px on a phone.
- The "ZERO FAKE FACTS" stamp competes with the title.

**Best-in-class version:** A split view, Apple-Pages style: the résumé on the left, a short list of suggested changes on the right (Accept / Skip each). Show stats only when something changed ("Match score 53 → 61"). One "Looks good →" button at the end. No sticky bar, or a translucent one with padding so it never covers content.

---

### 10 · Company brief

![Company at 1440](design-audit/10-company-1440.png)

Other sizes: [1280](design-audit/10-company-1280.png) · [390](design-audit/10-company-390.png) · full: [1440](design-audit/10-company-1440-full.jpg) · [390](design-audit/10-company-390-full.jpg)

**Apple 5 · Impeccable 5 · Emil 5**
**UX psychology:**
- Good chunking into cited facts (Miller-friendly).
- Fitts suffers on a phone: 7 targets under 24 px, and the sticky bar covers a third of the screen.

**What an Apple designer notices**
1. The sticky bottom bar covers the third talking point and the "Copy ammo" button. On a phone it takes about a third of the screen.
2. Cards switch from cream to white halfway down the page.
3. The "Team size isn't on their website" line has two warning icons.
4. "4 PAGEs READ": broken casing.
5. "EST. READ TIME: 1 MIN" contradicts the hero's "Ten minutes of reading".
6. The right column ends early, leaving a tall empty strip.

**Cut off / overlapping / inconsistent**
- The sticky bar overlaps content (and it is sticky here but not on Questions).
- The step pill says "STEP 2 OF 5".

**Best-in-class version:** Read like an article: one column for the brief (what they do, recent news, team, talking points), each fact with a small citation chip. A slim side panel holds "3 things to say" with a Copy button. Mark it read at the end of the article, not from a floating bar.

---

### 11 · Questions

![Questions at 1440](design-audit/11-questions-1440.png)

Other sizes: [1280](design-audit/11-questions-1280.png) · [390](design-audit/11-questions-390.png) · full: [1440](design-audit/11-questions-1440-full.jpg) · [390](design-audit/11-questions-390-full.jpg)

**Apple 3 · Impeccable 4 · Emil 5**
**UX psychology:**
- Miller and progressive disclosure both fail: 40 identical cards in one 7,667 px list (9,853 px on a phone).
- Recognition over recall fails: nothing tells you which ones you've practised.

**What an Apple designer notices**
1. Forty cards that look identical. There is no grouping by type (role / behavioural / company), no "start here", no pagination.
2. The detail panel isn't sticky. Open a question near the bottom and the answer panel is 6,000 px away at the top.
3. The filter chips duplicate the counts legend just under them.
4. Mock-mode question text is generic ("Role question 1: …"). That's fine for the mock, but the design never shows what a real, long question looks like.
5. No step pill at the top (it appears only in the footer), unlike Résumé and Company.
6. The bottom bar is not sticky here but is on Company: same pattern, two behaviours.

**Cut off / overlapping / inconsistent**
- The longest page in the app.
- The step pill and sticky-bar behaviour don't match the neighbouring steps.

**Best-in-class version:** Apple Mail layout: a compact list on the left (question + tag + ✓ if practised), grouped by type and collapsed to 5 per group with "Show all 14". On the right, a sticky reading pane with the selected question, tips and "Practise out loud". It fits in one screen at 1440.

---

### 12 · Mock interview lobby

![Interview lobby at 1440](design-audit/12-interview-1440.png)

Other sizes: [1280](design-audit/12-interview-1280.png) · [390](design-audit/12-interview-390.png) · full: [1440](design-audit/12-interview-1440-full.jpg)

**Apple 5 · Impeccable 5 · Emil 5**
**UX psychology:**
- Two buttons do the same job ("Start mock interview" in the top bar, "Enter the room" here). Hick and clarity both suffer.

**What an Apple designer notices**
1. This page checks the mic, and then the Room's pre-call card asks about the mic *again*. That is one check too many.
2. "LIGHTS. CAMERA. HIRED?" and "cameras roll" copy in a voice-only interview.
3. A small card floating in lots of empty space.
4. The top-bar "Start mock interview" and "Enter the room" compete.
5. The round choice (Role / HR) isn't explained: what's the difference, and how long is each?
6. No sense of what will happen: how many questions, how long, can I type instead?

**Cut off / overlapping / inconsistent**
- Duplicates the Room pre-call. Camera words in a voice-only product.

**Best-in-class version:** Fold the lobby and the pre-call into one screen, like the FaceTime "join" sheet: Naisha's illustration, "Round 1 · Role · 5 questions · ~20 min", a live mic level meter, a "Type instead" switch, and one big "Start" button.

---

### 13a · Room: pre-call

![Room pre-call at 1440](design-audit/13a-room-precall-1440.png)

Other sizes: [1280](design-audit/13a-room-precall-1280.png) · [390](design-audit/13a-room-precall-390.png)

**Apple 6 · Impeccable 6 · Emil 6**
**UX psychology:** A modal over a blurred room is a good use of the dim-to-focus material.

**What an Apple designer notices**
1. The glass card over the blurred room is the right material, the best use of translucency in the app.
2. Copy contradicts the product: "Slow internet? Naisha switches to voice-only automatically". It is *always* voice only now.
3. The mic row says "Not checked ?" with no button, while the lobby has a "Check mic" button.
4. The page has no h1 (screen readers land with no page title).
5. Small, mono type for the checklist rows.

**Cut off / overlapping / inconsistent**
- Different chrome from the app (no sidebar). That is correct for a focus mode, but it should be the *only* pre-call (see 12).

**Best-in-class version:** This card *becomes* the lobby: mic meter, "Type instead" switch, round summary and one "Start" button.

---

### 13b · Room: live call

![Room live at 1440](design-audit/13b-room-live-1440.png)

Other sizes: [1280](design-audit/13b-room-live-1280.png) · [390](design-audit/13b-room-live-390.png)

**Apple 6 · Impeccable 5 · Emil 5**
**UX psychology:**
- Doherty: the typed-answer flow feels quick.
- Von Restorff is wrong: the Send button looks *disabled* (dim olive), so the main action looks unavailable.

**What an Apple designer notices**
1. Fake video chips, "HD 1080p" and "VP Product Clone", in a voice call.
2. Both a "Transcript only" chip and a "Voice only · No camera" chip. Say it once.
3. The Send button looks disabled even when it isn't.
4. "Q1 OF 5" floats next to the text box instead of in the header with the timer.
5. The plan panel shows "No answers yet" in mono type: an empty state that looks like an error log.
6. The page has no h1. On a phone, the top bar takes 3 rows before Naisha appears.

**Cut off / overlapping / inconsistent**
- At 390 the header wraps to 3 lines, so the answer box is near the bottom of the first screen.

**Best-in-class version:** A calm "call" layout: Naisha centred with a soft speaking ring, live captions under her, and progress ("Question 1 of 5 · 00:14") in one header line. A bottom control bar has Mic, Type, and End (red, separated). When typing, Send is lime and fully lit.

---

### 14 · Scorecard (locked)

![Scorecard locked at 1440](design-audit/14-scorecard-locked-1440.png)

Other sizes: [1280](design-audit/14-scorecard-locked-1280.png) · [390](design-audit/14-scorecard-locked-390.png)

**Apple 6 · Impeccable 6 · Emil 5**

**What an Apple designer notices**
1. A good empty state: it explains why it's locked and offers "Start a mock round".
2. "STEP 5 OF 5" while the sidebar numbers it 6.
3. A large blank area below the card.
4. The "MAIN CHARACTER" sticker next to the title again.

**Best-in-class version:** The same, vertically centred, with a ghosted preview of what a scorecard looks like, so the user wants to unlock it.

---

### 15 · Scorecard

![Scorecard at 1440](design-audit/15-scorecard-1440.png)

Other sizes: [1280](design-audit/15-scorecard-1280.png) · [390](design-audit/15-scorecard-390.png) · full: [1440](design-audit/15-scorecard-1440-full.jpg) · [390](design-audit/15-scorecard-390-full.jpg)

**Apple 4 · Impeccable 4 · Emil 5**
**UX psychology:**
- **Peak-end:** this is the emotional peak of the product, and it ends on a storyboard with a small "Start Round 2" link at the very bottom.
- Gestalt similarity breaks: one number shown in three formats.

**What an Apple designer notices**
1. The overall score appears as **6.4** (twice) *and* as "Candidate score **64%**". One number, one format.
2. "Benchmark safe pass 70%" vs "target ≥ 7.0": the same mismatch again.
3. Raw mock keys show to the user: "Mock note for resume_ownership".
4. Colour overload: a cream receipt, a white dimension grid, a lime fixes box, a purple storyboard and cream stat cards.
5. Filler tiles: "Fillers 0" and "Avg 3s" tell the user nothing after a typed round.
6. The receipt is centred with huge empty gutters at 1440, and the toast covers content.

**Cut off / overlapping / inconsistent**
- 3,446 px at desktop, 5,670 px on a phone.
- The toast overlaps the receipt.
- Score formats differ from Overview's.

**Best-in-class version:** The Apple Fitness "workout summary" pattern. One big score and a one-line verdict. Three dimension bars. "Your 3 fixes", each with "Drill this". Then one big "Start Round 2" button. Details (transcript, storyboard) sit behind "See full breakdown". End on encouragement and the next step.

---

### 16 · Settings

![Settings at 1440](design-audit/16-settings-1440.png)

Other sizes: [1280](design-audit/16-settings-1280.png) · [390](design-audit/16-settings-390.png) · full: [1440](design-audit/16-settings-1440-full.jpg)

**Apple 6 · Impeccable 6 · Emil 5**
**UX psychology:**
- Jakob's law mostly honoured: it looks like settings.
- Small targets on a phone (3).

**What an Apple designer notices**
1. The cleanest screen in the app, proof that the brand works when it's calmer.
2. Buttons in three styles: lime "Save details", blue "Change password", grey "Log out". They also use Anton capitals, unlike Sora buttons elsewhere.
3. The email field looks editable but isn't.
4. The phone field's placeholder is just "+91".
5. The Look (Filmi/Pro) toggle is small and easy to miss.
6. The sidebar here loses the PREP STEPS section and gains a "SAVED" chip, so the sidebar changes shape between pages.

**Best-in-class version:** iOS Settings grouping: Profile / Security / Appearance / Danger zone, each a card with rows. Email is shown as read-only text with "Change". One button style for actions; red only in the danger zone.

---

## 3. Across the whole app: what differs between screens

| Element | What differs | Where | What it should be |
|---|---|---|---|
| **Logo** | At least 5 versions: wordmark + green dot (landing), sparkle (onboarding, app), lime + "PREMIERE" tag (signup), sparkle on the left (onboarding 3), pink dot. Hand-built in 6+ files instead of `components/ui/Logo.tsx`. | `Landing.tsx:19, 930`, `SignupForm.tsx:133`, `SceneCast.tsx:82`, `SceneBuild.tsx:135`, `onboarding/shared.tsx:93, 101` | One `<Logo>` with two sizes. |
| **Public header** | Landing: 5 links + Log in + CTA. Log in: "Log in" + avatar. Sign up: logo + "Log in" with icon. Upload: another layout. | public pages | One header: logo · (links on landing only) · one right-side action. |
| **Onboarding header** | A different header on each of the 3 steps; step 3 adds a nav that leaves the flow. | `SceneCast`, `SceneSchedule`, `SceneBuild` | One focused header: logo + "Step n of 3" + "Save & exit". |
| **Step counts** | "of 2" (upload), "of 6" (overview), "of 5" (step pages), sidebar numbered 1–6, Résumé pill "1" vs sidebar "2". | upload, overview, step pills, sidebar | One source of truth: the sidebar's numbers. |
| **Top bar** | The title is right, but the "MAIN CHARACTER" sticker sits next to every title, and "Start mock interview" is always the loudest button. | all app pages | Title only. The primary button is contextual. |
| **Page header** | Some pages: step pill + breadcrumb + source chip. Questions: no pill. Scorecard: stacked pill. | step pages | One `<PageHeader>`: step, title, one-line subtitle. |
| **Sidebar** | Loses "PREP STEPS" and gains "SAVED" on Settings. | Settings | Same shape everywhere; only the highlight moves. |
| **Back / Next bar** | Sticky and covering content on Résumé and Company; not sticky on Questions; double arrows on Résumé. | step pages | One bottom bar, same behaviour, with space reserved so it never covers content. |
| **Cards** | Cream, white, dark, pink and purple, sometimes switching mid-page (Company); different radii and shadow offsets. | everywhere | Two surfaces (cream "paper" and dark "night") plus one accent card per page. |
| **Buttons** | Anton uppercase (Settings, onboarding) vs Sora sentence case (app); press scales of 0.95, 0.98, 0.99 and a translate; lime, blue, grey and olive primaries. | everywhere | One `<Button>` with primary / secondary / quiet / danger; one font; one press. |
| **Type sizes** | 477 uses of `text-xs`; many hand-set sizes (9 px, 10 px, 11 px, 130 px, 200 px). Mono micro-labels at 10–11 px everywhere. | everywhere | A 6–7 step scale. Nothing below 12 px for content; mono for numbers only. |
| **Spacing** | Section gaps vary per page; cards often hug the edges on a phone; large dead zones on desktop (lobby, locked scorecard, settings). | everywhere | One spacing scale (4/8/12/16/24/32/48/64); every page has the same top padding and section gap. |
| **Decoration** | Fake telemetry, barcodes, serials, ROLL/REC, "ENGINE V3.4", stamps and stickers on almost every screen, sometimes on top of text. | everywhere | One theatrical moment per screen; never over text; never fake data. |
| **Toasts** | Land on top of content (Overview, Scorecard); 2+ lines on a phone. | app | Top-centre, short, auto-dismissed, never covering the main action. |

---

## 4. Craft and motion (Emil: Before | After | Why)

| Before | After | Why |
|---|---|---|
| `transition-all` (109 uses) and bare `transition` (108) | `transition-[transform,opacity]` or `transition-colors`, naming the exact properties | `all` animates layout properties by accident and costs frames |
| `stitch.css` `transition: all .25–.28s` with springy `cubic-bezier(0.34,1.56,0.64,1)` | `transform 160ms var(--ease-out)` with `--ease-out: cubic-bezier(0.23,1,0.32,1)` | Overshoot on everyday buttons feels toy-like; save bounce for flicked things |
| Press states: `active:scale-95` (16), `scale-[0.98]` (15), `scale-[0.99]` (6), `translate-y-0.5` (8) | One press: `active:scale-[0.97]` at 100–160 ms on every pressable | The same press everywhere makes the whole app feel like one material |
| Hover styles with no `(hover:hover)` gate | Wrap hover effects in `@media (hover:hover) and (pointer:fine)` | On phones, hover "sticks" after a tap |
| `duration-1000` (7 uses) on UI elements | 150–250 ms; long durations only for one-off celebrations | Anything over 300 ms on UI feels slow |
| Rotated cards that `hover:rotate-0` (dossier, tickets) | Keep the tilt still, or straighten only on focus/press | Moving layout on hover is noisy and hits the frame budget |
| Toast appears over content | Enter from the top: `translateY(-100%)` → `0`, opacity 0 → 1, 250 ms ease-out, with an offset that never covers the main action | Spatial consistency, and it doesn't block the user |
| Checkbox focus outline `#2563eb` (`stitch.css:440`) | Use the global `:focus-visible` ring token | One focus ring everywhere; blue is off-brand |
| Account menu / popovers scale from the centre | `transform-origin` at the trigger (top-right) | Popovers should grow out of what you clicked |
| `backdrop-blur-md` on 17 surfaces, some on top of other glass | Glass only on floating layers (top bar, room pre-call, bottom bar); never glass on glass | Materials encode hierarchy; too much glass flattens it |
| Sticky bottom bars with no reserved space | Add bottom padding the height of the bar, plus a soft fade (scroll-edge effect) | Content should never hide under chrome |
| "Send answer" dim olive at rest | Full lime when there is text; a clear disabled style only when empty | The primary action must look available |

**What already holds up:** reduced motion is respected (`globals.css:146`, `stitch.css`, `theme.css:580`); a global `:focus-visible` ring exists (`globals.css:33`); nothing scrolls sideways at any size; every link goes somewhere real.

---

## 5. Top 20 problems, ranked by impact on the user

Severity: 4 = blocks the task or misleads; 3 = major; 2 = slows people down; 1 = cosmetic.

| # | Sev | Problem | Where |
|---|:-:|---|---|
| 1 | 4 | The company name is read wrongly from careers links ("Careers") and stamped "CONFIRMED". Wrong data everywhere afterwards. | Onboarding 1 |
| 2 | 3 | The main button sits below the fold on the first three screens a new user sees. | Upload, Sign up, Onboarding 3 |
| 3 | 3 | Stickers and decoration cover real text (H1s, hero, tickets). | Landing, Upload, Onboarding 3 |
| 4 | 3 | Three or more equally loud primary buttons per screen; the next step isn't obvious. | Overview, Résumé, Interview |
| 5 | 3 | Step numbers disagree everywhere ("of 2", "of 5", "of 6", sidebar 1–6). | Upload, all step pages, Overview |
| 6 | 3 | Sticky bottom bars cover content and buttons. | Résumé, Company |
| 7 | 3 | Questions: 40 identical cards in a 7,700 px list, and the detail pane isn't sticky. | Questions |
| 8 | 3 | Scorecard shows one score three ways (6.4 / 64% / 70% vs 7.0), shows raw keys, and ends weakly. | Scorecard |
| 9 | 3 | The sign-up form is hidden under decoration. | Sign up |
| 10 | 3 | Jargon field labels ("Security script (password)", "ITEM 01 Name"). | Log in, Sign up |
| 11 | 2 | Video/camera language and fake video chips in a voice-only product. | Landing, Interview, Room |
| 12 | 2 | The mic is checked twice (lobby, then pre-call). | Interview, Room |
| 13 | 2 | Toasts land on top of content. | Overview, Scorecard |
| 14 | 2 | A big "0%" and "+0 PTS" stats on day one read as failure. | Overview, Résumé |
| 15 | 2 | Logo, header and onboarding header differ on almost every screen. | Everywhere |
| 16 | 2 | Fake telemetry, barcodes and serials add noise and look like real data. | Onboarding, Overview, Scorecard |
| 17 | 2 | Touch targets under 24 px on a phone (Company 7, Sign up 6, Scorecard 4, Settings 3). | Phone |
| 18 | 2 | Photo-real Naisha on the landing page breaks the no-likeness rule. | Landing |
| 19 | 1 | Buttons in many styles and fonts; four different press effects. | Everywhere |
| 20 | 1 | Small slips: "© 2025", "4 PAGEs", "● •", double arrows, "CLOSE-UP?" break, double warning icon, "1 MIN" vs "ten minutes". | Various |

---

## 6. The 5 changes that would make it feel truly premium

1. **One loud thing per screen.** Each screen gets exactly one primary button and one theatrical moment (a sticker, a stamp or a ticket), never on top of text. Everything else goes quiet: white or cream, one accent. *This alone fixes about half of the top 20.*
2. **Fit the important things in the first screen.** Upload, Sign up, Log in, Onboarding and the Interview pre-call should each fit in 900 px at 1440, with the button visible. Long pages (Questions, Résumé, Scorecard) switch to "list + detail" or "summary + See details".
3. **One system, used everywhere.** One logo, one header per area (public / onboarding / app), one page header, one bottom bar, one button set, one type scale, one step count. Build them once and delete the hand-made copies.
4. **Honest content.** Remove fake telemetry, fake video chips, raw keys, "+0" stats and wrong steps. Show real progress ("2 of 5 done"), one score format, and data the user can trust, especially the company name.
5. **One feel for touch.** One press (scale 0.97, 160 ms, strong ease-out), hover only on devices that have it, one focus ring, toasts that never cover content, glass only on floating layers. Then make the two peak moments, "Prep kit ready" and "Scorecard", feel earned with one deliberate entrance animation each.

---

## 7. Measurements

From an automated pass over every screen (`docs/design-audit/metrics.json`).

| Screen | Height at 1440 (px) | Height at 390 (px) | Small targets at 390 | Notes |
|---|--:|--:|--:|---|
| Landing | 9,672 | 16,134 | — | |
| Upload | 1,377 | — | — | CTA below the fold |
| Sign up | 1,671 | — | 6 | submit below the fold |
| Log in | 1,068 | — | — | card cut at the fold |
| Onboarding 1–3 | ~900 | — | — | step 3 CTA below the fold on a phone |
| Overview | 1,415 | — | — | |
| Résumé | 3,079 | 6,741 | — | |
| Company | 2,689 | — | 7 | |
| Questions | 7,667 | 9,853 | — | |
| Interview | 963 | — | — | |
| Scorecard | 3,446 | 5,670 | 4 | |
| Settings | 1,868 | — | 3 | |

- **Sideways scrolling:** none, at any size.
- **Missing page title (h1):** Room pre-call and Room live.
- **Code counts:** `transition-all` ×109, bare `transition` ×108, `text-xs` ×477, `backdrop-blur-md` ×17, raw hex colours in components ×28, no `(hover:hover)` gating.

*Audit only. No app code was changed.*
