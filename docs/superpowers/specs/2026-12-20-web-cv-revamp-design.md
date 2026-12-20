# Web CV Revamp — Design Spec

**Date:** 2026-12-20  
**Target branch:** `web-cv` (replaces LaTeX files and drops Reactive Resume)

## 1. Intent & Positioning
- **Why:** Passively exploring Staff IC, Tech Lead, and EM-adjacent software engineering opportunities.
- **Positioning:** Senior Software Engineer operating at broad architectural and cross-team scope, backed by prior engineering leadership experience (~10 engineers at GoTo Financial). Let the work and outcomes convey seniority — no awkward "Staff-Scope" self-labels in the headline or role title.
- **External readability:** Generalize internal Airwallex codenames/acronyms (e.g., "AI on-call debugging agent" instead of Diagno, "log-query MCP server" instead of victorialogs-mcp, "statement service" instead of CCSS, "automated write-off workflows" instead of 180-DPD).

## 2. Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Crisp, **Structured Engineering Spec** multi-page A4 resume (as many pages as the content naturally needs, likely 2–3 pages) with strong typographic hierarchy and zero wasted whitespace.
  - Deterministic multi-page pagination: no split role entries, no orphan headings, clean page footers (`Page X of N`), and no awkward 2-line spillover onto an extra page.
  - Single typed data file (`src/data/resume.ts`) and small, clean React components (`Header`, `SkillsSection`, `ExperienceEntry`, `EducationSection`, `PageSheet`) so a human can easily add a role, bullet, or skill without touching layout or CSS.
  - Automated PDF generation (`npm run pdf` via Playwright) and GitHub Actions deployment to GitHub Pages (publishing both the live HTML view and pre-built `cv.pdf`).
- **Non-Goals:**
  - No artificial 1-page or 2-page cap that forces valuable achievements to be crammed or cut.
  - No Reactive Resume sync.
  - No multi-theme switcher, CMS, or backend server.
- **Anti-Goals:**
  - Cliché LaTeX-clone defaults, ALL-CAPS eyebrows, decorative icons/skill bars, or multi-column sidebars that scramble ATS PDF text extraction.
  - Oversized fonts or bloated margins.
  - Mid-role page splits, orphan section headers, or an awkward 2-line trailing page.

## 3. Approaches Considered
1. **Vite + React + TypeScript + Playwright PDF + GitHub Pages (Selected):** Static by default, minimal boilerplate, fast HMR preview, typed resume data, and deterministic Chromium print PDF in local CLI and GitHub Actions.
2. **Next.js (`output: 'export'`) + Playwright PDF:** Same rendering model with extra framework overhead not needed for a single static CV.
3. **Plain HTML/CSS/JS + Playwright PDF:** Zero build step, but less ergonomic for typed data and maintainable layout components.

## 4. Visual & Layout Architecture (Direction C — Structured Engineering Spec, Oxblood Palette)
- **Palette (6 named tokens, B&W-print safe):**
  - Paper: `#FFFFFF` (web desk surface: `#F4F2F0`)
  - Ink (headings & strong lead-ins): `#171717`
  - Body text: `#333333`
  - Muted metadata (dates, tech stacks, footer): `#6B6B6B`
  - Accent (header left bar, section titles & subtle bullet markers): `#6B1D2A` (deep oxblood; prints as dark charcoal in B&W)
  - Hairline rules: `#E5E0DC`
- **Typography (`better-typography`):**
  - Single crisp geometric-humanist sans family: `Inter` (loaded locally via `@fontsource/inter` weights `400`, `500`, `600`, `700` — never below `400` under `18px`, zero synthetic bold).
  - Hierarchy carried by size and weight: Name `20pt` (`700`, `-0.025em` tracking, `1.15` line-height), Section headings `10.5pt` (`700`, sentence case, no ALL-CAPS), Company `10.5pt` (`700`), Role `9.5pt` (`500`), Body bullets `9.2pt` (`400`, unitless `1.45` line-height), Metadata/dates `8.8pt` (`500`, `font-variant-numeric: tabular-nums`).
  - `font-variant-ligatures: none` for clean ATS PDF text extraction, `text-wrap: balance` on headings, `text-wrap: pretty` on bullets, typographic punctuation (`–`, `×`, curly quotes), root-level `-webkit-font-smoothing: antialiased`.
- **Layout & ATS Safety (`resume-formatter` + `creative-portfolio-resume`):**
  - Pure single-column DOM and PDF reading order (zero layout tables, zero text boxes, zero decorative icons, zero CSS pseudo-element text).
  - Header block anchored by a `3px` left accent bar (`#6B1D2A`), stacked inline contact links below the headline (in document body, not a PDF header).
  - Technical Skills rendered as single-column inline rows (`**Category:** items`) right below the header for maximum ATS parser fidelity.
  - A4 (`210mm × 297mm`) with `13–14mm` vertical and `14–15mm` horizontal margins so body lines stay comfortably scannable.
- **Web vs. Print CSS (`@media screen` vs `@media print`):**
  - Shared tokens in `src/styles/tokens.css` (`--accent: #3730A3`, `--page-margin-x`, `--lh-body`, `text-box: trim-both cap alphabetic`, `sup, sub { line-height: 0 }`).
  - `@media screen`: centered white A4 `.page` sheets on a `#F1F5F9` desk surface with visible page gaps, floating top-right toolbar (`Download PDF`, `Print`), and a fluid mobile fallback below `820px`.
  - `@media print`: `@page { size: A4; margin: 0; }`, `print-color-adjust: exact`, strips toolbar/shadows/desk surface, and enforces `break-after: page` between `.page` sheets so `Cmd+P` and Playwright `page.pdf()` match identically.
- **Pagination Engine & Automated Verification:**
  - Renders atomic, non-splittable blocks (`Header`, `TechnicalSkills`, `ExperienceHeading + first role`, each subsequent `ExperienceEntry`, `EducationSection`).
  - After `document.fonts.ready`, measures exact block heights at A4 printable width and packs whole blocks into explicit `<PageSheet>` containers so no job or section ever splits mid-entry and no heading is orphaned.
  - Adds a subtle page footer (`Yun Long Chong · Page X of N`) when `N > 1`.
  - `scripts/generate-pdf.mjs` asserts on every run that no `.page` overflows (`scrollHeight <= clientHeight`), warns on near-empty trailing pages, verifies the generated `cv.pdf` page count matches the `.page` count, and saves per-page PNGs for visual inspection.

## 5. Content Scope
Source of truth for prose is `cv.md` (converted into `src/data/resume.ts`):
- **Header:** Yun Long Chong · Senior Software Engineer | Distributed Systems & Full-Stack | Former Engineering Lead · Singapore · email · LinkedIn · GitHub.
- **Technical Skills:** 4 categorized rows (Languages, Backend & Distributed Systems, Frontend & Testing, Cloud, Data & AI Tooling).
- **Experience (6 roles, reverse chronological, uncompressed):**
  - **Airwallex — Lending** *(Senior Software Engineer, Sep 2024 – Present)* — 8 bullets covering Collections & Recovery Platform, Cross-Domain Lending Architecture, Billing & Statement Platform, Underwriting & Multi-Currency Repayments, API Modernization & Multi-Region Platform, AI Systems & Internal Agent Tooling (log-query MCP, AI coding-agent CLI/MCP bridge, AI on-call >50%, customer-facing AI copilot), CI/CD & Engineering Velocity (32–59% BDD speedup, ~80% AI logging migration, Hackathon Honorable Mention), and Security/Infra/Leadership (147 BOLA endpoints, PG17, 442+ MRs across 38+ repos).
  - **GIC** *(VP, Investment Insights Group, May 2023 – Sep 2024)* — 4 bullets.
  - **GoTo Financial — Commerce Enablement (Moka POS)** *(Lead Software Engineer, Jun 2021 – Apr 2023)* — 5 bullets (including managing ~10 engineers).
  - **Indeed — Careers** *(Senior Software Engineer, Apr 2019 – Jun 2021)* — 4 bullets.
  - **nuTonomy (now Motional) — Data Platform** *(Senior Software Engineer / Software Engineer, Jan 2017 – Apr 2019)* — 5 bullets.
  - **GovTech — Government Digital Services** *(Product Engineer, Jan 2015 – Jan 2017)* — 3 bullets.
- **Education:** National University of Singapore — B.Comp in Computer Science (First Class Honours), 2010–2014; Dean's List (3 semesters); Applied Cryptography dissertation published at ACM IH&MMSec '16.
- **Dropped:** Summary, Languages (human), standalone Publications, Certifications.

## 6. Left to Builder
- Bundling `Inter` locally (via `@fontsource-variable/inter` or `@fontsource/inter`) so Playwright PDF generation works offline and deterministically in CI with zero network flake.
- Playwright PDF generator (`scripts/generate-pdf.mjs`) verifying selectable text, zero console errors, and capturing per-page PNG screenshots for visual inspection.
- GitHub Actions workflow (`.github/workflows/deploy.yml`) building the Vite app, generating `dist/cv.pdf` via Playwright, and deploying `dist/` to GitHub Pages.
