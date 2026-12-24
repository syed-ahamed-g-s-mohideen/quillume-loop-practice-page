import { expect, type Page } from '@playwright/test';
import selectors from './selectors';

/**
 * The auto-playing slider of sample reviews.
 */
export class Slider {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * @param page - The page under test.
     */
    constructor(private readonly page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Moves the slider forwards.
     */
    async nextSlide() {
        await this.selectors.root.locator('.carousel-control-next').click();
    }

    /**
     * Moves the slider back.
     */
    async previousSlide() {
        await this.selectors.root.locator('.carousel-control-prev').click();
    }

    /**
     * Jumps to a slide with its indicator.
     * @param label - Label of the indicator, such as "Review 3".
     */
    async showSlide(label: string) {
        await this.selectors.root.getByRole('button', { name: label }).click();
    }

    /**
     * Verifies what the slider shows. Waits long enough for it to move on by itself.
     * @param text - Text the current slide must hold.
     */
    async verifySlide(text: string) {
        await expect(this.selectors.current).toContainText(text, { timeout: 10_000 });
    }

    /**
     * Verifies that the slider leaves the slide it is on without being touched.
     */
    async verifyMovesOn() {
        const shown = await this.selectors.current.innerText();
        await expect(this.selectors.current).not.toHaveText(shown, { timeout: 10_000 });
    }

    /**
     * Verifies that the slider does not move for longer than it needs to.
     */
    async verifyStaysStill() {
        // Only time can show that nothing moved. A slide already on its way gets a second to arrive.
        await this.page.waitForTimeout(1000);
        const before = await this.selectors.current.innerText();
        await this.page.waitForTimeout(4500);
        await expect(this.selectors.current).toHaveText(before);
    }
}
