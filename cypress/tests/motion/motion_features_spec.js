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
     * Test Description: Turns the wheel and verifies that each turn moves one feature.
     */
    it('Moves one feature for each turn of the wheel', TEST_TAG_SMOKE, () => {
        // --- Step 1: The first turn brings the first feature to the top ---
        landingPage.scrollToFeature(0, 400);
        landingPage.turnWheel();
        landingPage.verifyFeatureAt(0);

        // --- Step 2: Down one at a time ---
        landingPage.restWheel();
        landingPage.turnWheel();
        landingPage.verifyFeatureAt(1);
        landingPage.restWheel();
        landingPage.turnWheel();
        landingPage.verifyFeatureAt(2);

        // --- Step 3: And back up ---
        landingPage.restWheel();
        landingPage.turnWheel({ deltaY: -100 });
        landingPage.verifyFeatureAt(1);
    });

    /**
     * Test Description: Sends spaced turns within 200ms, as a trackpad burst does, and verifies that they advance only one feature.
     */
    it('Counts a burst of turns once', TEST_TAG_REGRESSION, () => {
        landingPage.scrollToFeature(0);
        landingPage.turnWheel({ at: 1000 }, true);
        landingPage.verifyFeatureAt(1);

        // The page has arrived, so a turn that counted would move it on
        landingPage.turnWheel({ at: 1100 }, true);
        landingPage.turnWheel({ at: 1190 }, true);
        landingPage.restWheel();
        landingPage.verifyFeatureAt(1);
    });

    /**
     * Test Description: Sends steady turns past the 1000ms cap and verifies scrolling advances to and past the last feature.
     */
    it('Lets steady scrolling advance past the features', TEST_TAG_REGRESSION, () => {
        landingPage.scrollToFeature(0);
        [1000, 1150, 1300, 1450, 1600, 1750, 1900].forEach((at) => landingPage.turnWheel({ at }, true));
        landingPage.verifyFeatureAt(1);
        landingPage.turnWheel({ at: 2050 }, true);
        landingPage.verifyFeatureAt(2);
        landingPage.turnWheel({ at: 3100 }, false);
    });

    /**
     * Test Description: Verifies that pausing motion stops wheel hijacking over the features.
     */
    it('Leaves the wheel alone while motion is paused', TEST_TAG_REGRESSION, () => {
        landingPage.pauseMotion();
        landingPage.scrollToFeature(0, 200);
        landingPage.turnWheel({}, false);
        landingPage.verifyFeatureAt(0, 200);
    });

    /**
     * Test Description: Verifies that the wheel is left alone past the features, while zooming and for sideways turns.
     */
    it('Leaves other turns of the wheel alone', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Zooming and sideways turns ---
        landingPage.scrollToFeature(0);
        landingPage.turnWheel({ ctrlKey: true }, false);
        landingPage.turnWheel({ deltaY: 0 }, false);
        landingPage.verifyFeatureAt(0);

        // --- Step 2: Upwards from the first feature ---
        landingPage.turnWheel({ deltaY: -100 }, false);
        landingPage.verifyFeatureAt(0);

        // --- Step 3: Downwards from the last one ---
        landingPage.scrollToFeature(2);
        landingPage.turnWheel({}, false);
        landingPage.verifyFeatureAt(2);

        // --- Step 4: Far from the features ---
        landingPage.scrollToTop();
        landingPage.turnWheel({}, false);
        landingPage.verifyAtTop();
    });

    context('Short screen', { viewportWidth: 1280, viewportHeight: 540 }, () => {
    /**
     * Test Description: Verifies that a screen shorter than 560px scrolls feature 1 as usual because room is false.
     */
        it('Does not step on a short screen', TEST_TAG_REGRESSION, () => {
            landingPage.scrollToFeature(1, 200);
            landingPage.turnWheel({}, false);
            landingPage.verifyFeatureAt(1, 200);
        });
    });

    context('Narrow window', { viewportWidth: 360, viewportHeight: 580 }, () => {
    /**
     * Test Description: Verifies that a feature too tall for the window is scrolled as usual, so none of it is skipped.
     */
        it('Does not step past a feature taller than the window', TEST_TAG_REGRESSION, () => {
            landingPage.scrollToFeature(0, 200);
            landingPage.turnWheel({}, false);
            landingPage.verifyFeatureAt(0, 200);
        });
    });
});
