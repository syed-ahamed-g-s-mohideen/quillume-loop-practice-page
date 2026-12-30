import accessibility from '@components/accessibility/accessibility';
import navbar from '@components/navbar/navbar';
import slider from '@components/slider/slider';
import { attachComponent } from '@utils/attachComponent';
import { setMotionPreference } from '@utils/motion';

import selectors from './selectors';

/**
 * The landing page and everything that moves on it.
 */
class LandingPage {
    constructor() {
        attachComponent(this, navbar);
        attachComponent(this, slider);
        attachComponent(this, accessibility);
    }

    /**
     * Opens the page with motion on.
     */
    open() {
        this.visit('no-preference');
    }

    /**
     * Opens the page for a visitor who asked for less motion.
     */
    openWithReducedMotion() {
        this.visit('reduce');
    }

    /**
     * Visits the page with a motion preference.
     * @param {'reduce'|'no-preference'} preference - What the visitor asked for.
     */
    visit(preference) {
        setMotionPreference(preference);
        cy.visit('/');
        cy.get(selectors.heading).should('have.text', 'Quillume Loop');
    }

    /**
     * Stops everything that moves.
     */
    pauseMotion() {
        cy.get(selectors.motionToggle).click();
        cy.get(selectors.motionToggle).should('have.text', 'Play motion');
    }

    /**
     * Sets everything moving again.
     */
    resumeMotion() {
        cy.get(selectors.motionToggle).click();
        cy.get(selectors.motionToggle).should('have.text', 'Pause motion');
    }

    /**
     * Gives the slider more time than it needs to move on.
     */
    waitForASliderTurn() {
        // Nothing on the page says a slider has stayed still, so only time can show it.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(5500);
    }

    /**
     * Scrolls part of the way through a pinned section, without smooth scrolling.
     * @param {'spin'|'inside'} name - Which section.
     * @param {number} progress - From 0, its start, to 1, its end.
     */
    scrollThrough(name, progress) {
        cy.window().then((win) => {
            const section = win.document.querySelector(selectors[name].section);
            const start = section.getBoundingClientRect().top + win.scrollY;
            win.scrollTo({ top: start + (section.offsetHeight - win.innerHeight) * progress, behavior: 'instant' });
        });
    }

    /**
     * Verifies the caption of a pinned section.
     * @param {'spin'|'inside'} name - Which section.
     * @param {string} caption - Expected caption.
     */
    verifyCaption(name, caption) {
        cy.get(selectors[name].caption).should('have.text', caption);
    }

    /**
     * Verifies how far the phone has turned.
     * @param {number} degrees - Expected angle.
     */
    verifyTurn(degrees) {
        cy.get(selectors.spin.phone).should(($phone) => {
            expect(parseFloat($phone[0].style.getPropertyValue('--turn'))).to.be.closeTo(degrees, 1);
        });
    }

    /**
     * Verifies how far apart the layers are.
     * @param {number} spread - From 0, closed, to 1, fully open.
     */
    verifySpread(spread) {
        cy.get(selectors.inside.stack).should(($stack) => {
            expect(Number($stack[0].style.getPropertyValue('--spread'))).to.be.closeTo(spread, 0.05);
        });
    }

    /**
     * Verifies that the page shows its plain sections, with nothing waiting to fade in.
     */
    verifyNoEffects() {
        cy.get(selectors.pinned).should('not.exist');
        cy.get(selectors.reveal).should('not.exist');
        cy.get(selectors.pinnedHint).should('not.be.visible');
    }

    /**
     * Verifies that no section is pinned.
     */
    verifyNothingPinned() {
        cy.get(selectors.pinned).should('not.exist');
    }

    /**
     * Scrolls to the fading heading.
     */
    scrollToHeading() {
        cy.get(selectors.fadingHeading).then(($heading) => {
            $heading[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        });
    }

    /**
     * Scrolls back to the top.
     */
    scrollToTop() {
        cy.window().then((win) => {
            win.scrollTo({ top: 0, behavior: 'instant' });
        });
    }

    /**
     * Verifies whether the fading heading is shown.
     * @param {boolean} isShown - Whether it must be.
     */
    verifyHeadingShown(isShown) {
        cy.get(selectors.fadingHeading).should(isShown ? 'have.class' : 'not.have.class', 'shown');
    }

    /**
     * Scrolls to the counters and verifies that each counts up or down to its figure.
     * @param {string[]} figures - Expected final figures, in order.
     */
    verifyCountUp(figures) {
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
     * Verifies that the counters show their final figures immediately when motion is paused.
     * @param {string[]} figures - Expected final figures, in order.
     */
    verifyCountersImmediate(figures) {
        cy.get(selectors.counters).then(($counters) => {
            $counters.each((_, counter) => {
                counter.textContent = counter.dataset.from;
            });
            $counters[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        cy.get(selectors.counters).should(($counters) => {
            expect([...$counters].map((counter) => counter.textContent)).to.deep.equal(figures);
        });
    }

    /**
     * Moves the pointer over the first screen at a horizontal fraction of the viewport width.
     * @param {number} fraction - Horizontal position from 0 (left) to 1 (right).
     * @param {'mouse'|'touch'} [pointerType] - What is pointing.
     */
    movePointer(fraction, pointerType = 'mouse') {
        cy.window().then((win) => {
            cy.get(selectors.hero).trigger('pointermove', { clientX: Math.round(win.innerWidth * fraction), clientY: 300, pointerType });
        });
    }

    /**
     * Takes the pointer off the first screen.
     */
    leaveHero() {
        cy.get(selectors.hero).trigger('pointerleave');
    }

    /**
     * Verifies that the phones stand straight.
     */
    verifyNoLean() {
        cy.get(selectors.phonePair).should(($pair) => {
            expect($pair[0].style.getPropertyValue('--tilt-y')).to.equal('');
        });
    }

    /**
     * Scrolls to the very end of the page.
     */
    scrollToBottom() {
        cy.window().then((win) => {
            win.scrollTo({ top: win.document.body.scrollHeight, behavior: 'instant' });
        });
    }

    /**
     * Verifies how much of the progress bar is filled.
     * @param {number} share - From 0, empty, to 1, full.
     */
    verifyProgress(share) {
        cy.get(selectors.progressBar).should(($bar) => {
            expect(Number($bar[0].style.getPropertyValue('--progress'))).to.be.closeTo(share, 0.01);
        });
    }

    /**
     * Verifies which way the phones lean.
     * @param {'left'|'right'} side - Side they must face.
     */
    verifyLean(side) {
        cy.get(selectors.phonePair).should(($pair) => {
            const tilt = parseFloat($pair[0].style.getPropertyValue('--tilt-y'));
            expect(Math.sign(tilt)).to.equal(side === 'right' ? 1 : -1);
        });
    }

    /**
     * Sets the viewport size and waits for the browser to deliver the resize event.
     * @param {number} width - Pixels.
     * @param {number} height - Pixels.
     */
    setViewport(width, height) {
        cy.window().then((win) => {
            const resized = new Promise((resolve) => win.addEventListener('resize', resolve, { once: true }));
            cy.viewport(width, height);
            cy.wrap(resized, { log: false });
        });
    }

    /**
     * Verifies how many sections are currently pinned.
     * @param {number} count - Expected number of pinned sections.
     */
    verifyPinnedCount(count) {
        cy.get(selectors.pinned).should('have.length', count);
    }

    /**
     * Passes the current document scrollHeight to a callback.
     * @param {(height: number) => void} check - Receives the scrollHeight in pixels.
     */
    withScrollHeight(check) {
        cy.document().then((document) => check(document.documentElement.scrollHeight));
    }

    /**
     * Verifies that the document height did not jump sharply after a height-only resize.
     * @param {number} previous - Previous scrollHeight in pixels.
     * @param {number} [tolerance] - Maximum allowed pixel change.
     */
    verifyScrollHeightNear(previous, tolerance = 500) {
        cy.document().should((document) => {
            expect(Math.abs(document.documentElement.scrollHeight - previous), 'scrollHeight change').to.be.lessThan(tolerance);
        });
    }

    /**
     * Verifies that the specs heading sits within the viewport.
     */
    verifyHeadingInViewport() {
        cy.get(selectors.fadingHeading).should(($heading) => {
            const box = $heading[0].getBoundingClientRect();
            const { innerHeight } = $heading[0].ownerDocument.defaultView;
            expect(box.top, 'heading top').to.be.lessThan(innerHeight);
            expect(box.bottom, 'heading bottom').to.be.greaterThan(0);
        });
    }

    /**
     * Verifies that the page cannot be scrolled sideways.
     */
    verifyNoSidewaysScroll() {
        cy.document().should((document) => {
            const { scrollWidth, clientWidth } = document.documentElement;
            expect(scrollWidth).to.be.at.most(clientWidth);
        });
    }
    /**
     * Scrolls so that a feature starts this far below the top of the window.
     * @param {number} index - Which feature, from 0.
     * @param {number} [below] - Pixels between the top of the window and the feature.
     */
    scrollToFeature(index, below = 0) {
        cy.window().then((win) => {
            const top = win.document.querySelectorAll(selectors.feature)[index].getBoundingClientRect().top + win.scrollY;
            win.scrollTo({ top: top - below, behavior: 'instant' });
        });
    }

    /**
     * Turns the mouse wheel over the features and optionally verifies whether the page prevented default scrolling.
     * @param {object} [turn] - What the wheel reports: `deltaY`, `ctrlKey` while zooming, and optional `at` timestamp in ms.
     * @param {boolean} [prevented] - When set, asserts `event.defaultPrevented`.
     */
    turnWheel(turn = {}, prevented) {
        const { at, ...init } = turn;
        cy.get(selectors.feature).first().then(($feature) => {
            const view = $feature[0].ownerDocument.defaultView;
            const event = new view.WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true, ...init });
            if (at !== undefined) Object.defineProperty(event, 'timeStamp', { value: at });
            $feature[0].dispatchEvent(event);
            if (prevented !== undefined) expect(event.defaultPrevented, 'wheel event prevented').to.equal(prevented);
        });
    }

    /**
     * Waits until the page is ready for the next turn of the wheel.
     */
    restWheel() {
        // The page holds back further turns for a moment and shows no sign of when it stops.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(900);
    }

    /**
     * Verifies where a feature sits in the window.
     * @param {number} index - Which feature, from 0.
     * @param {number} [below] - Pixels between the top of the window and the feature.
     */
    verifyFeatureAt(index, below = 0) {
        cy.get(selectors.feature).eq(index).should(($feature) => {
            expect($feature[0].getBoundingClientRect().top).to.be.closeTo(below, 1);
        });
    }
    /**
     * Verifies that the page has not left the top.
     */
    verifyAtTop() {
        cy.window().its('scrollY').should('eq', 0);
    }
    /**
     * Makes saving fail, as it does when the visitor blocks site data.
     */
    blockStorage() {
        cy.window().then((win) => {
            cy.stub(win.Storage.prototype, 'setItem').throws(new Error('Storage is blocked'));
        });
    }

    /**
     * Waits until hero entrance animations and initial reveal transitions have finished, with no fixed wait.
     */
    waitForSettled() {
        cy.get(`${selectors.reveal}, ${selectors.hero} .hero-text > *`).should(($items) => {
            const view = $items[0].ownerDocument.defaultView;
            const settled = [...$items].every((element) => {
                const { opacity } = view.getComputedStyle(element);
                return element.matches(selectors.reveal) ? opacity === '0' || opacity === '1' : opacity === '1';
            });
            expect(settled, 'all animations settled').to.equal(true);
        });
    }

    /**
     * Blocks Bootstrap's script from loading before the next page load.
     */
    blockBootstrap() {
        cy.intercept('**/bootstrap.bundle.min.js', { statusCode: 404 }).as('blockedBootstrap');
    }
}

export default new LandingPage();
