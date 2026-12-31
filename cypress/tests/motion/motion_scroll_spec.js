import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: scroll effects', () => {
    const figures = ['5,000', '45', '120', '189'];
    const views = [
        { progress: 0.25, degrees: 90, caption: 'A slim side.' },
        { progress: 0.75, degrees: 270, caption: 'All the way round.' },
    ];
    const layers = [
        { progress: 0, spread: 0, caption: 'Built in layers.' },
        { progress: 0.3, spread: 0.39, caption: 'Display and frame.' },
        { progress: 0.6, spread: 0.78, caption: 'Board and battery.' },
        { progress: 1, spread: 1, caption: 'Back glass.' },
    ];

    context('With motion', () => {
        /**
         * Opens the page before each test.
         */
        beforeEach('Open the page', () => {
            landingPage.open();
        });

        views.forEach(({ progress, degrees, caption }) => {
            /**
             * Test Description: Scrolls part of the way through the spin and verifies the angle and caption.
             */
            it(`Turns the phone ${degrees} degrees`, TEST_TAG_SMOKE, () => {
                landingPage.configureScroll({ to: 'spin', progress });
                landingPage.checkPinnedSections({ spin: { turn: degrees, caption } });
            });
        });

        /**
         * Test Description: Scrolls to the back of the phone and back to the front, verifying angle and caption both
         * ways.
         */
        it('Turns the phone 180 degrees and back to 0', TEST_TAG_SMOKE, () => {
            landingPage.configureScroll({ to: 'spin', progress: 0.5 });
            landingPage.checkPinnedSections({ spin: { turn: 180, caption: 'The loop.' } });
            landingPage.configureScroll({ to: 'spin', progress: 0 });
            landingPage.checkPinnedSections({ spin: { turn: 0, caption: 'A clear front.' } });
        });

        /**
         * Test Description: Scrolls through the exploded view and verifies that the layers come apart.
         */
        it('Pulls the layers apart', TEST_TAG_REGRESSION, () => {
            layers.forEach(({ progress, spread, caption }) => {
                landingPage.configureScroll({ to: 'inside', progress });
                landingPage.checkPinnedSections({ inside: { spread, caption } });
            });
        });

        /**
         * Test Description: Verifies that content fades in when reached and out when left.
         */
        it('Fades content in and out', TEST_TAG_REGRESSION, () => {
            landingPage.checkEffects({ isHeadingShown: false });
            landingPage.configureScroll({ to: 'heading' });
            landingPage.checkEffects({ isHeadingShown: true });
            landingPage.configureScroll({ to: 'top' });
            landingPage.checkEffects({ isHeadingShown: false });
        });

        /**
         * Test Description: Verifies that the counters run from the old figures and stop on the new ones.
         */
        it('Counts to the new figures', TEST_TAG_REGRESSION, () => {
            landingPage.checkCounters({ figures, isCountingUp: true });
        });

        /**
         * Test Description: Moves the pointer across the first screen and verifies that the phones follow.
         */
        it('Leans the phones towards the pointer', TEST_TAG_REGRESSION, () => {
            landingPage.configurePointer({ x: 0.9 });
            landingPage.checkPhones({ lean: 'right' });
            landingPage.configurePointer({ x: 0.1 });
            landingPage.checkPhones({ lean: 'left' });
            landingPage.configurePointer({ isOverHero: false });
            landingPage.checkPhones({ lean: 'none' });
        });

        /**
         * Test Description: Verifies that touch ignores lean, pausing stops lean after proving it works, and paused
         * counters show final values.
         */
        it('Keeps the phones straight for touch and while paused', TEST_TAG_REGRESSION, () => {
            // --- Step 1: Touch ---
            landingPage.configurePointer({ x: 0.9, pointerType: 'touch' });
            landingPage.checkPhones({ lean: 'none' });

            // --- Step 2: Prove phones lean before pausing ---
            landingPage.configurePointer({ x: 0.9 });
            landingPage.checkPhones({ lean: 'right' });
            landingPage.configurePointer({ isOverHero: false });
            landingPage.checkPhones({ lean: 'none' });

            // --- Step 3: Paused stops lean and snaps counters ---
            landingPage.configureMotion({ isPaused: true });
            landingPage.configurePointer({ x: 0.9 });
            landingPage.checkPhones({ lean: 'none' });
            landingPage.checkCounters({ figures, isCountingUp: false });
        });

        /**
         * Test Description: Verifies that the progress bar is empty at the top, half full half way and full at the
         * bottom.
         */
        it('Fills the progress bar on the way down', TEST_TAG_REGRESSION, () => {
            landingPage.checkEffects({ progress: 0 });
            landingPage.configureScroll({ to: 'page', progress: 0.5 });
            landingPage.checkEffects({ progress: 0.5 });
            landingPage.configureScroll({ to: 'bottom' });
            landingPage.checkEffects({ progress: 1 });
        });
    });

    context('Reduced motion', () => {
        /**
         * Test Description: Verifies that a visitor who asks for less motion gets still sections and sliders.
         */
        it('Leaves the page still', TEST_TAG_REGRESSION, () => {
            landingPage.open({ motion: 'reduce' });
            landingPage.checkEffects({ pinnedCount: 0, revealCount: 0, isPinnedHintVisible: false });
            landingPage.checkSlider({ author: 'Sample user A', review: 1, movement: 'still' });
        });

        /**
         * Test Description: Verifies that the phones stay straight and the figures are there from the start.
         */
        it('Leaves the phones and figures still', TEST_TAG_REGRESSION, () => {
            landingPage.open({ motion: 'reduce' });
            landingPage.configurePointer({ x: 0.9 });
            landingPage.checkPhones({ lean: 'none' });
            landingPage.checkCounters({ figures });
            landingPage.configureWheel({
                from: { to: 'feature', index: 0 },
                turns: [{ isPrevented: false, index: 0 }],
            });
        });
    });

    context('Tall window', { viewportWidth: 1440, viewportHeight: 1000 }, () => {
        /**
         * Test Description: Verifies that the phone faces the visitor before anything has been scrolled.
         */
        it('Starts the turn at the front', TEST_TAG_REGRESSION, () => {
            landingPage.open();
            landingPage.checkPinnedSections({
                spin: { turn: 0, caption: 'A clear front.' },
                inside: { spread: 0, caption: 'Built in layers.' },
            });
        });
    });

    context('Screen held sideways', { viewportWidth: 812, viewportHeight: 375 }, () => {
        /**
         * Test Description: Verifies that a short screen gets no pinned section.
         */
        it('Pins nothing', TEST_TAG_REGRESSION, () => {
            landingPage.open();
            landingPage.checkEffects({ pinnedCount: 0, isPinnedHintVisible: false });
        });
    });

    context('Height-only resize', { viewportWidth: 375, viewportHeight: 553 }, () => {
        /**
         * Test Description: Verifies that crossing 560px height at the same width does not toggle pinned sections,
         * while changing the width recomputes the pinned layout.
         */
        it('Ignores height-only resizes until the width changes', TEST_TAG_REGRESSION, () => {
            landingPage.open();
            landingPage.checkEffects({ pinnedCount: 0 });
            landingPage.configureScroll({ to: 'heading' });
            landingPage.configureViewport({ height: 630, isScrollHeightKept: true });
            landingPage.checkEffects({ pinnedCount: 0 });
            landingPage.checkLayout({ isHeadingInViewport: true });
            landingPage.configureViewport({ width: 812 });
            landingPage.checkEffects({ pinnedCount: 2 });
        });
    });

    context('Layout', () => {
        [320, 768, 992, 1280].forEach((width) => {
            /**
             * Test Description: Verifies that the page cannot be scrolled sideways at this width.
             */
            it(`Fits a ${width}px screen`, { ...TEST_TAG_REGRESSION, viewportWidth: width }, () => {
                landingPage.open();
                landingPage.checkLayout({ hasSidewaysScroll: false });
            });
        });
    });
});
