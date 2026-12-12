# Rollout Status — Self-Hosted Harness Engineering Training

**Active branch:** `feat/docs-site` (branched off `pilot/labs`)  
**Target website:** https://ctco-dev.github.io/agentic-harness/  
**Upstream lectures source:** `walkinglabs/learn-harness-engineering` @ `fe2c4ebd2010aa877b504e141437729296c934e8` (MIT License)

---

## Done

### Course Content & Attribution
- [x] Vendored English **Lectures 01–12** and their `code/` examples into `docs/lecture-01-*` through `docs/lecture-12-*`.
- [x] Normalized all 12 lecture headers: removed Chinese locale switcher links, rewrote `code/` links to `ctco-dev/agentic-harness`, and mapped `Related lab(s)` to our internal `labs/`.
- [x] Created 2-day workshop landing page (`docs/index.md`) covering Day 1 (Lectures 01–03, Martin Fowler's *Harness Engineering*, Lectures 04–06) and Day 2 (Lectures 07–12) plus hands-on labs.
- [x] Added `THIRD_PARTY_NOTICES.md` with full MIT License text and upstream commit provenance.

### Website & Theme (VitePress)
- [x] Configured VitePress (`docs/.vitepress/config.mts`) with `srcDir: '..'` and build-time link rewriting so `labs/` (`00-setup`..`99-sandbox` + `expected.md`) renders directly on the website as a single source of truth without duplicating or editing `labs/` files.
- [x] Enabled Mermaid diagram rendering, interactive fullscreen zoom viewer (`docs/.vitepress/theme/index.js`), local full-text search, light/dark mode, and strict dead-link checking (`ignoreDeadLinks: false`).
- [x] Isolated company customization tokens into `docs/.vitepress/branding.ts` and `docs/.vitepress/theme/branding.css`.
- [x] Fixed Vite dev-server pre-bundling for Mermaid 11 (`optimizeDeps.include: ["mermaid", "fastdom"]`) and verified `docs:dev`, `docs:build`, and `docs:preview` in headless Chrome with zero console errors.

### CI/CD & Repository Hygiene
- [x] Added `.github/workflows/deploy-pages.yml` for automated GitHub Pages builds and deployments.
- [x] Added root `.gitignore`, `package.json`, `package-lock.json`, and updated root `README.md`.
- [x] Pushed `feat/docs-site` to GitHub with preview deployment trigger enabled.

---

## Left Before Going Production

### 1. GitHub Pages & Branch Promotion (Required)
- [ ] Enable **Settings → Pages → Source: GitHub Actions** in `ctco-dev/agentic-harness` and verify the preview site at https://ctco-dev.github.io/agentic-harness/.
- [ ] Review and merge `feat/docs-site` (which includes `pilot/labs`) into `main`.
  - *Note:* Lecture `code/` links and lab `solution/` / `_shared/` links point to `tree/main/...` and will resolve once merged to `main`.
- [ ] Remove the temporary `- feat/docs-site` trigger from `.github/workflows/deploy-pages.yml` so only `main` (and manual `workflow_dispatch`) deploys.
- [ ] Restrict **Settings → Environments → github-pages → Deployment branches** back to `main` only.

### 2. Company Branding & Training Materials Alignment (Required)
- [ ] Customize `docs/.vitepress/branding.ts` (company site title, logo SVG in `docs/public/`, footer copyright).
- [ ] Customize `docs/.vitepress/theme/branding.css` (company color palette and typography, if desired).
- [ ] Verify the 2-day schedule in `docs/index.md` matches the final workshop agenda.
- [ ] Update the main Confluence 1-pager links from `walkinglabs.github.io` to `https://ctco-dev.github.io/agentic-harness/`.
- [ ] Confirm fallback plan for Martin Fowler's *Harness Engineering* article (kept as an external link due to copyright—not vendored).

### 3. Hands-on Labs Dry Run (Carried Over from `labs/README.md`)
- [ ] Complete a full pass on a **Windows laptop** (PowerShell + Git Bash + winget prereqs + `start-lab.mjs` + hooks).
- [ ] Validate `expected.md` notes against real Claude Code runs and fill in the `Tested with` version row in each lab `README.md`.

### 4. Optional / Nice-to-Have
- [ ] Decide whether to include WalkingLabs' bonus Lectures 13–14 (Loop & Graph Engineering) or Resource Library templates in a follow-up PR.
- [ ] Archive or remove this `STATUS.md` file once production rollout is complete.
