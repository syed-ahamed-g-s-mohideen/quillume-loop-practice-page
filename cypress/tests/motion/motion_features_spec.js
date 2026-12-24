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
     * Test Description: Sends turns in a burst, as a trackpad does, and verifies that they count once.
     */
    it('Counts a burst of turns once', TEST_TAG_REGRESSION, () => {
        landingPage.scrollToFeature(0);
        landingPage.turnWheel();
        landingPage.turnWheel();
        landingPage.turnWheel();
        landingPage.verifyFeatureAt(1);
    });

    /**
     * Test Description: Verifies that the wheel is left alone past the features, while zooming and for sideways turns.
     */
    it('Leaves other turns of the wheel alone', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Zooming and sideways turns ---
        landingPage.scrollToFeature(0);
        landingPage.turnWheel({ ctrlKey: true });
        landingPage.turnWheel({ deltaY: 0 });
        landingPage.verifyFeatureAt(0);

        // --- Step 2: Upwards from the first feature ---
        landingPage.turnWheel({ deltaY: -100 });
        landingPage.verifyFeatureAt(0);

        // --- Step 3: Downwards from the last one ---
        landingPage.scrollToFeature(2);
        landingPage.turnWheel();
        landingPage.verifyFeatureAt(2);

        // --- Step 4: Far from the features ---
        landingPage.scrollToTop();
        landingPage.turnWheel();
        landingPage.verifyAtTop();
    });

    context('Screen held sideways', { viewportWidth: 812, viewportHeight: 375 }, () => {
    /**
     * Test Description: Verifies that a short screen scrolls the features as usual.
     */
        it('Does not step on a short screen', TEST_TAG_REGRESSION, () => {
            landingPage.scrollToFeature(0, 200);
            landingPage.turnWheel();
            landingPage.verifyFeatureAt(0, 200);
        });
    });

    context('Narrow window', { viewportWidth: 360, viewportHeight: 580 }, () => {
    /**
     * Test Description: Verifies that a feature too tall for the window is scrolled as usual, so none of it is skipped.
     */
        it('Does not step past a feature taller than the window', TEST_TAG_REGRESSION, () => {
            landingPage.scrollToFeature(0, 200);
            landingPage.turnWheel();
            landingPage.verifyFeatureAt(0, 200);
        });
    });
});
