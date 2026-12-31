import { expect, type Page } from '@playwright/test';
import { requireOneOf } from '@utils/actions';
import selectors from './selectors';

const DIRECTIONS = ['next', 'previous'] as const;
const MOVEMENTS = ['moves', 'still'] as const;

/**
 * What the slider should show.
 */
export type SliderExpected = {
    author?: string;
    rating?: string;
    review?: number;
    count?: number;
    movement?: (typeof MOVEMENTS)[number];
};

/**
 * The auto-playing slider of sample reviews.
 */
export class Slider {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * Keeps the page and finds the parts of the slider.
     * @param page - The page under test.
     */
    constructor(private readonly page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Moves the slider with an arrow or a dot.
     * @param config - Arrow or dot.
     * @param config.direction - The arrow to click.
     * @param config.review - The dot to click, from 1.
     * @throws {Error} On two controls or an unknown direction.
     * @example
     * await slider.configureSlide({ review: 3 });
     */
    async configureSlide({ direction, review }: { direction?: (typeof DIRECTIONS)[number]; review?: number } = {}) {
        requireOneOf('direction', direction, DIRECTIONS);
        if (direction !== undefined && review !== undefined) throw new Error('Give a direction or a review, not both.');
        if (direction !== undefined) await this.selectors[direction].click();
        if (review !== undefined) await this.selectors.indicator(review).click();
    }

    /**
     * Checks the slider's content and movement.
     * @param expected - Expected state.
     * @param expected.author - Author text shown.
     * @param expected.rating - Stars in words.
     * @param expected.review - Marked dot, from 1.
     * @param expected.count - Number of reviews.
     * @param expected.movement - Whether it moves unaided.
     * @throws {Error} When the movement is unknown.
     */
    async checkSlider({ author, rating, review, count, movement }: SliderExpected = {}) {
        requireOneOf('movement', movement, MOVEMENTS);
        // Long enough for the slider to move on by itself.
        if (author !== undefined) await expect(this.selectors.current).toContainText(author, { timeout: 10_000 });
        if (rating !== undefined) await expect(this.selectors.rating).toHaveText(rating);
        if (review !== undefined) {
            await expect(this.selectors.currentIndicator).toHaveCount(1);
            await expect(this.selectors.currentIndicator).toHaveAttribute('aria-label', `Review ${review}`);
        }
        if (count !== undefined) {
            await expect(this.selectors.slides).toHaveCount(count);
            await expect(this.selectors.indicators).toHaveCount(count);
        }
        switch (movement) {
            case 'moves':
                await this.#checkMovesOn();
                break;
            case 'still':
                await this.#checkStaysStill();
                break;
        }
    }

    /**
     * Checks the slide changes by itself.
     */
    async #checkMovesOn() {
        const shown = await this.selectors.current.innerText();
        await expect(this.selectors.current).not.toHaveText(shown, { timeout: 10_000 });
    }

    /**
     * Checks the slide stays.
     */
    async #checkStaysStill() {
        // Only time shows that nothing moved.
        await this.page.waitForTimeout(1000);
        const before = await this.selectors.current.innerText();
        await this.page.waitForTimeout(4500);
        await expect(this.selectors.current).toHaveText(before);
    }
}
