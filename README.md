# Quillume Loop — End-to-End Test Showcase

[![Tests](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml/badge.svg)](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml)

End-to-end Cypress and Playwright test suites for an interactive product landing page, testing scroll-driven motion,
theme and colour switching, responsive menus, WCAG 2.2 AA accessibility, offline resilience, and 100% JavaScript
code coverage.

**Live page:** https://syed-ahamed-g-s-mohideen.github.io/quillume-loop-practice-page/  
**CI runs & artifacts:** https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/actions/workflows/tests.yml

> **This is a practice project.** Quillume and the Quillume Loop are invented. The prices, specifications and offers are not real, and nothing is for sale.

## Test coverage at a glance

| Suite              | Scope                                                                                                                  | Runs on                                      |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| **Playwright**     | Every flow, WCAG 2.2 AA axe scans with motion off and on, keyboard focus, a blocked Bootstrap script                   | Chromium, Firefox, WebKit and a Pixel 7      |
| **Cypress**        | The same flows, a rerun of failed specs that keeps the first attempt's evidence, and the coverage gate                 | Chrome, with **100%** coverage of `index.js` |
| **CI deploy gate** | Pull requests run lint, types and both smoke suites. A push to `main` runs both suites in full before the site deploys | [tests.yml](.github/workflows/tests.yml)     |

The weekly run tests everything and deploys nothing. Each run lists its own test counts.

### Why the flows are tested twice

This project compares the two tools on one page. The menu, theme, colours, models, sliders and scroll effects are written
in both on purpose, with the same page objects, so the code and the reports can be read side by side. A team would
pick one. On a real project I would keep Playwright for these flows, and Cypress only for what the table gives to it.

| Only here because of the tool            | Cypress | Playwright | Notes                                                                               |
| ---------------------------------------- | :-----: | :--------: | ----------------------------------------------------------------------------------- |
| **JavaScript code coverage (100% gate)** |   Yes   |     No     | Istanbul instruments `index.js`, and `cy:coverage` fails below 100% on any metric   |
| **Wheel turns with a set time stamp**    |   Yes   |     No     | Tests the wait between two turns to the millisecond                                 |
| **Evidence of the first failed attempt** |   Yes   |     No     | `cypress/scripts/run.js` reruns failed specs once and uploads `cypress/attempts/`   |
| **More than one browser, and a phone**   |   No    |    Yes     | Chromium, Firefox, WebKit and Pixel 7 (touch `scroll-snap` and skip-link behaviour) |

| Measured in one run on `main` (30 December 2026) | Cypress       | Playwright                              |
| ------------------------------------------------ | ------------- | --------------------------------------- |
| Tests                                            | 65, 1 browser | 65 in 4 browsers, 10 skipped by browser |
| Run time on one GitHub runner                    | 47 seconds    | 4.5 minutes                             |

### Do the tests catch bugs?

A green run and 100% coverage do not say so. `npm run test:planted-bugs` puts one bug at a time into the page, runs a
suite and notes which test failed. The [Planted bugs](.github/workflows/planted-bugs.yml) workflow does it for all 20
bugs in `scripts/planted-bugs.json` with both tools, and fails when a bug gets past both.

| Measured on 31 December 2026        | Cypress  | Playwright (Chromium and Pixel 7) |
| ----------------------------------- | -------- | --------------------------------- |
| Bugs caught in the first run        | 16 of 20 | 18 of 20                          |
| Bugs caught after closing the gap   | 16 of 20 | 19 of 20                          |

- **Missed by both at first:** a skip link that stays hidden when the keyboard reaches it. The test only checked that
  the link had the focus. Now it also checks that the link can be seen.
- **Caught only by Cypress:** one swipe on a trackpad that skips several features. It takes wheel turns with a set time.
- **Caught only by Playwright:** a menu that marks the next section too early, content that flickers at the top, the
  hidden skip link, and features that no longer snap into place on a phone.

### Problems found in a review, and the tests added for them

- **Page went dead without Bootstrap ([PR #3](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/3)):** when Bootstrap's CDN was blocked, `index.js` stopped before it set up the theme, colours, models or menu. Bootstrap is now bundled with the page, and the page works without it.
- **Menu left open ([PR #6](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/6)):** tapping the logo on a small screen did not close the menu.
- **Content flickered under the header:** a card that left at the top moved down as it faded, came back on screen and faded in again. Content now fades out only at the bottom.
- **Wrong link marked after scrolling on:** the menu kept marking the link that was tapped last. Now the section on screen decides.

Two gaps in the tests were closed as well: colour tests now check the colour that the phone is painted in
([PR #4](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/4)), and both suites use one list of WCAG 2.2 AA rules, in `testData/accessibility.json`
([PR #5](https://github.com/syed-ahamed-g-s-mohideen/quillume-loop-practice-page/pull/5)).

## Running the tests

```bash
npm install
npx playwright install     # browsers for Playwright, once
npm run pw:test            # Playwright: Chromium, Firefox, WebKit and a phone
npm run cy:run             # Cypress, failed specs run once more
npm run cy:smoke           # critical paths only
npm run cy:coverage        # Cypress with 100% Istanbul code coverage gate
npm run test:planted-bugs -- --tool cypress   # one planted bug at a time, about 20 minutes
npm run lint
npm run typecheck
```

Needs Node 22, 24 or 26 and later (Cypress 16 does not support Node 25). Bootstrap is bundled locally in
`vendor/bootstrap/`, so both suites run without a network connection.

```text
testData/                                   shared models, colours, and WCAG 2.2 AA accessibility rules
scripts/planted-bugs.js                     plants bugs and notes which test catches each
cypress/
  tests/<module>/<module>_<topic>_spec.js   what is tested, as steps
  support/pages/<name>Page/                 selectors and what a user can do
  support/components/<name>/                navbar, slider, accessibility
  support/utils/                            helpers that belong to no page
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
