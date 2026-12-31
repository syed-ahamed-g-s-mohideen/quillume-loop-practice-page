import landingPage from '@pages/landingPage/landingPage';
import reviews from '@testData/reviews.json';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: review slider', () => {
    /**
     * Opens the page before each test.
     */
    beforeEach('Open the page', () => {
        landingPage.open();
    });

    /**
     * Test Description: Reviews move by themselves.
     */
    it('Moves the reviews on by itself', TEST_TAG_SMOKE, () => {
        landingPage.checkSlider({ count: reviews.length, movement: 'moves' });
    });

    /**
     * Test Description: Arrows and dots move the slider.
     */
    it('Follows the slider controls', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Only the controls move it ---
        landingPage.open({ motion: 'reduce' });

        // --- Step 2: Arrows ---
        landingPage.configureSlide({ direction: 'next' });
        landingPage.checkSlider({ author: 'Sample user B', review: 2 });
        landingPage.configureSlide({ direction: 'previous' });
        landingPage.checkSlider({ author: 'Sample user A', review: 1 });

        // --- Step 3: Indicator ---
        landingPage.configureSlide({ review: 3 });
        landingPage.checkSlider({ author: 'Sample user C', review: 3 });
    });

    /**
     * Test Description: The arrows wrap around.
     */
    it('Goes round at both ends', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce' });
        landingPage.configureSlide({ direction: 'previous' });
        landingPage.checkSlider({ ...reviews.at(-1), review: reviews.length });
        landingPage.configureSlide({ direction: 'next' });
        landingPage.checkSlider({ ...reviews[0], review: 1 });
    });

    /**
     * Test Description: Each dot shows its review.
     */
    it('Shows each review from its indicator', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce' });
        [...reviews.keys()].reverse().forEach((index) => {
            landingPage.configureSlide({ review: index + 1 });
            landingPage.checkSlider({ ...reviews[index], review: index + 1 });
        });
    });

    /**
     * Test Description: Pausing stops the slider.
     */
    it('Stops the slider when paused', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true, via: 'Enter' });
        landingPage.checkSlider({ movement: 'still' });
    });

    /**
     * Test Description: A paused slider still obeys its dots.
     */
    it('Follows an indicator while paused and stays there', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true, via: 'Space' });
        landingPage.configureSlide({ review: 4 });
        landingPage.checkSlider({ author: 'Sample user D', review: 4, movement: 'still' });
        landingPage.checkMotion({ isPaused: true });
    });

    /**
     * Test Description: Playing again restarts the reviews.
     */
    it('Moves on again after Play', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true });
        landingPage.configureMotion({ isPaused: false });
        landingPage.checkSlider({ movement: 'moves' });
    });
});
