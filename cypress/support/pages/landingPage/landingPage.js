import accessibility from '@components/accessibility/accessibility';
import navbar from '@components/navbar/navbar';
import slider from '@components/slider/slider';
import { press, requireOneOf } from '@utils/actions';
import { attachComponent } from '@utils/attachComponent';
import { isInViewport as isOnScreen, readStyleNumber, topOf } from '@utils/dom';
import { setMotionPreference } from '@utils/motion';

import selectors from './selectors';

const MOTION_PREFERENCES = ['reduce', 'no-preference'];
const SCROLL_TARGETS = ['top', 'bottom', 'page', 'heading', 'section', 'spin', 'inside', 'feature'];
const POINTER_TYPES = ['mouse', 'touch'];
const LEANS = ['left', 'right', 'none'];

/**
 * The landing page and everything that moves on it.
 */
class LandingPage {
    /**
     * Gives the page the methods of its shared parts.
     */
    constructor() {
        attachComponent(this, navbar);
        attachComponent(this, slider);
        attachComponent(this, accessibility);
    }

    /**
     * Loads the page the way a visitor with these settings meets it, and waits for its first screen.
     * @param {object} [config] - How the visitor arrives.
     * @param {'reduce'|'no-preference'} [config.motion] - What the visitor asked for. Motion is on by default.
     * @param {{width: number, height: number}} [config.viewport] - Window size to load at.
     * @param {boolean} [config.isStorageBlocked] - Saving to local storage throws, as when site data is blocked.
     * @param {boolean} [config.isBootstrapBlocked] - Bootstrap's script fails to load.
     * @param {boolean} [config.isSettled] - Also wait until the entrance animations and the first reveals have ended.
     * @throws {Error} When `motion` is not a preference.
     * @example
     * landingPage.open({ motion: 'reduce', isStorageBlocked: true });
     */
    open(config = {}) {
        const { motion = 'no-preference', viewport, isStorageBlocked, isBootstrapBlocked, isSettled } = config;
        requireOneOf('motion', motion, MOTION_PREFERENCES);
        setMotionPreference(motion);
        if (viewport) cy.viewport(viewport.width, viewport.height);
        if (isBootstrapBlocked) cy.intercept('**/bootstrap.bundle.min.js', { statusCode: 404 }).as('blockedBootstrap');
        /**
         * Changes the window before the page's own script runs.
         * @param {Window} win - Window of the page about to load.
         */
        const onBeforeLoad = (win) => {
            if (isStorageBlocked) cy.stub(win.Storage.prototype, 'setItem').throws(new Error('Storage is blocked'));
        };
        cy.visit('/', { onBeforeLoad });
        cy.get(selectors.heading).should('have.text', 'Quillume Loop');
        this.checkMotion({ isPaused: false });
        if (isBootstrapBlocked) {
            cy.wait('@blockedBootstrap');
            cy.window().its('bootstrap').should('be.undefined');
        }
        if (isSettled) this.#waitForSettled();
    }

    /**
     * Resizes the window of the open page and waits until the page has heard of it.
     * @param {object} [config] - The new size. A side left out stays as it is.
     * @param {number} [config.width] - Pixels.
     * @param {number} [config.height] - Pixels.
     * @param {boolean} [config.isScrollHeightKept] - Also check that the document stays about as tall as it was.
     * @example
     * landingPage.configureViewport({ height: 630, isScrollHeightKept: true });
     */
    configureViewport({ width, height, isScrollHeightKept = false } = {}) {
        cy.window().then((win) => {
            const size = { width: width ?? win.innerWidth, height: height ?? win.innerHeight };
            if (size.width === win.innerWidth && size.height === win.innerHeight) return;
            const before = win.document.documentElement.scrollHeight;
            const resized = new Promise((resolve) => win.addEventListener('resize', resolve, { once: true }));
            cy.viewport(size.width, size.height);
            cy.wrap(resized, { log: false });
            if (!isScrollHeightKept) return;
            cy.document().should((document) => {
                const change = Math.abs(document.documentElement.scrollHeight - before);
                expect(change, 'scrollHeight change').to.be.lessThan(500);
            });
        });
    }

    /**
     * Pauses or plays everything that moves, pressing the button only when the page is in the other state.
     * @param {object} [config] - What the page should be doing.
     * @param {boolean} [config.isPaused] - True to stop the motion, false to set it going. Left out changes nothing.
     * @param {'mouse'|'Enter'|'Space'} [config.via] - How the button is pressed.
     * @example
     * landingPage.configureMotion({ isPaused: true, via: 'Space' });
     */
    configureMotion({ isPaused, via = 'mouse' } = {}) {
        if (isPaused === undefined) return;
        cy.get(selectors.root).then(($root) => {
            if ($root.hasClass('paused') !== isPaused) press(selectors.motionToggle, via);
        });
        this.checkMotion({ isPaused });
    }

    /**
     * Checks whether the motion is stopped, on the page and on its button.
     * @param {object} [expected] - What should be true.
     * @param {boolean} [expected.isPaused] - Whether everything stands still.
     */
    checkMotion({ isPaused } = {}) {
        if (isPaused === undefined) return;
        cy.get(selectors.root).should(isPaused ? 'have.class' : 'not.have.class', 'paused');
        cy.get(selectors.motionToggle).should('have.text', isPaused ? 'Play motion' : 'Pause motion');
    }

    /**
     * Scrolls to a place on the page at once, as a visitor who drags the scrollbar does.
     * @param {object} [config] - Where to go. Without `to` the page stays where it is.
     * @param {'top'|'bottom'|'page'|'heading'|'section'|'spin'|'inside'|'feature'} [config.to] - Kind of place.
     * @param {number} [config.progress] - For `page`, `spin` and `inside`: from 0, the start, to 1, the end.
     * @param {string} [config.id] - For `section`: its id.
     * @param {number} [config.index] - For `feature`: which one, from 0.
     * @param {number} [config.offset] - For `section` and `feature`: pixels between the window's top and it.
     * @throws {Error} When the target is unknown or lacks what it needs.
     * @example
     * landingPage.configureScroll({ to: 'spin', progress: 0.5 });
     */
    configureScroll({ to, progress, id, index, offset = 0 } = {}) {
        requireOneOf('to', to, SCROLL_TARGETS);
        if (to === undefined) return;
        if (['page', 'spin', 'inside'].includes(to) && !(progress >= 0 && progress <= 1)) {
            throw new Error(`Scrolling to "${to}" needs a progress from 0 to 1, not "${progress}".`);
        }
        if (to === 'section' && !id) throw new Error('Scrolling to a section needs its id.');
        if (to === 'feature' && !Number.isInteger(index)) throw new Error('Scrolling to a feature needs its index.');

        cy.window().then((win) => {
            const top = this.#scrollTarget(win, { to, progress, id, index, offset });
            win.scrollTo({ top, behavior: 'instant' });
        });
    }

    /**
     * Moves a pointer across the first screen, or takes it off.
     * @param {object} [config] - What the pointer does.
     * @param {number} [config.x] - Horizontal position from 0, the left edge of the window, to 1, the right.
     * @param {'mouse'|'touch'} [config.pointerType] - What is pointing.
     * @param {boolean} [config.isOverHero] - False takes the pointer off the first screen.
     */
    configurePointer({ x, pointerType = 'mouse', isOverHero = true } = {}) {
        requireOneOf('pointerType', pointerType, POINTER_TYPES);
        if (!isOverHero) {
            cy.get(selectors.hero).trigger('pointerleave');
            return;
        }
        if (x === undefined) return;
        cy.window().then((win) => {
            const move = { clientX: Math.round(win.innerWidth * x), clientY: 300, pointerType };
            cy.get(selectors.hero).trigger('pointermove', move);
        });
    }

    /**
     * Turns the mouse wheel over the features, one turn after the other, and checks what each turn does.
     * @param {object} [config] - Where to start and what to turn.
     * @param {object} [config.from] - Scroll there first, with the options of `configureScroll`.
     * @param {object[]} [config.turns] - The turns, in order.
     * @param {number} [config.turns[].deltaY] - Pixels, downwards when positive. 100 when left out.
     * @param {boolean} [config.turns[].ctrlKey] - Held while zooming.
     * @param {number} [config.turns[].at] - Time stamp in milliseconds. Left out, the browser's own.
     * @param {boolean} [config.turns[].isRested] - Wait until the page takes turns again before this one.
     * @param {boolean} [config.turns[].isPrevented] - Whether the page must have taken the turn over.
     * @param {number} [config.turns[].index] - Feature that must be at the top after the turn, from 0.
     * @param {number} [config.turns[].offset] - With `index`: pixels between the top of the window and the feature.
     * @example
     * landingPage.configureWheel({ from: { to: 'feature', index: 0 }, turns: [{ isPrevented: true, index: 1 }] });
     */
    configureWheel({ from, turns = [] } = {}) {
        if (from !== undefined) this.configureScroll(from);
        turns.forEach(({ isRested, index, offset, ...turn }) => {
            if (isRested) this.#restWheel();
            this.#sendWheelTurn(turn);
            if (index !== undefined) this.checkLayout({ feature: { index, offset } });
        });
    }

    /**
     * Checks which scroll effects are in place.
     * @param {object} [expected] - What should be true. A key left out is not checked.
     * @param {number} [expected.pinnedCount] - Sections that stay on screen while the page scrolls.
     * @param {number} [expected.revealCount] - Pieces of content that fade in.
     * @param {boolean} [expected.isPinnedHintVisible] - Whether the words about scrolling on are shown.
     * @param {boolean} [expected.isHeadingShown] - Whether the specs heading has faded in.
     * @param {number} [expected.progress] - Filled share of the progress bar, from 0 to 1.
     */
    checkEffects({ pinnedCount, revealCount, isPinnedHintVisible, isHeadingShown, progress } = {}) {
        if (pinnedCount !== undefined) cy.get(selectors.pinned).should('have.length', pinnedCount);
        if (revealCount !== undefined) cy.get(selectors.reveal).should('have.length', revealCount);
        if (isPinnedHintVisible !== undefined) {
            cy.get(selectors.pinnedHint).should(isPinnedHintVisible ? 'be.visible' : 'not.be.visible');
        }
        if (isHeadingShown !== undefined) {
            cy.get(selectors.fadingHeading).should(isHeadingShown ? 'have.class' : 'not.have.class', 'shown');
        }
        if (progress !== undefined) {
            cy.get(selectors.progressBar).should(($bar) => {
                expect(readStyleNumber($bar[0], '--progress')).to.be.closeTo(progress, 0.01);
            });
        }
    }

    /**
     * Checks what the two pinned sections show at this scroll position.
     * @param {object} [expected] - What should be true. A key left out is not checked.
     * @param {{turn?: number, caption?: string}} [expected.spin] - Degrees the phone has turned, and the caption.
     * @param {{spread?: number, caption?: string}} [expected.inside] - How far apart the layers are, from 0 to 1,
     * and the caption.
     * @example
     * landingPage.checkPinnedSections({ spin: { turn: 90, caption: 'A slim side.' } });
     */
    checkPinnedSections({ spin, inside } = {}) {
        if (spin?.turn !== undefined) {
            cy.get(selectors.spin.phone).should(($phone) => {
                expect(readStyleNumber($phone[0], '--turn')).to.be.closeTo(spin.turn, 1);
            });
        }
        if (inside?.spread !== undefined) {
            cy.get(selectors.inside.stack).should(($stack) => {
                expect(readStyleNumber($stack[0], '--spread')).to.be.closeTo(inside.spread, 0.05);
            });
        }
        if (spin?.caption !== undefined) cy.get(selectors.spin.caption).should('have.text', spin.caption);
        if (inside?.caption !== undefined) cy.get(selectors.inside.caption).should('have.text', inside.caption);
    }

    /**
     * Checks how the page sits in the window.
     * @param {object} [expected] - What should be true. A key left out is not checked.
     * @param {boolean} [expected.hasSidewaysScroll] - Whether the page can be scrolled sideways.
     * @param {boolean} [expected.isHeadingInViewport] - Whether the specs heading is on screen.
     * @param {{index: number, offset?: number}} [expected.feature] - A feature, from 0, and the pixels between the top
     * of the window and it.
     * @param {number} [expected.scrollY] - How far down the page is scrolled, in pixels.
     * @example
     * landingPage.checkLayout({ feature: { index: 1 } });
     */
    checkLayout({ hasSidewaysScroll, isHeadingInViewport, feature, scrollY } = {}) {
        if (hasSidewaysScroll !== undefined) {
            cy.document().should((document) => {
                const { scrollWidth, clientWidth } = document.documentElement;
                expect(scrollWidth > clientWidth, 'scrolls sideways').to.equal(hasSidewaysScroll);
            });
        }
        if (isHeadingInViewport !== undefined) {
            cy.get(selectors.fadingHeading).should(($heading) => {
                expect(isOnScreen($heading[0]), 'heading on screen').to.equal(isHeadingInViewport);
            });
        }
        if (feature !== undefined) {
            const { index, offset = 0 } = feature;
            cy.get(selectors.feature).eq(index).should(($feature) => {
                expect($feature[0].getBoundingClientRect().top, `top of feature ${index}`).to.be.closeTo(offset, 1);
            });
        }
        if (scrollY !== undefined) cy.window().its('scrollY').should('eq', scrollY);
    }

    /**
     * Checks which way the hero phones face.
     * @param {object} expected - What should be true.
     * @param {'left'|'right'|'none'} expected.lean - The side they turn to, or `none` when they stand straight.
     */
    checkPhones({ lean }) {
        requireOneOf('lean', lean, LEANS);
        cy.get(selectors.phonePair).should(($pair) => {
            const { style } = $pair[0];
            if (lean === 'none') {
                expect(style.getPropertyValue('--tilt-y'), 'sideways tilt').to.equal('');
                expect(style.getPropertyValue('--tilt-x'), 'upright tilt').to.equal('');
                return;
            }
            const tilt = parseFloat(style.getPropertyValue('--tilt-y'));
            expect(Math.sign(tilt), 'side faced').to.equal(lean === 'right' ? 1 : -1);
        });
    }

    /**
     * Checks the figures of the counters, and on request how they get there once scrolled to.
     * @param {object} expected - What should be true.
     * @param {string[]} expected.figures - Final figures, in order.
     * @param {boolean} [expected.isCountingUp] - True: each runs from another figure to its own. False: each is put
     * back to its old figure and must show the new one at once. Left out: only the figures shown now are compared.
     */
    checkCounters({ figures, isCountingUp }) {
        if (isCountingUp === true) this.#checkCountUp(figures);
        if (isCountingUp === false) this.#showOldFigures();
        cy.get(selectors.counters).should(($counters) => {
            expect([...$counters].map((counter) => counter.textContent)).to.deep.equal(figures);
        });
    }

    /**
     * Presses Tab once and checks that the skip link takes the focus and is drawn on top, then follows it.
     * @param {object} [expected] - What should be true.
     * @param {boolean} [expected.isFollowed] - Press Enter and check that the address points at the content.
     */
    checkSkipLink({ isFollowed = false } = {}) {
        cy.press('Tab');
        cy.focused().should('match', selectors.skipLink).and(($link) => {
            const [link] = $link;
            const box = link.getBoundingClientRect();
            const drawn = link.ownerDocument.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
            expect(drawn, 'what is drawn where the link is').to.equal(link);
        });
        if (!isFollowed) return;
        cy.press('Enter');
        cy.location('hash').should('eq', '#main');
    }

    /**
     * Works out where to scroll for a target of `configureScroll`.
     * @param {Window} win - Window of the page.
     * @param {object} config - The target, already checked.
     * @param {string} config.to - Kind of place.
     * @param {number} [config.progress] - Share of the way, from 0 to 1.
     * @param {string} [config.id] - Id of a section.
     * @param {number} [config.index] - Number of a feature.
     * @param {number} config.offset - Pixels between the top of the window and the target.
     * @returns {number} Pixels from the top of the document.
     */
    #scrollTarget(win, { to, progress, id, index, offset }) {
        const { document } = win;
        if (to === 'top') return 0;
        if (to === 'bottom') return document.body.scrollHeight;
        if (to === 'page') return (document.body.scrollHeight - win.innerHeight) * progress;
        if (to === 'section') return topOf(document.querySelector(selectors.section(id))) - offset;
        if (to === 'feature') return topOf(document.querySelectorAll(selectors.feature)[index]) - offset;
        if (to === 'heading') {
            const heading = document.querySelector(selectors.fadingHeading);
            return topOf(heading) - (win.innerHeight - heading.offsetHeight) / 2;
        }
        // Part of the way through a pinned section
        const section = document.querySelector(selectors[to].section);
        return topOf(section) + (section.offsetHeight - win.innerHeight) * progress;
    }

    /**
     * Sends one turn of the wheel to the first feature as an event, which does not scroll the page by itself.
     * @param {object} turn - What the wheel reports.
     * @param {number} [turn.deltaY] - Pixels, downwards when positive.
     * @param {boolean} [turn.ctrlKey] - Held while zooming.
     * @param {number} [turn.at] - Time stamp in milliseconds.
     * @param {boolean} [turn.isPrevented] - Whether the page must have taken the turn over.
     */
    #sendWheelTurn({ deltaY = 100, ctrlKey = false, at, isPrevented }) {
        cy.get(selectors.feature).first().then(($feature) => {
            const view = $feature[0].ownerDocument.defaultView;
            const event = new view.WheelEvent('wheel', { deltaY, ctrlKey, bubbles: true, cancelable: true });
            if (at !== undefined) Object.defineProperty(event, 'timeStamp', { value: at });
            $feature[0].dispatchEvent(event);
            if (isPrevented === undefined) return;
            expect(event.defaultPrevented, 'wheel event prevented').to.equal(isPrevented);
        });
    }

    /**
     * Waits until hero entrance animations and initial reveal transitions have finished, with no fixed wait.
     */
    #waitForSettled() {
        cy.get(`${selectors.reveal}, ${selectors.heroItems}`).should(($items) => {
            const view = $items[0].ownerDocument.defaultView;
            const settled = [...$items].every((element) => {
                const { opacity } = view.getComputedStyle(element);
                return element.matches(selectors.reveal) ? opacity === '0' || opacity === '1' : opacity === '1';
            });
            expect(settled, 'all animations settled').to.equal(true);
        });
    }

    /**
     * Records what each counter shows while it runs, scrolls to them and checks where each ends up.
     * @param {string[]} figures - Expected final figures, in order.
     */
    #checkCountUp(figures) {
        cy.get(selectors.counters).then(($counters) => {
            // The page already holds the final figures, so record what each counter shows on the way.
            const seen = [...$counters].map((counter) => {
                const values = [];
                const { MutationObserver } = counter.ownerDocument.defaultView;
                new MutationObserver(() => values.push(counter.textContent)).observe(counter, { childList: true });
                return values;
            });
            $counters[0].scrollIntoView({ block: 'center', behavior: 'instant' });
            cy.wrap(seen, { log: false }).should(() => {
                expect(seen.map((values) => values.at(-1)), 'final figures').to.deep.equal(figures);
                seen.forEach((values, index) => expect(values[0], 'first figure shown').to.not.equal(figures[index]));
            });
        });
    }

    /**
     * Puts every counter back to its old figure and scrolls to them.
     */
    #showOldFigures() {
        cy.get(selectors.counters).then(($counters) => {
            $counters.each((_, counter) => {
                counter.textContent = counter.dataset.from;
            });
            $counters[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        });
    }

    /**
     * Waits until the page is ready for the next turn of the wheel.
     */
    #restWheel() {
        // The page holds back further turns for a moment and shows no sign of when it stops.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(900);
    }
}

export default new LandingPage();
