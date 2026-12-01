# Design rules for this site

## Direction (current)
Light, neutral and plain, in the style of a clean product page: off-white paper, hairline white surfaces,
black primary buttons, a floating pill navigation bar and a dotted-grid hero. One sans family
(Hanken Grotesk, self-hosted) carries headings and text. The one memorable element is the detection scene in
the hero, drawn the way a detector overlay is drawn (boxes, classes, track IDs, trails), flat and 2D.
Computer-vision vocabulary appears only where it is true to the work: the hero scene and viewfinder corners on video frames.

Font note: Claude's own typefaces are proprietary and not licensed for reuse, so Hanken Grotesk is the nearest open match.
Change `--font-display` and `--font-body` in `assets/css/style.css` to swap it.

Source for the direction: the frontend-design skill from `anthropics/claude-plugins-official` (read from its repo)
and the owner's reference screenshot. Avoid its list of generated-page tells: cream and terracotta, dark with one acid accent,
identical rounded cards, tracked all-caps labels, mono labels, one accented word in a headline, arrows on links.

Rules for anyone (or any coding agent) editing this portfolio. They combine three sources:
Impeccable's craft floor, the Watermelon "make interfaces feel better" details, and the
résumé rules from Jeff Su's "Write a Killer Résumé in the AI Era" (chapter titles only; the
transcript was not available). Everything lives in `assets/css/polish.css` unless noted.

## Résumé rules (the site is a résumé first)
1. **Readable by machines.** All content is real text in the HTML. It must be visible with JavaScript off
   (`.reveal` only hides content under `html.js`). Keep one `<h1>`, semantic landmarks, and the JSON-LD `Person` block.
2. **Fit is obvious.** The hero names the role, the domain and the top proof points. Lead with the work that matches
   the roles being applied for (currently Optivity first among personal projects).
3. **Know where AI stops.** Every number and claim on the site comes from the owner's own records or code. Never
   add a metric that is not in a résumé, repo or case study.
4. **Prove impact with numbers.** Each project states a measured result (latency, accuracy, throughput, time saved).
   Numbers use tabular figures and may count up once on first view.
5. **Prove AI skills.** Show LLM/VLM serving, RAG and agent work as shipped projects, not interest tags.

## Craft floor (from Impeccable)
- No eyebrows or section numbers above headings. No identical icon-and-text card grids, no nested cards.
- No gradient text, decorative glow or blur, hard offset shadows, or side-stripe borders.
- One elevation system: layered soft shadows, not border plus shadow.
- Mono is only for measurement overlays inside the vision canvas. Labels are sentence case, never tracked all-caps.
- Body measure 65-75ch, balanced headings, contrast at least 4.5:1 for body text.
- Every control has hover, active, focus-visible and disabled states. Theme selection and focus rings.
- One authored motion moment (staggered reveal plus metric count-up). Exponential ease-out. Respect reduced motion.
- A modal only where a task needs interruption. Opening a project modal moves focus in and restores it on close.

## Details (from Watermelon)
- Concentric radii: outer radius = inner radius + padding (cards 14px, media 10px).
- Press feedback `scale(0.96)`; never below 0.95. Never `transition: all`; list exact properties.
- Hit areas at least 40px, buttons 44px. Hover effects only under `@media (hover: hover)`.
- `text-wrap: balance` on headings, `pretty` on body text, `font-variant-numeric: tabular-nums` on numbers.
- Staggered enter delay must not slow hover (`transition-delay: 0s` on `:hover`).

## Responsive
- Videos use `aspect-ratio: 16 / 9`, never fixed pixel heights. Iframes are `loading="lazy"`.
- Project grid is 6 columns: professional cards span 3, small personal cards span 2, the lead spans all.
  At 900px small personal cards span 3; at 600px everything is one column.
- Check at 390, 768 and 1280px: no horizontal scroll, no cropped text.

## Expertise page structure
Platforms first (Optivity, Sentinel: a short summary on the left, a plain feature list on the right, no card grid),
then Skills and tools in two columns, then progression. Numbering appears only on the Optivity workflow and the
progression timeline, where order is real. Keep platform copy to what the products do, taken from the owner's own demos.

## Motion effects (assets/js/fx/, assets/css/fx.css)
Ported from KokonutUI component behaviour into plain ES modules, loaded by `assets/js/fx/main.js` on every page.
Each effect acts only on elements with a matching `data-fx` attribute, and each one is progressive enhancement:
the HTML reads the same with JS off, and reduced motion gets the final, still state.

| Effect | Where | Attribute | Notes |
| --- | --- | --- | --- |
| Dot field | Intro + About | `data-fx="dot-field"` on the wrapper | Canvas halftone, seed 7. Pointer leaves a wake, click/tap sends a shockwave. Draws only while moving, pauses off screen. Without JS the CSS dotted grid stays. |
| Typewriter | Hero role line | `data-fx="typewriter" data-phrases="a|b"` | Typos and corrections, backspace or select-to-delete, caret blinks only when idle. Phrases must be true to the résumé. |
| Decode | "Coming soon" badges | `data-fx="decode"` | Letters scramble and lock left to right, once, on first view. |
| Morph | Contact heading | `data-fx="morph" data-words="a|b"` | Shared letters travel, old ones fall, new ones land. |
| Agent steps | Professional Timeline | `data-fx="agent-steps"` on `.timeline` | Roles run oldest to newest as pending, running, done with a live log of their bullets; the current role stays running. Nothing is hidden. |
| Activity terrain | GitHub Activity section | `data-fx="activity-terrain"` | Reads `assets/data/contributions.json` (daily GitHub Action). Drag to turn, Flat toggle. Phones show the last 26 weeks. |
| Contact popup | Every "Get in Touch" / mailto link | `data-contact="picker"`, `"compose"` or `"none"` | Platform picker, then an editable draft that opens in Gmail (mail app on phones). No form service. The links stay mailto for no-JS and modifier-clicks. |

Keep the buttons' look unchanged; the popup only changes what a click does.
