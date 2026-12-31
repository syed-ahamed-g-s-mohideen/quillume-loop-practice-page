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
     * Loads the page and waits for the first screen.
     * @param {object} [config] - How the visitor arrives.
     * @param {'reduce'|'no-preference'} [config.motion] - Motion preference.
     * @param {{width: number, height: number}} [config.viewport] - Window size to load at.
     * @param {boolean} [config.isStorageBlocked] - Saving to storage throws.
     * @param {boolean} [config.isBootstrapBlocked] - Bootstrap's script fails to load.
     * @param {boolean} [config.isSettled] - Wait for entrance animations.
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
     * Resizes the window.
     * @param {object} [config] - New size.
     * @param {number} [config.width] - Pixels.
     * @param {number} [config.height] - Pixels.
     * @param {boolean} [config.isScrollHeightKept] - Page height must not change.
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
     * Pauses or plays motion, if needed.
     * @param {object} [config] - What the page should be doing.
     * @param {boolean} [config.isPaused] - True to pause.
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
     * Checks whether motion is paused.
     * @param {object} [expected] - What should be true.
     * @param {boolean} [expected.isPaused] - Whether everything stands still.
     */
    checkMotion({ isPaused } = {}) {
        if (isPaused === undefined) return;
        cy.get(selectors.root).should(isPaused ? 'have.class' : 'not.have.class', 'paused');
        cy.get(selectors.motionToggle).should('have.text', isPaused ? 'Play motion' : 'Pause motion');
    }

    /**
     * Jumps to a place on the page.
     * @param {object} [config] - Target.
     * @param {'top'|'bottom'|'page'|'heading'|'section'|'spin'|'inside'|'feature'} [config.to] - Kind of place.
     * @param {number} [config.progress] - 0 to 1, for `page`, `spin` and `inside`.
     * @param {string} [config.id] - For `section`: its id.
     * @param {number} [config.index] - For `feature`: which one, from 0.
     * @param {number} [config.offset] - Pixels above a section or feature.
     * @throws {Error} On an unknown or incomplete target.
     * @example
     * landingPage.configureScroll({ to: 'spin', progress: 0.5 });
     */
    configureScroll({ to, progress, id, index, offset = 0 } = {}) {
        requireOneOf('to', to, SCROLL_TARGETS);
        if (to === undefined) return;
        switch (to) {
            case 'page':
            case 'spin':
            case 'inside':
                if (progress >= 0 && progress <= 1) break;
                throw new Error(`Scrolling to "${to}" needs a progress from 0 to 1, not "${progress}".`);
            case 'section':
                if (id) break;
                throw new Error('Scrolling to a section needs its id.');
            case 'feature':
                if (Number.isInteger(index)) break;
                throw new Error('Scrolling to a feature needs its index.');
        }

        cy.window().then((win) => {
            const top = this.#scrollTarget(win, { to, progress, id, index, offset });
            win.scrollTo({ top, behavior: 'instant' });
        });
    }

    /**
     * Moves a pointer across the first screen, or takes it off.
     * @param {object} [config] - What the pointer does.
     * @param {number} [config.x] - 0 to 1 across the window.
     * @param {'mouse'|'touch'} [config.pointerType] - What is pointing.
     * @param {boolean} [config.isOverHero] - False leaves the first screen.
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
     * Turns the wheel over the features and checks each turn.
     * @param {object} [config] - Where to start and what to turn.
     * @param {object} [config.from] - Scroll there first.
     * @param {object[]} [config.turns] - Turns: `deltaY`, `ctrlKey`, `at`, `isRested`, `isPrevented`, `index` and
     * `offset`.
     * @param {boolean} [config.isRestedAfter] - Wait out the last turn.
     * @example
     * landingPage.configureWheel({ from: { to: 'feature', index: 0 }, turns: [{ isPrevented: true, index: 1 }] });
     */
    configureWheel({ from, turns = [], isRestedAfter = false } = {}) {
        if (from !== undefined) this.configureScroll(from);
        turns.forEach(({ isRested, index, offset, ...turn }) => {
            if (isRested) this.#restWheel();
            this.#sendWheelTurn(turn);
            if (index !== undefined) this.checkLayout({ feature: { index, offset } });
        });
        if (isRestedAfter) this.#restWheel();
    }

    /**
     * Checks which scroll effects are in place.
     * @param {object} [expected] - Expected state.
     * @param {number} [expected.pinnedCount] - Pinned sections.
     * @param {number} [expected.revealCount] - Pieces of content that fade in.
     * @param {boolean} [expected.isPinnedHintVisible] - Scroll hint shown.
     * @param {boolean} [expected.isHeadingShown] - Specs heading faded in.
     * @param {number} [expected.progress] - Progress bar, 0 to 1.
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
     * Checks the two pinned sections.
     * @param {object} [expected] - Expected state.
     * @param {{turn?: number, caption?: string}} [expected.spin] - Turn and caption.
     * @param {{spread?: number, caption?: string}} [expected.inside] - Layer spread and caption.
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
     * @param {object} [expected] - Expected state.
     * @param {boolean} [expected.hasSidewaysScroll] - Sideways scrolling.
     * @param {boolean} [expected.isHeadingInViewport] - Specs heading on screen.
     * @param {{index: number, offset?: number}} [expected.feature] - Feature and offset from the top.
     * @param {number} [expected.scrollY] - Scroll position.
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
     * @param {'left'|'right'|'none'} expected.lean - Side leaned to, or `none`.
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
     * Checks the counter figures.
     * @param {object} expected - What should be true.
     * @param {string[]} expected.figures - Final figures, in order.
     * @param {boolean} [expected.isCountingUp] - True counts up, false shows at once.
     */
    checkCounters({ figures, isCountingUp }) {
        switch (isCountingUp) {
            case true:
                this.#checkCountUp(figures);
                break;
            case false:
                this.#showOldFigures();
                break;
        }
        cy.get(selectors.counters).should(($counters) => {
            expect([...$counters].map((counter) => counter.textContent)).to.deep.equal(figures);
        });
    }

    /**
     * Checks the skip link takes the first Tab.
     * @param {object} [expected] - What should be true.
     * @param {boolean} [expected.isFollowed] - Also follow it.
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
     * @param {number} config.offset - Pixels above the target.
     * @returns {number} Scroll position.
     */
    #scrollTarget(win, { to, progress, id, index, offset }) {
        const { document } = win;
        switch (to) {
            case 'top':
                return 0;
            case 'bottom':
                return document.body.scrollHeight;
            case 'page':
                return (document.body.scrollHeight - win.innerHeight) * progress;
            case 'section':
                return topOf(document.querySelector(selectors.section(id))) - offset;
            case 'feature':
                return topOf(document.querySelectorAll(selectors.feature)[index]) - offset;
            case 'heading': {
                const heading = document.querySelector(selectors.fadingHeading);
                return topOf(heading) - (win.innerHeight - heading.offsetHeight) / 2;
            }
            default: {
                // Part of the way through a pinned section
                const section = document.querySelector(selectors[to].section);
                return topOf(section) + (section.offsetHeight - win.innerHeight) * progress;
            }
        }
    }

    /**
     * Dispatches one wheel event at the first feature.
     * @param {object} turn - What the wheel reports.
     * @param {number} [turn.deltaY] - Pixels, downwards when positive.
     * @param {boolean} [turn.ctrlKey] - Held while zooming.
     * @param {number} [turn.at] - Time stamp in milliseconds.
     * @param {boolean} [turn.isPrevented] - The page took the turn over.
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
     * Waits for animations and reveals to end.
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
     * Records the counters as they run.
     * @param {string[]} figures - Expected final figures, in order.
     */
    #checkCountUp(figures) {
        cy.get(selectors.counters).then(($counters) => {
            // Records figures, as the page already holds the final ones.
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
     * Puts the counters back to the old figures and scrolls to them.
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
        // The page gives no sign when turns count again.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(900);
    }
}

export default new LandingPage();
