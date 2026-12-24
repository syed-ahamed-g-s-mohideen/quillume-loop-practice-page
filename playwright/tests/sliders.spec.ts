import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Motion: review slider', () => {
    /**
     * Test Description: Waits and verifies that the reviews move on by themselves.
     */
    test('Moves the reviews on by itself', TEST_TAG_SMOKE, async ({ landingPage, slider }) => {
        await landingPage.open();
        await slider.verifyMovesOn();
    });

    /**
     * Test Description: Moves the slider with its arrows and indicators.
     */
    test('Follows the slider controls', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        // --- Step 1: Ask for less motion, so only the controls move the slider ---
        await landingPage.openWithReducedMotion();

        // --- Step 2: Arrows ---
        await slider.nextSlide();
        await slider.verifySlide('Sample user B');
        await slider.previousSlide();
        await slider.verifySlide('Sample user A');

        // --- Step 3: Indicator ---
        await slider.showSlide('Review 3');
        await slider.verifySlide('Sample user C');
    });

    /**
     * Test Description: Pauses motion and verifies that the slider does not move.
     */
    test('Stops the slider when paused', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open();
        await landingPage.pauseMotion();
        await slider.verifyStaysStill();
    });

    /**
     * Test Description: Pauses, plays again and verifies that the reviews move on.
     */
    test('Moves on again after Play', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open();
        await landingPage.pauseMotion();
        await landingPage.resumeMotion();
        await slider.verifyMovesOn();
    });
});
