import { expect, type Page } from '@playwright/test';
import selectors from './selectors';

/** The sliders of the page. */
export type SliderName = 'features' | 'reviews';

/**
 * The auto-playing sliders: features and reviews.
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
     * Moves a slider forwards.
     * @param name - Which slider.
     */
    async nextSlide(name: SliderName) {
        await this.selectors[name].root.locator('.carousel-control-next').click();
    }

    /**
     * Moves a slider back.
     * @param name - Which slider.
     */
    async previousSlide(name: SliderName) {
        await this.selectors[name].root.locator('.carousel-control-prev').click();
    }

    /**
     * Jumps to a slide with its indicator.
     * @param name - Which slider.
     * @param label - Label of the indicator, such as "Battery".
     */
    async showSlide(name: SliderName, label: string) {
        await this.selectors[name].root.getByRole('button', { name: label }).click();
    }

    /**
     * Verifies what a slider shows. Waits long enough for it to move on by itself.
     * @param name - Which slider.
     * @param text - Text the current slide must hold.
     */
    async verifySlide(name: SliderName, text: string) {
        await expect(this.selectors[name].current).toContainText(text, { timeout: 10_000 });
    }

    /**
     * Verifies that a slider leaves the slide it is on without being touched.
     * @param name - Which slider.
     */
    async verifyMovesOn(name: SliderName) {
        const shown = await this.selectors[name].current.innerText();
        await expect(this.selectors[name].current).not.toHaveText(shown, { timeout: 10_000 });
    }

    /**
     * Verifies that neither slider moves for longer than either needs to.
     */
    async verifyBothStayStill() {
        const read = () => Promise.all([this.selectors.features.current.innerText(), this.selectors.reviews.current.innerText()]);
        // Only time can show that nothing moved. A slide already on its way gets a second to arrive.
        await this.page.waitForTimeout(1000);
        const before = await read();
        await this.page.waitForTimeout(5500);
        expect(await read()).toEqual(before);
    }
}
