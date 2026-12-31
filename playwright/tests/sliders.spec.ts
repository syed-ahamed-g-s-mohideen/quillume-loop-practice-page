import { test } from '@fixtures/uiTest';
import reviews from '@testData/reviews.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Motion: review slider', () => {
    /**
     * Opens the page before each test.
     */
    test.beforeEach(async ({ landingPage }) => {
        await landingPage.open();
    });

    /**
     * Test Description: Reviews move by themselves.
     */
    test('Moves the reviews on by itself', TEST_TAG_SMOKE, async ({ slider }) => {
        await slider.checkSlider({ count: reviews.length, movement: 'moves' });
    });

    /**
     * Test Description: Arrows and dots move the slider.
     */
    test('Follows the slider controls', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        // --- Step 1: Only the controls move it ---
        await landingPage.open({ motion: 'reduce' });

        // --- Step 2: Arrows ---
        await slider.configureSlide({ direction: 'next' });
        await slider.checkSlider({ author: 'Sample user B', review: 2 });
        await slider.configureSlide({ direction: 'previous' });
        await slider.checkSlider({ author: 'Sample user A', review: 1 });

        // --- Step 3: Indicator ---
        await slider.configureSlide({ review: 3 });
        await slider.checkSlider({ author: 'Sample user C', review: 3 });
    });

    /**
     * Test Description: The arrows wrap around.
     */
    test('Goes round at both ends', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open({ motion: 'reduce' });
        await slider.configureSlide({ direction: 'previous' });
        await slider.checkSlider({ ...reviews[reviews.length - 1], review: reviews.length });
        await slider.configureSlide({ direction: 'next' });
        await slider.checkSlider({ ...reviews[0], review: 1 });
    });

    /**
     * Test Description: Each dot shows its review.
     */
    test('Shows each review from its indicator', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open({ motion: 'reduce' });
        for (const [index, review] of [...reviews.entries()].reverse()) {
            await slider.configureSlide({ review: index + 1 });
            await slider.checkSlider({ ...review, review: index + 1 });
        }
    });

    /**
     * Test Description: Pausing stops the slider.
     */
    test('Stops the slider when paused', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.configureMotion({ isPaused: true, via: 'Enter' });
        await slider.checkSlider({ movement: 'still' });
    });

    /**
     * Test Description: A paused slider still obeys its dots.
     */
    test('Follows an indicator while paused and stays there', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.configureMotion({ isPaused: true, via: 'Space' });
        await slider.configureSlide({ review: 4 });
        await slider.checkSlider({ author: 'Sample user D', review: 4, movement: 'still' });
        await landingPage.checkMotion({ isPaused: true });
    });

    /**
     * Test Description: Playing again restarts the reviews.
     */
    test('Moves on again after Play', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.configureMotion({ isPaused: true });
        await landingPage.configureMotion({ isPaused: false });
        await slider.checkSlider({ movement: 'moves' });
    });
});
