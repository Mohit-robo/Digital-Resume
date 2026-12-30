# Digital Resume

Personal portfolio of Mohit Gaikwad, a computer vision and applied AI engineer.

Static HTML/CSS/JS site with no build step. Vercel Web Analytics is loaded on every page (enable it in the Vercel project).

- `index.html`: hero, about, timeline, projects
- `expertise.html`: technical expertise
- `case-studies.html`: case studies
- `modelops/`: the ModelOps platform tour, a static build of `showcase/` (Next.js 14). Change `showcase/src`, then `cd showcase && npm install && npm run build` rewrites `modelops/`. The film is `showcase/public/launch.mp4`; the booking link is in `showcase/src/config.ts`.
- `assets/`: CSS, JS, images and the downloadable resume (`assets/resume/`)
- `assets/js/fx/`: motion effects (see the table in `DESIGN.md`)
- `assets/css/theme.css`: colours and type (see `DESIGN.md`)

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Serve the repository root from any static host, for example GitHub Pages. Link-preview tags use `https://mohit-gaikwad.vercel.app/`; update the `og:` / `twitter:` / canonical URLs if the site lives elsewhere.

## Updating the resume

Replace `assets/resume/Mohit-Gaikwad-Resume.pdf` with the new PDF, keeping the file name.
