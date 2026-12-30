# Quillume Loop — End-to-End Test Showcase

[![Tests](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml/badge.svg)](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml)

End-to-end Cypress and Playwright test suites for an interactive product landing page, testing scroll-driven motion,
theme and colour switching, responsive menus, WCAG 2.2 AA accessibility, offline resilience, and 100% JavaScript
code coverage.

**Live page:** https://syed-ahamed-g-s-mohideen.github.io/quillume-loop-practice-page/  
**CI runs & artifacts:** https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml

> **This is a practice project.** Quillume and the Quillume Loop are invented. The prices, specifications and offers are not real, and nothing is for sale.

## Test coverage at a glance

| Suite              | Scope                                                                                                                    | Coverage / browsers                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| **Playwright**     | Full cross-browser regression, WCAG 2.2 AA axe scans (motion off & on), keyboard focus, offline Bootstrap check          | 239 tests across Chromium, Firefox, WebKit & Pixel 7                       |
| **Cypress**        | Full interactive regression, flaky-spec rerun with preserved first-attempt evidence, Istanbul coverage gate              | 62 tests enforcing **100%** Stmts / Branches / Funcs / Lines on `index.js` |
| **CI deploy gate** | PRs run lint, typecheck & smoke; pushes to `main` & weekly runs require full Cypress + Playwright before deploying Pages | [tests.yml](.github/workflows/tests.yml)                                   |

### Why both suites exist

| Responsibility                                                   | Cypress | Playwright | Notes                                                                                     |
| ---------------------------------------------------------------- | :-----: | :--------: | ----------------------------------------------------------------------------------------- |
| **JavaScript code coverage (100% gate)**                         |   Yes   |     No     | Istanbul instruments `index.js`; `cy:coverage` fails below 100% on any metric             |
| **Flaky-spec rerun & first-attempt evidence**                    |   Yes   |     No     | `cypress/scripts/run.js` reruns failed specs once and uploads `cypress/attempts/`         |
| **Cross-browser & mobile device matrix**                         |   No    |    Yes     | Chromium, Firefox, WebKit, and Pixel 7 (touch `scroll-snap` and skip-link behaviour)      |
| **Offline / blocked-CDN resilience (`page.route` / intercept)**  |   Yes   |    Yes     | Both block `bootstrap.bundle.min.js` and verify controls keep working                     |
| **WCAG 2.2 AA axe scans + gradient element contrast**            |   Yes   |    Yes     | Shared `testData/accessibility.json` ruleset, motion-off and motion-on scans              |
| **Core interactive flows (nav, theme, colours, models, stunts)** |   Yes   |    Yes     | Mirrored page objects and smoke/regression tags verify parity across both testing styles  |

### Bugs caught and fixed via tests

- **Offline resilience (`QUI-06`, [PR #3](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/3)):** Blocking the Bootstrap CDN used to crash `index.js` before attaching theme, colour, model, or menu listeners. Vendored Bootstrap locally and guarded the carousel so controls still work even without Bootstrap.
- **Computed colour verification (`QUI-08`, [PR #4](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/4)):** Colour tests now assert the computed `--phone-body` custom property and SVG `#phone-shell` fill, not only DOM attributes.
- **Unified WCAG 2.2 AA accessibility (`QUI-11`, [PR #5](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/5)):** Both suites share `testData/accessibility.json` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), fail on every impact level, report rule + element, verify incomplete containers, and scan with motion on.
- **Mobile logo closes navigation drawer (`QUI-16`, [PR #6](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/6)):** Tapping `.navbar-brand` on a 375px screen left the mobile menu open; fixed and covered in both Cypress and Playwright.

## Running the tests

```bash
npm install
npx playwright install     # browsers for Playwright, once
npm run pw:test            # Playwright: Chromium, Firefox, WebKit and a phone
npm run cy:run             # Cypress, failed specs run once more
npm run cy:smoke           # critical paths only
npm run cy:coverage        # Cypress with 100% Istanbul code coverage gate
npm run lint
npm run typecheck
```

Needs Node 22, 24 or 26 and later (Cypress 16 does not support Node 25). Bootstrap is bundled locally in
`vendor/bootstrap/`, so both suites run without a network connection.

```text
testData/                                   shared models, colours, and WCAG 2.2 AA accessibility rules
cypress/
  tests/<module>/<module>_<topic>_spec.js   what is tested, as steps
  support/pages/<name>Page/                 selectors and what a user can do
  support/components/<name>/                navbar, slider, accessibility
  scripts/run.js                            serves the page, runs, reruns failures, measures coverage
playwright/
  tests/<topic>.spec.ts
  pages/, components/, fixtures/, utils/
```

## What is on the practice page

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

Built with HTML, CSS, JavaScript, inline SVG artwork, and [Bootstrap 5.1](https://getbootstrap.com/docs/5.1/) vendored locally.
To open locally without a build step, run `python -m http.server 8000` and visit `http://localhost:8000`.
