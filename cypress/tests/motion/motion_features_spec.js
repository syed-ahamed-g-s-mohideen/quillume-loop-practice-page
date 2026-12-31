import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: features', () => {
    /**
     * Opens the page before each test.
     */
    beforeEach('Open the page', () => {
        landingPage.open();
    });

    /**
     * Test Description: Each turn moves one feature.
     */
    it('Moves one feature for each turn of the wheel', TEST_TAG_SMOKE, () => {
        // --- Down, then back up ---
        landingPage.configureWheel({
            from: { to: 'feature', index: 0, offset: 400 },
            turns: [
                { isPrevented: true, index: 0 },
                { isRested: true, isPrevented: true, index: 1 },
                { isRested: true, isPrevented: true, index: 2 },
                { isRested: true, deltaY: -100, isPrevented: true, index: 1 },
            ],
        });
    });

    /**
     * Test Description: A burst of turns moves one feature.
     */
    it('Counts a burst of turns once', TEST_TAG_REGRESSION, () => {
        // A second counted turn would move on
        landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [
                { at: 1000, isPrevented: true, index: 1 },
                { at: 1100, isPrevented: true },
                { at: 1190, isPrevented: true },
            ],
            // Only once the page rests would a counted turn show
            isRestedAfter: true,
        });
        landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Steady turns get past the last feature.
     */
    it('Lets steady scrolling advance past the features', TEST_TAG_REGRESSION, () => {
        const steady = [1000, 1150, 1300, 1450, 1600, 1750].map((at) => ({ at, isPrevented: true }));
        landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [
                ...steady,
                { at: 1900, isPrevented: true, index: 1 },
                { at: 2050, isPrevented: true, index: 2 },
                { at: 3100, isPrevented: false },
            ],
        });
        landingPage.checkLayout({ feature: { index: 2 } });
    });

    /**
     * Test Description: Paused motion frees the wheel.
     */
    it('Leaves the wheel alone while motion is paused', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true });
        landingPage.configureWheel({
            from: { to: 'feature', index: 0, offset: 200 },
            turns: [{ isPrevented: false }],
        });
        landingPage.checkLayout({ feature: { index: 0, offset: 200 } });
    });

    /**
     * Test Description: Playing again restores the steps.
     */
    it('Steps again once motion plays again', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true });
        landingPage.configureMotion({ isPaused: false });
        landingPage.configureWheel({ from: { to: 'feature', index: 0 }, turns: [{ isPrevented: true }] });
        landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Turning up reaches the feature above.
     */
    it('Goes back to the top of a feature scrolled past', TEST_TAG_REGRESSION, () => {
        landingPage.configureWheel({
            from: { to: 'feature', index: 1, offset: -100 },
            turns: [{ deltaY: -100, isPrevented: true }],
        });
        landingPage.checkLayout({ feature: { index: 1 } });
    });

    /**
     * Test Description: Some turns are left to the browser.
     */
    it('Leaves other turns of the wheel alone', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Turns the page leaves alone ---
        landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [
                { ctrlKey: true, isPrevented: false },
                { deltaY: 0, isPrevented: false, index: 0 },
                { deltaY: -100, isPrevented: false, index: 0 },
            ],
        });

        // --- Step 2: Downwards from the last one ---
        landingPage.configureWheel({
            from: { to: 'feature', index: 2 },
            turns: [{ isPrevented: false, index: 2 }],
        });

        // --- Step 3: Far from the features ---
        landingPage.configureWheel({ from: { to: 'top' }, turns: [{ isPrevented: false }] });
        landingPage.checkLayout({ scrollY: 0 });
    });

    context('Short screen', { viewportWidth: 1280, viewportHeight: 540 }, () => {
        /**
         * Test Description: A short screen scrolls as usual.
         */
        it('Does not step on a short screen', TEST_TAG_REGRESSION, () => {
            landingPage.configureWheel({
                from: { to: 'feature', index: 1, offset: 200 },
                turns: [{ isPrevented: false }],
            });
            landingPage.checkLayout({ feature: { index: 1, offset: 200 } });
        });
    });

    context('Narrow window', { viewportWidth: 360, viewportHeight: 580 }, () => {
        /**
         * Test Description: A tall feature scrolls as usual.
         */
        it('Does not step past a feature taller than the window', TEST_TAG_REGRESSION, () => {
            landingPage.configureWheel({
                from: { to: 'feature', index: 0, offset: 200 },
                turns: [{ isPrevented: false }],
            });
            landingPage.checkLayout({ feature: { index: 0, offset: 200 } });
        });
    });
});
