import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: review slider', () => {
    /**
     * Opens the page before each test.
     */
    beforeEach('Open the page', () => {
        landingPage.open();
    });

    /**
     * Test Description: Waits and verifies that the reviews move on by themselves.
     */
    it('Moves the reviews on by itself', TEST_TAG_SMOKE, () => {
        landingPage.verifyMovesOn();
    });

    /**
     * Test Description: Moves the slider with its arrows and indicators.
     */
    it('Follows the slider controls', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Ask for less motion, so only the controls move the slider ---
        landingPage.openWithReducedMotion();

        // --- Step 2: Arrows ---
        landingPage.nextSlide();
        landingPage.verifySlide('Sample user B');
        landingPage.previousSlide();
        landingPage.verifySlide('Sample user A');

        // --- Step 3: Indicator ---
        landingPage.showSlide('Review 3');
        landingPage.verifySlide('Sample user C');
    });

    /**
     * Test Description: Pauses motion and verifies that the slider does not move.
     */
    it('Stops the slider when paused', TEST_TAG_REGRESSION, () => {
        landingPage.pauseMotion();
        landingPage.verifyStaysStill();
    });

    /**
     * Test Description: Pauses, plays again and verifies that the reviews move on.
     */
    it('Moves on again after Play', TEST_TAG_REGRESSION, () => {
        landingPage.pauseMotion();
        landingPage.resumeMotion();
        landingPage.verifyMovesOn();
    });
});
