# Design rules for this site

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
- Body measure 65-75ch, balanced headings, contrast at least 4.5:1 for body text.
- Every control has hover, active, focus-visible and disabled states. Theme selection and focus rings.
- One authored motion moment (staggered reveal plus metric count-up). Exponential ease-out. Respect reduced motion.
- A modal only where a task needs interruption. Opening a project modal moves focus in and restores it on close.

## Details (from Watermelon)
- Concentric radii: outer radius = inner radius + padding (cards 16px, media 10px).
- Press feedback `scale(0.96)`; never below 0.95. Never `transition: all`; list exact properties.
- Hit areas at least 40px, buttons 44px. Hover effects only under `@media (hover: hover)`.
- `text-wrap: balance` on headings, `pretty` on body text, `font-variant-numeric: tabular-nums` on numbers.
- Staggered enter delay must not slow hover (`transition-delay: 0s` on `:hover`).

## Responsive
- Videos use `aspect-ratio: 16 / 9`, never fixed pixel heights. Iframes are `loading="lazy"`.
- Project grid is 6 columns: professional cards span 3, small personal cards span 2, the lead spans all.
  At 900px small personal cards span 3; at 600px everything is one column.
- Check at 390, 768 and 1280px: no horizontal scroll, no cropped text.
