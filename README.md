# Digital Resume

Personal portfolio of Mohit Gaikwad, a computer vision and applied AI engineer.

Static HTML/CSS/JS site with no build step.

- `index.html`: hero, about, timeline, projects
- `expertise.html`: technical expertise
- `case-studies.html`: case studies
- `assets/`: CSS, JS, images and the downloadable resume (`assets/resume/`)
- `assets/js/fx/`: motion effects (see the table in `DESIGN.md`)
- `assets/data/contributions.json`: GitHub contribution counts for the activity card, written by the daily `Contributions` workflow

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

Serve the repository root from any static host, for example GitHub Pages. Link-preview tags use `https://mohit-robo.github.io/Digital-Resume/`; update the `og:` / `twitter:` / canonical URLs if the site lives elsewhere.

## Updating the resume

Replace `assets/resume/Mohit-Gaikwad-Resume.pdf` with the new PDF, keeping the file name.

## GitHub activity data

`.github/workflows/contributions.yml` runs daily (and on demand from the Actions tab) and commits
`assets/data/contributions.json`. Until its first run the activity card shows a link to the GitHub profile instead.

- Private contributions are counted only when "Include private contributions on my profile" is on in GitHub's profile settings.
- The workflow uses the built-in `GITHUB_TOKEN`. If private counts do not show up, add a repository secret
  `CONTRIBUTIONS_TOKEN` holding a fine-grained personal access token with read-only access; the script uses it when present.
