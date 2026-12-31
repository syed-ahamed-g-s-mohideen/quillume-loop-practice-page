import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Motion: features', () => {
    // A phone has no mouse wheel; it snaps to each feature with CSS instead.
    test.skip(({ isMobile }) => isMobile, 'A phone has no mouse wheel');

    /**
     * Opens the page before each test.
     */
    test.beforeEach(async ({ landingPage }) => {
        await landingPage.open();
    });

    /**
     * Test Description: Turns the wheel and verifies that each turn moves one feature.
     */
    test('Moves one feature for each turn of the wheel', TEST_TAG_SMOKE, async ({ landingPage }) => {
        // --- Down one at a time, then back up, resting between turns ---
        await landingPage.configureWheel({
            from: { to: 'feature', index: 0, offset: 400 },
            turns: [
                { isByWheel: true, index: 0 },
                { isByWheel: true, isRested: true, index: 1 },
                { isByWheel: true, isRested: true, index: 2 },
                { isByWheel: true, isRested: true, deltaY: -100, index: 1 },
            ],
        });
        await landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Verifies that the page scrolls on as usual past the last feature.
     */
    test('Lets the page scroll on after the last feature', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.configureWheel({
            from: { to: 'feature', index: 2 },
            turns: [{ isByWheel: true }],
        });
        await landingPage.checkLayout({ feature: { index: 2, offset: -100 } });
    });

    /**
     * Test Description: Sends spaced turns within 200ms, as a trackpad burst does, and verifies that they advance
     * only one feature.
     */
    test('Counts a burst of turns once', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        // The page has arrived after the first turn, so a later one that counted would move it on
        await landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [
                { at: 1000, isPrevented: true, index: 1 },
                { at: 1100, isPrevented: true },
                { at: 1190, isPrevented: true },
            ],
        });
        await landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Sends steady turns past the 1000ms cap and verifies scrolling advances to and past the last
     * feature.
     */
    test('Lets steady scrolling advance past the features', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        const steady = [1000, 1150, 1300, 1450, 1600, 1750].map((at) => ({ at, isPrevented: true }));
        const late = [
            { at: 1900, isPrevented: true, index: 1 },
            { at: 2050, isPrevented: true, index: 2 },
            { at: 3100, isPrevented: false },
        ];
        await landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [...steady, ...late],
        });
        await landingPage.checkLayout({ feature: { index: 2 } });
    });

    /**
     * Test Description: Verifies that pausing motion stops wheel hijacking over the features.
     */
    test('Leaves the wheel alone while motion is paused', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.configureMotion({ isPaused: true });
        await landingPage.configureWheel({
            from: { to: 'feature', index: 0, offset: 200 },
            turns: [{ isPrevented: false }, { isByWheel: true }],
        });
        await landingPage.checkLayout({ feature: { index: 0, offset: 100 } });
    });

    /**
     * Test Description: Pauses, plays again and verifies that the wheel steps once more.
     */
    test('Steps again once motion plays again', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.configureMotion({ isPaused: true });
        await landingPage.configureMotion({ isPaused: false });
        await landingPage.configureWheel({ from: { to: 'feature', index: 0 }, turns: [{ isPrevented: true }] });
        await landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Turns upwards from between two features and verifies that the one above comes to the top.
     */
    test('Goes back to the top of a feature scrolled past', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.configureWheel({
            from: { to: 'feature', index: 1, offset: -100 },
            turns: [{ deltaY: -100, isPrevented: true }],
        });
        await landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Verifies that the wheel is left alone past the features, while zooming and for sideways turns.
     */
    test('Leaves other turns of the wheel alone', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        // --- Step 1: Zooming, sideways turns and upwards from the first feature ---
        await landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [
                { ctrlKey: true, isPrevented: false },
                { deltaY: 0, isPrevented: false, index: 0 },
                { deltaY: -100, isPrevented: false, index: 0 },
            ],
        });

        // --- Step 2: Downwards from the last one ---
        await landingPage.configureWheel({
            from: { to: 'feature', index: 2 },
            turns: [{ isPrevented: false, index: 2 }],
        });

        // --- Step 3: Far from the features ---
        await landingPage.configureWheel({ from: { to: 'top' }, turns: [{ isPrevented: false }] });
        await landingPage.checkLayout({ scrollY: 0 });
    });

    test.describe('Short screen', () => {
        test.use({ viewport: { width: 1280, height: 540 } });

        /**
         * Test Description: Verifies that a screen shorter than 560px scrolls feature 1 as usual.
         */
        test('Does not step on a short screen', TEST_TAG_REGRESSION, async ({ landingPage }) => {
            await landingPage.configureWheel({
                from: { to: 'feature', index: 1, offset: 200 },
                turns: [{ isPrevented: false }],
            });
            await landingPage.checkLayout({ feature: { index: 1, offset: 200 } });
        });
    });

    test.describe('Narrow window', () => {
        test.use({ viewport: { width: 360, height: 580 } });

        /**
         * Test Description: Verifies that a feature too tall for the window is scrolled as usual, so none of it is
         * skipped.
         */
        test('Does not step past a feature taller than the window', TEST_TAG_REGRESSION, async ({ landingPage }) => {
            await landingPage.configureWheel({
                from: { to: 'feature', index: 0, offset: 200 },
                turns: [{ isPrevented: false }],
            });
            await landingPage.checkLayout({ feature: { index: 0, offset: 200 } });
        });
    });
});

test.describe('Motion: phone feature snap', () => {
    // CSS scroll-snap-type targets coarse-pointer mobile viewports only.
    test.skip(({ isMobile }) => !isMobile, 'Desktop uses wheel stepping instead of touch scroll-snap');

    /**
     * Test Description: Scrolls 60px past the start of the second feature on a phone and verifies
     * that CSS scroll-snap settles the viewport cleanly onto that feature.
     */
    test('Snaps a phone scroll back to the nearest feature', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.configureScroll({ to: 'feature', index: 1, offset: -60 });
        await landingPage.checkLayout({ feature: { index: 1 } });
    });
});
