# Offerazi design system: one-page summary

**What it is:** one set of sizes for the whole app, so every screen feels like the same product.
**What it does not touch:** colours, fonts (Anton, Unbounded, Sora), copy, personality and the layout idea of each screen. Those stay exactly as Stitch designed them.
**Where it lives:** `app/theme.css` is the only source. To see it live, run `npm run dev` and open `http://localhost:3000/dev/styleguide`. That page is hidden: it isn't linked anywhere and doesn't exist on the live site.

## 1. Text: 7 sizes, no others
| Name | Desktop | Phone | Font | Used for |
|---|---|---|---|---|
| Display | 88px | 52px | Anton | The single huge headline on landing and hero screens |
| H1 | 48px | 36px | Anton | Page title, one per page, same size on every app page |
| H2 | 32px | 28px | Anton | Section titles |
| H3 | 20px | 18px | Sora bold | Card and panel titles |
| Body-L | 16px | 16px | Sora | Intro text, form fields, big buttons |
| Body | 14px | 14px | Sora | Normal text and medium buttons |
| Caption | 12px | 12px | Sora | Small labels, meta info, stickers, small buttons |

Small capital-letter labels always use Caption with the same letter spacing. Text never goes below 12px.

## 2. Spacing: only these steps
**4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96px**
- **4–8:** between an icon and its text, between a label and its field, between chips.
- **12–16:** inside buttons, inputs and small cards.
- **24:** inside cards, and the gap between cards.
- **32:** between groups in one section.
- **48:** between sections.
- **64 / 96:** big breathing room on the landing page.

## 3. Layout
- **Content width:** content is never wider than 1200px. Reading text is never wider than 720px, and forms are never wider than 480px.
- **Page edge margin:** 24px on desktop, 16px on phones.
- **Sidebar:** 256px wide. Under tablet width it becomes a slide-out menu.
- **Top bar:** 64px tall.
- **One left edge:** every page title and card starts at the same place, the sidebar plus the margin.
- **Grid:** 12 columns with 24px gaps (16px on phones). Cards in one row are the same height.

## 4. Components
| Thing | Size | Shape |
|---|---|---|
| Button S | 36px tall, Caption text | Pill |
| Button M | 44px tall, Body text | Pill |
| Button L (one per page, the main action) | 56px tall, Body-L text | Pill |
| Input / text box | 48px tall, 16px text (stops iPhones zooming in) | 12px corners |
| Chip you can click (filters) | 32px tall | Pill |
| Tag / sticker (not clickable) | 24px tall | 6px corners |
| Card | 24px padding (16 on phones) | 16px corners (dark), 20px (paper ticket) |
| Icons | 16 / 20 / 24px | — |

**Tap rule:** anything you can tap has a hit area of at least 44×44px, even when it looks smaller.
**Form rule:** the label sits above the field with an 8px gap. Errors show 8px below the field, in kind words.

## 5. Motion
- **One smooth curve** for everything, with no bouncing on things the user didn't flick.
- **Three speeds:**
  - 150ms for hovers and presses.
  - 250ms for toggles and fades.
  - 400ms for panels and reveals.
- **One soft spring** (500ms) for menus and slide-out sheets.
- **Reduced motion:** if your device asks for less motion, movement switches off. Colour changes still show, so you still get feedback.

## What happens next (Step 3)
Each screen gets moved onto these sizes, in this order:
1. Shared pieces (sidebar, top bar, footer, buttons, inputs, cards, chips).
2. Landing.
3. Upload, sign-up and log-in.
4. Onboarding.
5. The app screens.

Before and after screenshots are taken at desktop (1440px) and phone (390px) width.

## Two looks: Filmi and Pro (Milestone 5)
- **Filmi** is the Stitch design, unchanged. Public pages (landing, upload, sign-up, log-in) always use it.
- **Pro** uses the same screens, layout and copy, with a calmer style:
  - Neutral greys and one indigo accent. Green, amber and red only for scores.
  - Sora for text, Unbounded for headings and big numbers (no Anton).
  - Flat cards with soft shadows; no tilts, hard offset shadows or pulsing.
  - Dark by default, plus Light and "Match my device".
- **Where to switch:** Settings → Look, or "Switch to Pro/Filmi look" in the avatar menu.
- **How it works:** the choice is saved in two cookies on this device, and the server draws the
  page in that look, so there is no flash. All Pro colours live in the `html[data-look="pro"]`
  block at the end of `app/theme.css`.
- **Tests:** the accessibility and worst-case checks run in all three looks (Filmi, Pro dark, Pro light);
  `e2e/look.spec.ts` checks the choice survives a refresh and a logout/login.
