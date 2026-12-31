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
     * Test Description: Waits and verifies that the reviews move on by themselves.
     */
    test('Moves the reviews on by itself', TEST_TAG_SMOKE, async ({ slider }) => {
        await slider.checkSlider({ count: reviews.length, movement: 'moves' });
    });

    /**
     * Test Description: Moves the slider with its arrows and indicators.
     */
    test('Follows the slider controls', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        // --- Step 1: Ask for less motion, so only the controls move the slider ---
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
     * Test Description: Goes back from the first review to the last and on to the first again.
     */
    test('Goes round at both ends', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open({ motion: 'reduce' });
        await slider.configureSlide({ direction: 'previous' });
        await slider.checkSlider({ ...reviews[reviews.length - 1], review: reviews.length });
        await slider.configureSlide({ direction: 'next' });
        await slider.checkSlider({ ...reviews[0], review: 1 });
    });

    /**
     * Test Description: Picks every review from its indicator and verifies its author and stars.
     */
    test('Shows each review from its indicator', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open({ motion: 'reduce' });
        for (const [index, review] of [...reviews.entries()].reverse()) {
            await slider.configureSlide({ review: index + 1 });
            await slider.checkSlider({ ...review, review: index + 1 });
        }
    });

    /**
     * Test Description: Pauses motion and verifies that the slider does not move.
     */
    test('Stops the slider when paused', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.configureMotion({ isPaused: true, via: 'Enter' });
        await slider.checkSlider({ movement: 'still' });
    });

    /**
     * Test Description: Uses an indicator while paused and verifies that the slider turns and then stays.
     */
    test('Follows an indicator while paused and stays there', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.configureMotion({ isPaused: true, via: 'Space' });
        await slider.configureSlide({ review: 4 });
        await slider.checkSlider({ author: 'Sample user D', review: 4, movement: 'still' });
        await landingPage.checkMotion({ isPaused: true });
    });

    /**
     * Test Description: Pauses, plays again and verifies that the reviews move on.
     */
    test('Moves on again after Play', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.configureMotion({ isPaused: true });
        await landingPage.configureMotion({ isPaused: false });
        await slider.checkSlider({ movement: 'moves' });
    });
});
