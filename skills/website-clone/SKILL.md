---
name: website-clone
description: Pixel-perfect clone of a public website from a URL into a locally-runnable frontend project, then swap in the user's own text and images. Visual layout, fonts, colors, spacing, hover/scroll animations and interactions are reproduced; backend is stubbed/mocked, desktop viewport only. Use when the user says things like "复刻这个网站", "clone this site", "照着这个 URL 做一个一样的", or hands over a URL plus their own copy/images.
---

# Website Clone Skill

This skill turns a public URL into a fresh, locally-runnable frontend project that looks and feels identical to the original on desktop, then replaces the original copy/images with the user's data.

Scope and non-goals:
- **In scope**: desktop visual layout, typography, colors, spacing, assets (images/fonts/icons/video), hover/scroll/click animations, page transitions, multi-page navigation if the user names the pages.
- **Out of scope**: mobile/responsive adaptation (unless user asks), real backend, authentication, analytics, third-party trackers, SEO meta beyond what is visible.

## 0. Inputs you need before starting

Ask the user (in their language) and confirm before doing any work:

1. **Source URL** (required). If they only give a screen recording or screenshots, ask whether you may also fetch the live URL — Playwright capture is much more accurate than vision-only reconstruction.
2. **Pages to clone**. Default to the single landing page at the given URL. If they want more, ask for each URL.
3. **Their data** (the swap content). One of:
   - a folder of images + a text file / Markdown / JSON of copy, OR
   - they will hand it over inline after the clone is built.
   If they have not provided it yet, **build the clone with the original content first**, then do the swap as a second pass — do not block on data.
4. **Output directory name**. Default `./clone/`.

Skip questions whose answers are already obvious from the conversation. Do not invent answers.

## 1. Environment setup

Run once per fresh environment. These commands are safe to re-run.

```bash
# Node + Playwright for capture
node -v >/dev/null 2>&1 || { echo "Install Node 20+ first"; exit 1; }
npm init -y >/dev/null 2>&1 || true
npm i -D playwright @playwright/test
npx playwright install chromium --with-deps
```

If `--with-deps` fails (no sudo), fall back to `npx playwright install chromium` and proceed; missing system fonts may slightly affect screenshot fidelity but the clone still works.

## 2. Capture the original

Use the capture script bundled with this skill: `scripts/capture.mjs`. It loads the URL in a real Chromium, waits for network/animations to settle, then writes everything an agent needs to rebuild the page:

```bash
node skills/website-clone/scripts/capture.mjs <URL> <OUT_DIR>
# e.g.
node skills/website-clone/scripts/capture.mjs https://example.com .capture/
```

What it produces in `OUT_DIR/`:

```
raw.html               # initial server HTML
rendered.html          # post-JS DOM snapshot
full.png               # full-page screenshot (1440 viewport)
viewport.png           # above-the-fold screenshot
dom.json               # computed styles for every visible element (font, color, box, position)
network.json           # all requests (url, type, status, content-type)
assets/                # downloaded images, fonts, videos, css, js
interactions.json      # hover/focus state changes captured for top-level interactive elements
animations.json        # CSSAnimations & CSSTransitions seen during scroll
fonts.css              # @font-face rules with local() paths rewritten to ./assets/fonts/...
console.log            # console output during capture (for debugging the source site)
```

Read `rendered.html` and `dom.json` first — they are your ground truth. `raw.html` is only useful for spotting SSR vs hydration differences.

## 3. Pick a tech stack

Decide based on what the capture reveals. Default order of preference (highest fidelity first):

1. **Static HTML + CSS + vanilla JS** — use this when the original is mostly static / marketing / landing pages. Highest visual fidelity, zero framework overhead, easiest local run (`python -m http.server` or `npx serve`).
2. **Vite + React + Tailwind** — use this when the page is component-heavy, has repeated cards/sections, or the user wants to extend it later. Tailwind only if utility-first matches the original's style; otherwise plain CSS modules.
3. **Match the original framework** — if the capture clearly shows Next.js / Nuxt / SvelteKit (look for `_next/`, `__nuxt`, build IDs in `network.json`), and the user wants to keep extending it, mirror that stack.

State your choice in one sentence to the user before scaffolding, e.g. "Going with static HTML/CSS/JS — the page is a single marketing landing without dynamic sections." Do not ask them to pick unless ambiguous.

## 4. Rebuild

Working directory: the output dir from §0 (default `./clone/`).

Order of work — do not skip steps:

1. **Scaffold the project** for the chosen stack and confirm `npm run dev` (or `python -m http.server`) starts cleanly on an empty page.
2. **Bring assets over**. Copy `OUT_DIR/assets/` into the project's `public/` (or equivalent). Re-point font URLs in CSS to the local copies.
3. **Layout pass**. Recreate the page section by section, top to bottom. After each major section, run the dev server and compare with `viewport.png` / `full.png` from the capture. Match:
   - exact pixel widths/heights of hero areas (from `dom.json`)
   - fonts, font-weight, letter-spacing, line-height
   - colors via the hex values in `dom.json` (do not eyeball from screenshots)
   - spacing tokens (paddings/margins from `dom.json`)
4. **Animation pass**. For every entry in `animations.json`:
   - if it's a CSS transition (hover, focus), reproduce the property + duration + easing.
   - if it's a scroll-triggered animation, use IntersectionObserver + the same keyframes.
   - if it's a complex motion sequence (carousels, marquees, parallax), pick the smallest dependency that fits (e.g. plain CSS, or `motion`/`framer-motion` only when needed). Do not pull in a heavy animation lib for a single fade-in.
5. **Interaction pass**. From `interactions.json`, wire up: hover states, dropdowns, modal triggers, tab switches, accordion toggles. Forms: keep the markup and validation UI, but the submit handler should be `e.preventDefault()` + a `console.log` — no network call.
6. **Multi-page**. If the user asked for multiple pages, repeat capture+rebuild per page and share the header/footer as components/partials.

Fidelity checklist before declaring done:
- [ ] No console errors in dev tools.
- [ ] Every asset loads locally (no requests to the original domain in the network tab).
- [ ] Side-by-side screenshot at 1440px viewport matches `full.png` — overlay them and look for drift. Anything > a few pixels off, fix it.
- [ ] Hover every interactive element; the transitions match.
- [ ] Scroll top-to-bottom; scroll-triggered animations fire in the same places.

## 5. Swap in user's data

After the clone matches the original, replace content:

1. **Collect the swap data**. If the user already handed over a folder/messages, parse it. Otherwise ask: "Drop your images and copy now — give me a folder path, or paste the text and attach images."
2. **Build a mapping**. List every text node and image you intend to replace, in order of appearance, and present it to the user as a short table:
   ```
   [hero h1]      original: "Welcome to Foo"  →  new: "<their headline>"
   [hero img]     original: hero.png          →  new: their-hero.jpg
   ...
   ```
   If anything is ambiguous (more original slots than they provided content for, or vice versa), ask before changing files.
3. **Apply edits**. Replace text in the HTML/JSX/templates directly — do not over-engineer with i18n libraries unless the user asks. Drop new images into `public/` with sensible names and update the references.
4. **Preserve dimensions**. If a new image has a wildly different aspect ratio than the original, either crop/resize it or adjust the surrounding CSS — never let the layout shift.
5. **Re-verify**. Reload the dev server, walk through the page again. The structure should be identical; only the content changes.

## 6. Hand over

Output to the user:
- the dev command (`npm run dev` or equivalent) and the local URL
- the path of the project directory
- a one-paragraph summary of what was cloned, what was swapped, and any deliberate departures from the original (e.g. "removed the live chat widget because it required a third-party account")

Do not create README files or extra docs unless the user asks.

## Notes and pitfalls

- **Don't trust the original's minified class names.** Use semantic class names in the clone (`hero`, `feature-card`) — do not copy hashes like `_3xK2a`.
- **Fonts**: prefer the original's `@font-face` files captured to `assets/fonts/`. If they are behind a license server (e.g. Adobe Fonts), substitute the closest Google Font and tell the user.
- **Videos / heavy media**: download them with the capture script, but if they exceed ~20MB and the user hasn't requested them specifically, swap in a poster image and leave a comment for the user to provide their own.
- **Don't recreate analytics, chat widgets, A/B test snippets, cookie banners** unless the user asks.
- **Legal**: this skill is for personal study, prototypes, and sites the user owns or has rights to clone. If the URL is obviously a competitor's production marketing site and the user's stated intent looks like passing off, stop and confirm with the user before proceeding.
