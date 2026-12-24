import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: sliders', () => {
    /**
     * Opens the page before each test.
     */
    beforeEach('Open the page', () => {
        landingPage.open();
    });

    /**
     * Test Description: Waits and verifies that the feature slider moves on by itself.
     */
    it('Moves the features on by itself', TEST_TAG_SMOKE, () => {
        landingPage.verifyMovesOn('features');
    });

    /**
     * Test Description: Moves the sliders with their arrows and indicators.
     */
    it('Follows the slider controls', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Ask for less motion, so only the controls move the sliders ---
        landingPage.openWithReducedMotion();

        // --- Step 2: Arrows ---
        landingPage.nextSlide('reviews');
        landingPage.verifySlide('reviews', 'Sample user B');
        landingPage.previousSlide('reviews');
        landingPage.verifySlide('reviews', 'Sample user A');

        // --- Step 3: Indicator ---
        landingPage.showSlide('features', 'Battery');
        landingPage.verifySlide('features', 'Power for the long day');
    });

    /**
     * Test Description: Pauses motion and verifies that neither slider moves.
     */
    it('Stops the sliders when paused', TEST_TAG_REGRESSION, () => {
        landingPage.pauseMotion();
        landingPage.verifyBothStayStill();
    });

    /**
     * Test Description: Pauses, plays again and verifies that the features move on.
     */
    it('Moves on again after Play', TEST_TAG_REGRESSION, () => {
        landingPage.pauseMotion();
        landingPage.resumeMotion();
        landingPage.verifyMovesOn('features');
    });
});
