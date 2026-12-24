import { expect, type Page } from '@playwright/test';
import { readStyleNumber } from '@utils/playwrightUtils';
import selectors from './selectors';

/** Sections that stay on screen while the page scrolls. */
export type PinnedSection = 'spin' | 'inside';

/**
 * The landing page and everything that moves on it.
 */
export class LandingPage {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * @param page - The page under test.
     */
    constructor(private readonly page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Opens the page.
     */
    async open() {
        await this.page.goto('/');
        await expect(this.selectors.heading).toHaveText('Quillume Loop');
    }

    /**
     * Opens the page for a visitor who asked for less motion.
     */
    async openWithReducedMotion() {
        await this.page.emulateMedia({ reducedMotion: 'reduce' });
        await this.open();
    }

    /**
     * Stops everything that moves.
     */
    async pauseMotion() {
        await this.selectors.pauseButton.click();
        await expect(this.selectors.playButton).toHaveAttribute('aria-pressed', 'true');
    }

    /**
     * Gives the sliders more time than either needs to move on.
     */
    async waitForASliderTurn() {
        // Nothing on the page says a slider has stayed still, so only time can show it.
        await this.page.waitForTimeout(5500);
    }

    /**
     * Presses Tab and verifies that the skip link gets the focus.
     */
    async verifyTabReachesSkipLink() {
        await this.page.keyboard.press('Tab');
        await expect(this.selectors.skipLink).toBeFocused();
    }

    /**
     * Scrolls part of the way through a pinned section, without smooth scrolling.
     * @param name - Which section.
     * @param progress - From 0, its start, to 1, its end.
     */
    async scrollThrough(name: PinnedSection, progress: number) {
        await this.selectors[name].section.evaluate((section: HTMLElement, fraction) => {
            const start = section.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({ top: start + (section.offsetHeight - window.innerHeight) * fraction, behavior: 'instant' });
        }, progress);
    }

    /**
     * Verifies the caption of a pinned section.
     * @param name - Which section.
     * @param caption - Expected caption.
     */
    async verifyCaption(name: PinnedSection, caption: string) {
        await expect(this.selectors[name].caption).toHaveText(caption);
    }

    /**
     * Verifies how far the phone has turned.
     * @param degrees - Expected angle.
     */
    async verifyTurn(degrees: number) {
        await expect.poll(() => readStyleNumber(this.selectors.spin.phone, '--turn')).toBeCloseTo(degrees, 0);
    }

    /**
     * Verifies how far apart the layers are.
     * @param spread - From 0, closed, to 1, fully open.
     */
    async verifySpread(spread: number) {
        await expect.poll(() => readStyleNumber(this.selectors.inside.stack, '--spread')).toBeCloseTo(spread, 1);
    }

    /**
     * Verifies that no section is pinned.
     */
    async verifyNothingPinned() {
        await expect(this.selectors.pinned).toHaveCount(0);
    }

    /**
     * Verifies that the page shows its plain sections, with nothing waiting to fade in.
     */
    async verifyNoEffects() {
        await this.verifyNothingPinned();
        await expect(this.selectors.reveal).toHaveCount(0);
    }

    /**
     * Scrolls to the fading heading.
     */
    async scrollToHeading() {
        await this.selectors.fadingHeading.evaluate((heading) => heading.scrollIntoView({ block: 'center', behavior: 'instant' }));
    }

    /**
     * Scrolls back to the top.
     */
    async scrollToTop() {
        await this.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }

    /**
     * Verifies whether the fading heading is shown.
     * @param isShown - Whether it must be.
     */
    async verifyHeadingShown(isShown: boolean) {
        await expect(this.selectors.fadingHeading).toHaveClass(isShown ? /\bshown\b/ : /^(?!.*\bshown\b)/);
    }

    /**
     * Scrolls to the counters and verifies the figures they stop on.
     * @param figures - Expected figures, in order.
     */
    async verifyCounters(figures: string[]) {
        await this.selectors.counters.first().evaluate((counter) => counter.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(this.selectors.counters).toHaveText(figures);
    }

    /**
     * Moves the pointer over the first screen.
     * @param x - Pixels from the left edge.
     */
    async movePointer(x: number) {
        await this.page.mouse.move(x, 300);
    }

    /**
     * Verifies which way the phones lean.
     * @param side - Side they must face.
     */
    async verifyLean(side: 'left' | 'right') {
        const tilt = () => readStyleNumber(this.selectors.phonePair, '--tilt-y').then(Math.sign);
        await expect.poll(tilt).toBe(side === 'right' ? 1 : -1);
    }

    /**
     * Sets the width of the window.
     * @param width - Pixels.
     */
    async setWidth(width: number) {
        await this.page.setViewportSize({ width, height: 800 });
    }

    /**
     * Verifies that the page cannot be scrolled sideways.
     */
    async verifyNoSidewaysScroll() {
        const overflow = () => this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        await expect.poll(overflow).toBeLessThanOrEqual(0);
    }

    /**
     * Opens the page and verifies that nothing fails while it loads.
     */
    async verifyLoadsCleanly() {
        const problems: string[] = [];
        this.page.on('pageerror', (error) => problems.push(error.message));
        this.page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
        this.page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
        this.page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()}: ${response.url()}`));

        await this.page.goto('/', { waitUntil: 'load' });
        await expect(this.selectors.heading).toBeVisible();
        expect(problems).toEqual([]);
    }
}
