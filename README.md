# Quillume Loop practice page

[![Tests](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml/badge.svg)](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml)

A landing page for a made-up phone, built to practise front-end layout.

> **This is a practice project.** Quillume and the Quillume Loop are invented. The prices, specifications and offers are not real, and nothing is for sale.

**Live page:** https://syed-ahamed-g-s-mohideen.github.io/quillume-loop-practice-page/

## What is on the page

- A floating header that follows your position and collapses into a menu on small screens
- Dark and light themes; dark to begin with, and the choice is remembered
- Hero section with phone artwork drawn in SVG
- Scroll-driven stunts: a 3D phone that turns a full circle and an exploded view of its layers
- Hero phones that lean towards the mouse pointer
- Three features, each a full screen, moved through one scroll at a time
- An auto-playing review slider
- Scroll fade-in and fade-out, floating phones and animated artwork, with a button that pauses the motion (and no motion if your system asks for less)
- "What's new" against a first-generation Loop
- Colour picker that recolours the phone
- Three models: Loop Lite, Loop and Loop Pro, with the chosen one marked on its card and in the comparison
- Specifications, comparison table and pricing panel with a model selector
- Sample reviews, clearly marked as made up

## Built with

HTML, CSS, JavaScript and [Bootstrap 5.1](https://getbootstrap.com/docs/5.1/), vendored locally in `vendor/bootstrap/`. All artwork is inline SVG.

The behaviour is in `index.js`, one JSDoc-commented function per job (`npm run lint` checks the comments). Shared
colours are custom properties in `css/style.css`, and the phone drawings reuse their common parts.

## Run it

There is no build step. Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

## Tests

The page is tested twice, with Cypress and with Playwright, in the same layout: page objects with their selectors,
shared components, smoke and regression tags, and specs that read as steps.

```bash
npm install
npx playwright install     # browsers for Playwright, once
npm run pw:test            # Playwright: Chromium, Firefox, WebKit and a phone
npm run cy:run             # Cypress, failed specs run once more
npm run cy:smoke           # critical paths only
npm run cy:coverage        # Cypress with code coverage, report in coverage/index.html
npm run lint
npm run typecheck
```

Both suites run the same axe-core accessibility checks (`testData/accessibility.json`) against WCAG 2.0, 2.1 and 2.2 A and AA
(`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), failing on every impact level and reporting both the rule and element.
Both also scan with motion on (pinned layout) and allow only the known gradient, overlap and non-text `color-contrast` incomplete
containers by name. A GitHub Actions workflow
([tests.yml](.github/workflows/tests.yml)) runs lint, type checks and smoke tests on every pull request, and the full
Cypress (with coverage) and Playwright suites on pushes to `main`, every Monday, and on demand from the Actions tab.
GitHub Pages deploys only after the full suites pass on `main`.

```text
testData/                                   the three models, used by both suites
cypress/
  tests/<module>/<module>_<topic>_spec.js   what is tested, as steps
  support/pages/<name>Page/                 selectors and what a user can do
  support/components/<name>/                navbar, slider, accessibility
  scripts/run.js                            serves the page, runs, reruns failures, measures coverage
playwright/
  tests/<topic>.spec.ts
  pages/, components/, fixtures/, utils/
```

Needs Node 22, 24 or 26 and later (Cypress 16 does not support Node 25). Bootstrap is bundled locally, so the
tests run without a network connection.

### Code coverage

`npm run cy:coverage` serves a copy of `index.js` that counts what runs, using Istanbul, and fails when statements,
branches, functions or lines fall below 100% (`.nycrc.json`). The latest report:

| File | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `index.js` | 100% (183/183) | 100% (63/63) | 100% (51/51) | 100% (164/164) |

It covers `index.js`, measured by the Cypress suite. The one-line theme script in the page's head, HTML, CSS and
Bootstrap are not measured.
