import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Motion: sliders', () => {
    /**
     * Test Description: Waits and verifies that the feature slider moves on by itself.
     */
    test('Moves the features on by itself', TEST_TAG_SMOKE, async ({ landingPage, slider }) => {
        await landingPage.open();
        await slider.verifyMovesOn('features');
    });

    /**
     * Test Description: Moves the sliders with their arrows and indicators.
     */
    test('Follows the slider controls', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        // --- Step 1: Ask for less motion, so only the controls move the sliders ---
        await landingPage.openWithReducedMotion();

        // --- Step 2: Arrows ---
        await slider.nextSlide('reviews');
        await slider.verifySlide('reviews', 'Sample user B');
        await slider.previousSlide('reviews');
        await slider.verifySlide('reviews', 'Sample user A');

        // --- Step 3: Indicator ---
        await slider.showSlide('features', 'Battery');
        await slider.verifySlide('features', 'Power for the long day');
    });

    /**
     * Test Description: Pauses motion and verifies that neither slider moves.
     */
    test('Stops the sliders when paused', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open();
        await landingPage.pauseMotion();
        await slider.verifyBothStayStill();
    });

    /**
     * Test Description: Pauses, plays again and verifies that the features move on.
     */
    test('Moves on again after Play', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open();
        await landingPage.pauseMotion();
        await landingPage.resumeMotion();
        await slider.verifyMovesOn('features');
    });
});
