# Web CV Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the legacy LaTeX CV on a fresh `web-cv` branch with a human-editable Vite + React + TypeScript web CV (Direction C — Structured Engineering Spec), deterministic atomic-block A4 pagination, Playwright PDF generation, and GitHub Pages deployment.

**Architecture:** A single typed data file (`src/data/resume.ts`) feeds small, focused React components (`Header`, `SkillsSection`, `ExperienceEntry`, `EducationSection`, `PageSheet`, `Toolbar`). After `document.fonts.ready`, `ResumeDocument` measures each indivisible block at A4 printable width and packs whole blocks into explicit `.page` containers using a pure pagination algorithm (`src/lib/paginate.ts`), so browser `Cmd+P` and Playwright `page.pdf()` produce identical multi-page A4 output with zero mid-role splits or orphan headings.

**Tech Stack:** Vite, React 19, TypeScript, `@fontsource/inter`, Vitest, Playwright (Chromium), GitHub Actions (GitHub Pages). Node `v24.11.1` via `~/.nvm/versions/node/v24.11.1/bin` (npm, no pnpm).

**Spec:** `docs/superpowers/specs/2026-12-20-web-cv-revamp-design.md` (source prose: `cv.md`)

## Global Constraints

- Work on a new git branch `web-cv` branched from `master`; remove legacy LaTeX files (`cv.tex`, `cv.cls`, `bibliography.bib`, `cv.pdf`, `cv_print.pdf`) and gitignore private untracked files (`lattice_*.pdf`, `rxresu.json`).
- Direction C visual tokens (Oxblood palette): Paper `#FFFFFF`, Web desk `#F4F2F0`, Ink `#171717`, Body `#333333`, Muted `#6B6B6B`, Accent `#6B1D2A` (3px header left bar, section titles & bullet markers), Hairline `#E5E0DC`.
- Typography: `Inter` bundled locally (`@fontsource/inter`, weights `400`, `500`, `600`, `700` — never below `400` under `18px`), `font-variant-ligatures: none`, unitless line-heights (`1.15` display, `1.25` headings, `1.45` body bullets), `font-variant-numeric: tabular-nums` on dates/metrics, `text-wrap: balance` on headings, `text-wrap: pretty` on bullets, `text-box: trim-both cap alphabetic`, `sup, sub { line-height: 0 }`, natural sentence case (no ALL-CAPS labels).
- ATS safety: pure single-column DOM and PDF reading order, inline single-column skill rows (no 2-column grid), stacked contact line below headline, no layout tables, no text boxes, no decorative icons or skill bars, contact links in document body.
- No artificial page cap; natural multi-page A4 (`210mm × 297mm`) with `Yun Long Chong · Page X of N` footer when `N > 1`.
- Never include self-labels like `Staff Scope` or internal codenames (`Diagno`, `CCSS`, `180-DPD`, `victorialogs-mcp`).

## Review Focus

1. **Orphan section heading:** `Experience` heading lands at the bottom of page 1 while its first role (`Airwallex`) wraps to page 2 → pinned in Task 3 (`buildAtomicBlocks` bundles `Experience` heading with the first role).
2. **Oversized single block:** A single experience entry taller than `pageContentHeight` causes an infinite pagination loop → pinned in Task 2 (`packBlocks` places it on its own page and advances).
3. **Sub-pixel overflow in Chromium print:** Rounded `getBoundingClientRect()` heights cause a `.page` to exceed `297mm` by 1px and trigger a blank trailing PDF page → pinned in Task 4 (`scripts/generate-pdf.mjs` asserts `scrollHeight <= clientHeight + 1` and `pdfPageCount === domPageCount`).
4. **Font swap after measurement:** Pagination runs before `Inter` finishes loading, causing wrong block heights → pinned in Task 3 (`ResumeDocument` waits for `document.fonts.ready` before setting `data-paginated="true"`) and Task 4 (Playwright waits for `[data-paginated="true"]`).
5. **Private files accidentally committed:** `lattice_*.pdf` or `rxresu.json` tracked in git → pinned in Task 1 (`.gitignore` rules + `git status` check).

---

### Task 1: Branch Setup, Project Scaffold & Typed Resume Data

**Files:**
- Modify: `.gitignore`
- Delete: `cv.tex`, `cv.cls`, `bibliography.bib`, `cv.pdf`, `cv_print.pdf`
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- Create: `src/data/types.ts`, `src/data/resume.ts`
- Test: `src/data/resume.test.ts`

**Interfaces:**
- Produces:
  - `ResumeData`, `ContactLink`, `SkillGroup`, `RoleTitlePeriod`, `ExperienceItem`, `EducationItem` in `src/data/types.ts`
  - `export const resume: ResumeData` in `src/data/resume.ts`

- [ ] **Step 1: Create `web-cv` branch, remove legacy LaTeX files, and update `.gitignore`**

Run:
```bash
git checkout -b web-cv
git rm cv.tex cv.cls bibliography.bib cv.pdf cv_print.pdf
```
Append to `.gitignore`:
```
node_modules/
dist/
.playwright-artifacts/
lattice_*.pdf
rxresu.json
```
Verify `git status --short` does not list `lattice_*.pdf` or `rxresu.json`.

- [ ] **Step 2: Scaffold Vite + React + TypeScript + Vitest project**

Create `package.json` with:
- scripts: `dev` (`vite`), `build` (`tsc --noEmit && vite build`), `preview` (`vite preview`), `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `pdf` (`node scripts/generate-pdf.mjs`)
- dependencies: `react`, `react-dom`, `@fontsource/inter`
- devDependencies: `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `playwright`, `typescript`, `vite`, `vitest`

Create `tsconfig.json` (strict mode, `jsx: "react-jsx"`, `moduleResolution: "bundler"`), `vite.config.ts` (`base: "./"` so GitHub Pages subpath assets and `cv.pdf` links work anywhere), and `index.html` (`<html lang="en">`, title `"Yun Long Chong — Software Engineer"`).

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm install`
Expected: `node_modules/` installed with zero errors.

- [ ] **Step 3: Write the failing data integrity test in `src/data/resume.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { resume } from './resume';

const FORBIDDEN_TERMS = ['Diagno', 'CCSS', '180-DPD', 'victorialogs-mcp', 'Staff Scope', 'Staff-Scope'];

describe('resume data', () => {
  it('contains all 6 roles and 4 skill groups', () => {
    expect(resume.header.name).toBe('Yun Long Chong');
    expect(resume.skills).toHaveLength(4);
    expect(resume.experience).toHaveLength(6);
    expect(resume.experience[0].company).toBe('Airwallex');
    expect(resume.experience[0].bullets).toHaveLength(8);
    expect(resume.education).toHaveLength(1);
  });

  it('excludes internal jargon, awkward self-labels, and semicolons in bullets', () => {
    const serialized = JSON.stringify(resume);
    for (const term of FORBIDDEN_TERMS) {
      expect(serialized).not.toContain(term);
    }
    for (const role of resume.experience) {
      for (const bullet of role.bullets) {
        expect(bullet).not.toContain(';');
      }
    }
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test`
Expected: FAIL — `Cannot find module './resume'`.

- [ ] **Step 5: Implement `src/data/types.ts` and `src/data/resume.ts`**

Define clean, human-editable interfaces in `src/data/types.ts`:
- `HeaderInfo`: `{ name, headline, location, email, links: ContactLink[] }`
- `SkillGroup`: `{ category: string; items: string[] }`
- `RoleTitlePeriod`: `{ title: string; period: string }` (supports both single-title roles and promoted roles like nuTonomy's Senior SWE + SWE)
- `ExperienceItem`: `{ id: string; company: string; team?: string; location: string; roles: RoleTitlePeriod[]; bullets: string[]; techStack: string[] }`
- `EducationItem`: `{ institution: string; degree: string; period: string; highlights: string[] }`

Populate `src/data/resume.ts` verbatim from `cv.md` (keeping natural typographic punctuation: `–`, `×`, `—`).

- [ ] **Step 6: Run tests and commit**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test && npm run typecheck`
Expected: PASS.

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts index.html src/data/
git commit -m "chore: scaffold web-cv app and add typed resume data"
```

---

### Task 2: Pure Atomic-Block Pagination Engine

**Files:**
- Create: `src/lib/paginate.ts`
- Test: `src/lib/paginate.test.ts`

**Interfaces:**
- Produces:
  - `export interface BlockMeasurement { id: string; height: number }`
  - `export interface PageAllocation { blockIds: string[]; usedHeight: number; fillRatio: number }`
  - `export function packBlocks(blocks: BlockMeasurement[], pageContentHeight: number, blockGap: number): PageAllocation[]`

- [ ] **Step 1: Write the failing unit tests in `src/lib/paginate.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { packBlocks } from './paginate';

describe('packBlocks', () => {
  it('returns empty array for no blocks', () => {
    expect(packBlocks([], 900, 12)).toEqual([]);
  });

  it('packs blocks that fit on one page without splitting', () => {
    const pages = packBlocks([
      { id: 'a', height: 200 },
      { id: 'b', height: 300 },
    ], 600, 16);
    expect(pages).toHaveLength(1);
    expect(pages[0].blockIds).toEqual(['a', 'b']);
    expect(pages[0].usedHeight).toBe(516);
  });

  it('moves an entire block to the next page when it would overflow', () => {
    const pages = packBlocks([
      { id: 'a', height: 400 },
      { id: 'b', height: 400 },
      { id: 'c', height: 300 },
    ], 700, 16);
    expect(pages.map(p => p.blockIds)).toEqual([['a'], ['b'], ['c']]);
  });

  it('handles exact-fit boundary without creating an extra page', () => {
    const pages = packBlocks([
      { id: 'a', height: 490 },
      { id: 'b', height: 500 },
    ], 1000, 10);
    expect(pages).toHaveLength(1);
    expect(pages[0].blockIds).toEqual(['a', 'b']);
  });

  it('places an oversized single block on its own page without looping', () => {
    const pages = packBlocks([
      { id: 'small', height: 100 },
      { id: 'giant', height: 1200 },
      { id: 'after', height: 100 },
    ], 900, 10);
    expect(pages.map(p => p.blockIds)).toEqual([['small'], ['giant'], ['after']]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test`
Expected: FAIL — `Cannot find module './paginate'`.

- [ ] **Step 3: Implement `packBlocks` in `src/lib/paginate.ts`**

Greedy order-preserving bin packer:
- Guard `pageContentHeight <= 0` by placing all blocks on page 1.
- For each block, if the current page is empty, place it regardless of height (handles oversized single block cleanly).
- Otherwise, if `usedHeight + blockGap + block.height <= pageContentHeight`, append to current page; else finalize current page and start a new page with this block.
- Compute `fillRatio = usedHeight / pageContentHeight` on each `PageAllocation`.

- [ ] **Step 4: Run tests and commit**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test`
Expected: PASS (all 5 pagination tests + data tests).

```bash
git add src/lib/paginate.ts src/lib/paginate.test.ts
git commit -m "feat: add atomic-block A4 pagination engine"
```

---

### Task 3: Direction C Stylesheet & Human-Editable React Components

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/resume.css`
- Create: `src/lib/blocks.ts`, `src/lib/blocks.test.ts`
- Create: `src/components/Header.tsx`, `src/components/SkillsSection.tsx`, `src/components/ExperienceEntry.tsx`, `src/components/EducationSection.tsx`, `src/components/PageSheet.tsx`, `src/components/Toolbar.tsx`, `src/components/ResumeDocument.tsx`
- Create: `src/App.tsx`, `src/main.tsx`

**Interfaces:**
- Consumes: `resume` & types from `src/data/`, `packBlocks` from `src/lib/paginate.ts`
- Produces:
  - `export type AtomicBlock = { id: string; kind: 'header' | 'skills' | 'experience-first' | 'experience' | 'education'; experienceIndex?: number }`
  - `export function buildAtomicBlocks(data: ResumeData): AtomicBlock[]` in `src/lib/blocks.ts`
  - Rendered DOM contract for Playwright: `[data-paginated="true"]` on root container once font-measured pagination settles, `.page` on each A4 sheet, `.page-content` inside each sheet.

- [ ] **Step 1: Write failing test for atomic block assembly in `src/lib/blocks.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { resume } from '../data/resume';
import { buildAtomicBlocks } from './blocks';

describe('buildAtomicBlocks', () => {
  it('bundles Experience heading with the first role to prevent orphan headings', () => {
    const blocks = buildAtomicBlocks(resume);
    expect(blocks[0].kind).toBe('header');
    expect(blocks[1].kind).toBe('skills');
    expect(blocks[2]).toEqual({ id: 'exp-0', kind: 'experience-first', experienceIndex: 0 });
    expect(blocks[3]).toEqual({ id: 'exp-1', kind: 'experience', experienceIndex: 1 });
    expect(blocks[blocks.length - 1].kind).toBe('education');
    expect(blocks).toHaveLength(9); // header + skills + 6 roles + education
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test`
Expected: FAIL — `Cannot find module './blocks'`.

- [ ] **Step 3: Implement `src/lib/blocks.ts`**

Export `buildAtomicBlocks(data: ResumeData): AtomicBlock[]` returning header, skills, first experience role (`kind: 'experience-first'`, which renders the `Experience` heading + first role together), remaining experience roles, and education.

- [ ] **Step 4: Create `src/styles/tokens.css` and `src/styles/resume.css`**

`src/styles/tokens.css`:
- Color tokens (Oxblood palette): `--paper: #FFFFFF`, `--desk: #F4F2F0`, `--ink: #171717`, `--body: #333333`, `--muted: #6B6B6B`, `--accent: #6B1D2A`, `--rule: #E5E0DC`.
- Typography tokens: `--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`, `--lh-display: 1.15`, `--lh-heading: 1.25`, `--lh-body: 1.45`.
- A4 geometry tokens: `--page-width: 210mm`, `--page-height: 297mm`, `--page-margin-x: 15mm`, `--page-margin-y: 13mm`, `--footer-height: 7mm`, `--block-gap: 11pt`.

`src/styles/resume.css`:
- Root `-webkit-font-smoothing: antialiased`, `font-family: var(--font-sans)`, `font-variant-ligatures: none`, `sup, sub { line-height: 0; }`.
- Direction C components: `3px solid var(--accent)` left bar on `.cv-header`, sentence-case `.section-heading` with `1px solid var(--rule)` bottom border, single-column inline `.skills-list` rows (`<p><strong>Category:</strong> items</p>`), `.entry-header` flex row with right-aligned `font-variant-numeric: tabular-nums` dates, `.bullet-list` with `text-wrap: pretty` and `::marker { color: var(--accent); }`, headings with `text-wrap: balance`, `text-box: trim-both cap alphabetic` on headings/labels.
- Hidden off-screen measurement container `.measure-stage` pinned to exact A4 printable width (`calc(var(--page-width) - 2 * var(--page-margin-x))`).
- `@media screen`: centered `.page` sheets on `--desk`, subtle shadow, floating `.toolbar`, and `@media screen and (max-width: 820px)` fluid responsive layout.
- `@media print`: `@page { size: A4; margin: 0; }`, `print-color-adjust: exact`, hide `.toolbar` and `.measure-stage`, remove desk background/shadows, enforce `.page { break-after: page; }` (and `break-after: auto` on `:last-child`).

- [ ] **Step 5: Implement the focused React components & entrypoints**

- `src/components/Header.tsx` — renders name, headline, location, email (`mailto:`), and clickable links with clean inline spacing (no `·` clutter).
- `src/components/SkillsSection.tsx` — renders `Technical Skills` heading + 2-column CSS grid rows.
- `src/components/ExperienceEntry.tsx` — renders optional `Experience` section heading (when `showSectionHeading` is true), company + team, right-aligned dates/location, single or multi-stage role titles, bullet list, and muted tech stack line.
- `src/components/EducationSection.tsx` — renders `Education` heading + institution, degree, period, and highlights.
- `src/components/PageSheet.tsx` — renders one A4 `.page` with `.page-content` and subtle `.page-footer` (`Yun Long Chong · Page X of N` when `totalPages > 1`).
- `src/components/Toolbar.tsx` — screen-only bar with `Download PDF` (`href="./cv.pdf" download="Yun_Long_Chong_CV.pdf"`) and `Print` (`window.print()`).
- `src/components/ResumeDocument.tsx` — renders `.measure-stage`, waits for `document.fonts.ready`, measures `.measure-stage` block heights + A4 printable height (computed from a `1mm` reference box so CSS mm → px matches Chromium exactly), runs `packBlocks`, and renders `<PageSheet>`s with `data-paginated="true"` once settled.
- `src/App.tsx` and `src/main.tsx` (imports `@fontsource/inter/400.css`, `500.css`, `600.css`, `700.css`, `tokens.css`, `resume.css`).

- [ ] **Step 6: Verify tests, typecheck, and production build, then commit**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test && npm run typecheck && npm run build`
Expected: All tests PASS, `dist/` builds cleanly with bundled `Inter` fonts.

```bash
git add src/
git commit -m "feat: add Direction C styles, React components, and runtime A4 pagination"
```

---

### Task 4: Playwright PDF Generator, Automated Assertions & Visual Verification

**Files:**
- Create: `scripts/generate-pdf.mjs`

**Interfaces:**
- Consumes: `dist/` built by `npm run build`, DOM contract `[data-paginated="true"]` and `.page` from `ResumeDocument.tsx`
- Produces: `dist/cv.pdf` (and `.playwright-artifacts/page-N.png` when `--screenshots` flag is passed)

- [ ] **Step 1: Implement `scripts/generate-pdf.mjs`**

Script behavior:
1. Serve `dist/` via a lightweight local Node `http` static server on `127.0.0.1:0` (ephemeral port, zero extra dependencies).
2. Launch Playwright Chromium, navigate to the local server at desktop viewport (`1280×1000`), wait for `[data-paginated="true"]` and `document.fonts.ready`.
3. Evaluate page health in the browser:
   - Count `.page` elements (`domPageCount`).
   - Assert every `.page` has `scrollHeight <= clientHeight + 1` (fail with non-zero exit if any page overflows).
   - Compute fill ratio per page; log summary and warn if the last page fill ratio `< 0.25`.
4. If `--screenshots` flag is passed, screenshot each `.page` locator to `.playwright-artifacts/page-<n>.png`.
5. Generate `dist/cv.pdf` via `page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } })`.
6. Verify PDF page count (count `/Type /Page\b` objects excluding `/Type /Pages` in the PDF buffer) equals `domPageCount`; fail with non-zero exit on mismatch.
7. Close browser and HTTP server cleanly.

- [ ] **Step 2: Run PDF generation with screenshots and inspect every page visually**

Run:
```bash
export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH"
npx playwright install chromium
npm run build && npm run pdf -- --screenshots
```
Expected: Exit 0, prints page count and fill ratios, writes `dist/cv.pdf` and `.playwright-artifacts/page-*.png`.

Inspect every `.playwright-artifacts/page-*.png` with `read` to verify:
- Typography, margins, alignment, and contrast look crisp (Direction C).
- Zero mid-role splits, zero orphan headings, clean `Page X of N` footers.
- Balanced vertical density (if the last page has a tiny spillover, tune `--block-gap` or `--page-margin-y` in `src/styles/tokens.css`, rebuild, and re-verify).

- [ ] **Step 3: Commit script (and any token tuning)**

```bash
git add scripts/generate-pdf.mjs src/styles/
git commit -m "feat: add Playwright PDF generator with overflow and page-count checks"
```

---

### Task 5: GitHub Actions Deploy Workflow & README

**Files:**
- Create: `.github/workflows/deploy.yml`
- Modify: `Readme.md`

- [ ] **Step 1: Create `.github/workflows/deploy.yml`**

Workflow:
- Trigger on `push` to `master`, `main`, or `web-cv`, plus `workflow_dispatch`.
- Permissions: `contents: read`, `pages: write`, `id-token: write`.
- Single build job (`ubuntu-latest`, Node 24):
  1. `actions/checkout@v4`
  2. `actions/setup-node@v4` (`node-version: 24`, `cache: npm`)
  3. `npm ci`
  4. `npm test`
  5. `npm run build`
  6. `npx playwright install --with-deps chromium`
  7. `npm run pdf` (outputs `dist/cv.pdf` alongside the Vite static site)
  8. `actions/upload-pages-artifact@v3` (`path: dist`)
- Deploy job using `actions/deploy-pages@v4`.

- [ ] **Step 2: Update `Readme.md`**

Short, clear guide explaining:
- Where to edit CV content (`src/data/resume.ts`) and visual tokens (`src/styles/tokens.css`).
- Local commands (`npm run dev`, `npm test`, `npm run build`, `npm run pdf`).
- Automated GitHub Pages deployment (live HTML + downloadable `cv.pdf`).

- [ ] **Step 3: Run full end-to-end verification and commit**

Run: `export PATH="$HOME/.nvm/versions/node/v24.11.1/bin:$PATH" && npm test && npm run typecheck && npm run build && npm run pdf`
Expected: All checks PASS, `dist/cv.pdf` generated cleanly, `git status` shows no private files tracked.

```bash
git add .github/workflows/deploy.yml Readme.md
git commit -m "ci: add GitHub Pages build/PDF workflow and update README"
```
