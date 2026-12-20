# Yun Long Chong — CV

Human-editable web CV built with Vite, React, and TypeScript, with deterministic A4 pagination and Playwright PDF generation.

## Editing Your CV

- **Content:** Edit `src/data/resume.ts` to add or update roles, bullets, skills, or education.
- **Visual tokens (colors, margins, typography):** Edit `src/styles/tokens.css`.
- **Layout & component styles:** Edit `src/styles/global.css`, `src/styles/section.module.css`, and colocated `*.module.css` files under `src/components/`.

## Local Setup & Scripts

```bash
nvm use                  # Uses Node 24 (.nvmrc)
npm install              # Installs React, Vite, Vitest, and Playwright
npm run pdf:install      # Downloads Playwright Chromium binary (one-time)
```

| Script                    | What it does                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------- |
| `npm run dev`             | Live preview with A4 page guides                                                       |
| `npm test`                | Run data, block, and pagination tests                                                  |
| `npm run test:watch`      | Run Vitest in watch mode                                                               |
| `npm run typecheck`       | Run TypeScript strict typecheck                                                        |
| `npm run lint`            | Lint JS/TS/React with Oxlint                                                           |
| `npm run format`          | Format code, CSS, HTML, JSON, and YAML with Oxfmt                                      |
| `npm run format:check`    | Check formatting without modifying files                                               |
| `npm run build`           | Typecheck and build static site into `dist/`                                           |
| `npm run pdf`             | Generate `dist/cv.pdf` and verify overflow + ATS reading order                         |
| `npm run pdf:screenshots` | Generate `dist/cv.pdf` + `.playwright-artifacts/page-*.png`                            |
| `npm run build:all`       | Build static site and generate `dist/cv.pdf`                                           |
| `npm run check`           | Full local verification (`lint` + `format:check` + `typecheck` + `test` + `build:all`) |

## Deployment

`.github/workflows/deploy.yml` runs tests, builds the static site, generates `dist/cv.pdf` via Playwright Chromium, and deploys `dist/` to GitHub Pages (both the live HTML view and downloadable PDF).
