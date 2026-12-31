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
     * Test Description: Waits and verifies that the reviews move on by themselves.
     */
    it('Moves the reviews on by itself', TEST_TAG_SMOKE, () => {
        landingPage.checkSlider({ count: reviews.length, movement: 'moves' });
    });

    /**
     * Test Description: Moves the slider with its arrows and indicators.
     */
    it('Follows the slider controls', TEST_TAG_REGRESSION, () => {
        // --- Step 1: Ask for less motion, so only the controls move the slider ---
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
     * Test Description: Goes back from the first review to the last and on to the first again.
     */
    it('Goes round at both ends', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce' });
        landingPage.configureSlide({ direction: 'previous' });
        landingPage.checkSlider({ ...reviews.at(-1), review: reviews.length });
        landingPage.configureSlide({ direction: 'next' });
        landingPage.checkSlider({ ...reviews[0], review: 1 });
    });

    /**
     * Test Description: Picks every review from its indicator and verifies its author and stars.
     */
    it('Shows each review from its indicator', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce' });
        [...reviews.keys()].reverse().forEach((index) => {
            landingPage.configureSlide({ review: index + 1 });
            landingPage.checkSlider({ ...reviews[index], review: index + 1 });
        });
    });

    /**
     * Test Description: Pauses motion and verifies that the slider does not move.
     */
    it('Stops the slider when paused', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true, via: 'Enter' });
        landingPage.checkSlider({ movement: 'still' });
    });

    /**
     * Test Description: Uses an indicator while paused and verifies that the slider turns and then stays.
     */
    it('Follows an indicator while paused and stays there', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true, via: 'Space' });
        landingPage.configureSlide({ review: 4 });
        landingPage.checkSlider({ author: 'Sample user D', review: 4, movement: 'still' });
        landingPage.checkMotion({ isPaused: true });
    });

    /**
     * Test Description: Pauses, plays again and verifies that the reviews move on.
     */
    it('Moves on again after Play', TEST_TAG_REGRESSION, () => {
        landingPage.configureMotion({ isPaused: true });
        landingPage.configureMotion({ isPaused: false });
        landingPage.checkSlider({ movement: 'moves' });
    });
});
