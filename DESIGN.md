# Design rules for this site

## Direction (current)
Editorial layout after the Claude DESIGN.md published on getdesign.md (getdesign.md/claude/design-md), applied in
`assets/css/theme.css`, which loads after `polish.css` and `fx.css` on every page.

- **Colour:** black, white and metallic gray. Canvas `#f7f7f6`, white surfaces, gray cards `#f1f1f0` / `#ececeb`
  with a hairline `#e1e1df`, ink `#0a0a0a`, body `#363738`, muted `#66686b`. Gray for text accents `#4a4d52`.
  Metallic sheen comes from two gradients, `--metal` (number accents, the active contents marker) and
  `--metal-dark` (the contact band and "Currently exploring"). Primary buttons are black with a soft top highlight.
- **Type:** display in Source Serif 4 (self-hosted, OFL) at weight 400 with negative tracking; body in Hanken Grotesk.
  The Claude spec names proprietary faces; these are the open stand-ins.
- **Blocks before shadows:** cards are gray blocks with a hairline; a shadow appears only on hover.
  Black primary buttons, white secondary buttons with a hairline, a brushed-black callout band for contact,
  a dark footer, dark "window" cards for pipelines on the Expertise page.
- Do not use Anthropic's logo, spike mark or wordmark.

Rules for anyone (or any coding agent) editing this portfolio. They combine three sources:
Impeccable's craft floor, the Watermelon "make interfaces feel better" details, and the
résumé rules from Jeff Su's "Write a Killer Résumé in the AI Era" (chapter titles only; the
transcript was not available). Base rules live in `assets/css/polish.css`; colours and type in `assets/css/theme.css`.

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
- No tracked all-caps eyebrows; a short sentence-case kicker is fine. No identical icon-and-text card grids, no nested cards.
- No gradient text, decorative glow or blur, hard offset shadows, or side-stripe borders.
- One elevation system: layered soft shadows, not border plus shadow.
- Mono is only for the pipeline windows on the Expertise page. Labels are sentence case, never tracked all-caps.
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

## Home page structure
Hero (name, role, one line, buttons, Ball Knowledge "coming soon", three numbers), then About: one short lead
paragraph and five numbered work items written from the résumé, each naming where it was done and its measured
result. No callout cards. Then the timeline, projects and the brushed-black contact band.

## Expertise page structure
Serif header with four résumé numbers, then on-this-page links. Platforms (Optivity, Sentinel): summary beside a
dark window that lists the workflow or pipeline, then numbered feature cards. Skills and tools as cards with a
one-line purpose and tags (Computer Vision first, full width, dark). Progression as a horizontal rail with the
current step marked, then a brushed-black "Currently exploring" band. Keep platform copy to what the products do.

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
| Contact popup | Every "Get in Touch" / mailto link | `data-contact="picker"`, `"compose"`, `"whatsapp"`, `"linkedin"` or `"none"` | Picker (Email, WhatsApp, LinkedIn to write; GitHub, Medium, Resume to look around), then one editable draft with a channel switch. Email opens Gmail compose (mail app on phones), WhatsApp opens wa.me with the text filled in, LinkedIn copies the text and opens the profile. No form service. Links keep real hrefs for no-JS and modifier-clicks. |

| Contents panel | Every page | built by `assets/js/fx/toc.js` | Docked on the left from 1240px, a "Contents" drawer below. Lists every page and its sections; marks the section in view. |
| Clip card | Project videos | `.project-card__video` with a Drive iframe | After KokonutUI Clip Trimmer without the trim handles: poster from Drive's thumbnail, play button, filmstrip. Play swaps in the Drive player. |

The hero has no animated scene; motion is limited to the effects above.
