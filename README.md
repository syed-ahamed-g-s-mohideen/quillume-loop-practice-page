# Quillume Loop practice page

A landing page for a made-up phone, built to practise front-end layout.

> **This is a practice project.** Quillume and the Quillume Loop are invented. The prices, specifications and offers are not real, and nothing is for sale.

**Live page:** https://syed-ahamed-g-s-mohideen.github.io/quillume-loop-practice-page/

## What is on the page

- Navigation that follows your position and collapses into a menu on small screens
- Hero section with phone artwork drawn in SVG
- Scroll-driven stunts: a 3D phone that turns a full circle and an exploded view of its layers
- Hero phones that lean towards the mouse pointer
- Auto-playing feature and review sliders
- Scroll fade-in and fade-out, floating phones and animated artwork, with a button that pauses the motion (and no motion if your system asks for less)
- "What's new" against a first-generation Loop
- Colour picker that recolours the phone
- Three models: Loop Lite, Loop and Loop Pro
- Specifications, comparison table and pricing panel with a model selector
- Sample reviews, clearly marked as made up

## Built with

HTML, CSS, JavaScript and [Bootstrap 5.1](https://getbootstrap.com/docs/5.1/), loaded from a CDN. All artwork is inline SVG.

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

Needs Node 22, 24 or 26 and later (Cypress 16 does not support Node 25). The site loads Bootstrap from a CDN, so the
tests need a network connection.

### Code coverage

`npm run cy:coverage` serves a copy of `index.js` that counts what runs, using Istanbul, and fails when statements,
branches, functions or lines fall below 100% (`.nycrc.json`). The latest report:

| File | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `index.js` | 100% (145/145) | 100% (48/48) | 100% (39/39) | 100% (129/129) |

It covers the page's own script, measured by the Cypress suite. HTML, CSS and Bootstrap are not measured.
