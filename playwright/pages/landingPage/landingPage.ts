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
        await expect(this.selectors.playButton).toBeVisible();
    }

    /**
     * Sets everything moving again.
     */
    async resumeMotion() {
        await this.selectors.playButton.click();
        await expect(this.selectors.pauseButton).toBeVisible();
    }

    /**
     * Gives the slider more time than it needs to move on.
     */
    async waitForASliderTurn() {
        // Nothing on the page says a slider has stayed still, so only time can show it.
        await this.page.waitForTimeout(5500);
    }

    /**
     * Presses Tab and verifies that the skip link gets the focus and can be seen.
     */
    async verifyTabReachesSkipLink() {
        await this.page.keyboard.press('Tab');
        await expect(this.selectors.skipLink).toBeFocused();
        // Focus alone says nothing about the eye: this fails while the link is clipped away or under the header
        await this.selectors.skipLink.click({ trial: true });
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
        await expect(this.selectors.pinnedHint).toBeHidden();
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
     * Stops with the lower edge of the first counter's card just under the top of the window, and verifies that the card
     * is shown or hidden at most once.
     * @param below - Pixels between the top of the window and the lower edge of the card.
     */
    async verifySteadyAtTopEdge(below: number) {
        const card = this.selectors.firstUpgrade;
        await card.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(card).toHaveClass(/\bshown\b/);
        await expect.poll(() => card.evaluate((element) => element.getAnimations().length)).toBe(0);

        const changes = await card.evaluate(async (element, gap) => {
            let count = 0;
            new MutationObserver((records) => (count += records.length)).observe(element, { attributeFilter: ['class'] });
            window.scrollBy({ top: element.getBoundingClientRect().bottom - gap, behavior: 'instant' });
            // A loop goes on while the page stands still, so only time can show it.
            await new Promise((resolve) => setTimeout(resolve, 2000));
            return count;
        }, below);
        expect(changes, 'times the card was shown or hidden').toBeLessThanOrEqual(1);
    }

    /**
     * Scrolls so that a section starts near the top of the window, as a visitor with a finger or the scrollbar does.
     * @param id - Id of the section.
     */
    async dragToSection(id: string) {
        // A link scrolls smoothly, and the visitor waits for that.
        let last = -1;
        const isStill = async () => {
            const before = last;
            last = await this.page.evaluate(() => window.scrollY);
            return last === before;
        };
        await expect.poll(isStill, { intervals: [300] }).toBe(true);
        await this.page.locator(`#${id}`).evaluate((section) => {
            window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - 100, behavior: 'instant' });
        });
    }

    /**
     * Scrolls to the counters and verifies that each counts up or down to its figure.
     * @param figures - Expected final figures, in order.
     */
    async verifyCountUp(figures: string[]) {
        // The page already holds the final figures, so record what each counter shows on the way.
        await this.selectors.counters.evaluateAll((counters) => {
            counters.forEach((counter) => {
                const record = () => counter.setAttribute('data-seen', `${counter.getAttribute('data-seen') ?? ''}${counter.textContent};`);
                new MutationObserver(record).observe(counter, { childList: true });
            });
        });
        await this.selectors.counters.first().evaluate((counter) => counter.scrollIntoView({ block: 'center', behavior: 'instant' }));

        const seen = () =>
            this.selectors.counters.evaluateAll((counters) => counters.map((counter) => (counter.getAttribute('data-seen') ?? '').split(';').slice(0, -1)));
        await expect.poll(async () => (await seen()).map((values) => values.at(-1))).toEqual(figures);
        (await seen()).forEach((values, index) => expect(values[0]).not.toBe(figures[index]));
    }

    /**
     * Verifies that the counters show their final figures immediately when motion is paused.
     * @param figures - Expected final figures, in order.
     */
    async verifyCountersImmediate(figures: string[]) {
        await this.selectors.counters.evaluateAll((counters) => {
            counters.forEach((counter) => {
                counter.textContent = (counter as HTMLElement).dataset.from ?? '';
            });
            counters[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        });
        await expect(this.selectors.counters).toHaveText(figures);
    }

    /**
     * Moves the pointer over the first screen at a horizontal fraction of the viewport width.
     * @param fraction - Horizontal position from 0 (left) to 1 (right).
     */
    async movePointerAt(fraction: number) {
        const width = this.page.viewportSize()?.width ?? 1280;
        await this.page.mouse.move(Math.round(width * fraction), 300);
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
     * Sends a touch move over the first screen at a horizontal fraction of the viewport width.
     * @param fraction - Horizontal position from 0 (left) to 1 (right).
     */
    async touchHeroAt(fraction: number) {
        const width = this.page.viewportSize()?.width ?? 1280;
        await this.selectors.hero.dispatchEvent('pointermove', { clientX: Math.round(width * fraction), clientY: 300, pointerType: 'touch' });
    }

    /**
     * Takes the pointer off the first screen.
     */
    async leaveHero() {
        await this.selectors.hero.dispatchEvent('pointerleave');
    }

    /**
     * Verifies that the phones stand straight.
     */
    async verifyNoLean() {
        await expect.poll(() => this.selectors.phonePair.evaluate((pair: HTMLElement) => pair.style.getPropertyValue('--tilt-y'))).toBe('');
    }

    /**
     * Scrolls to the very end of the page.
     */
    async scrollToBottom() {
        await this.page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    }

    /**
     * Verifies how much of the progress bar is filled.
     * @param share - From 0, empty, to 1, full.
     */
    async verifyProgress(share: number) {
        await expect.poll(() => readStyleNumber(this.selectors.progressBar, '--progress')).toBeCloseTo(share, 2);
    }

    /**
     * Sets the width of the window.
     * @param width - Pixels.
     */
    async setWidth(width: number) {
        await this.page.setViewportSize({ width, height: 800 });
    }

    /**
     * Sets the width and height of the window.
     * @param width - Pixels.
     * @param height - Pixels.
     */
    async setViewport(width: number, height: number) {
        await this.page.setViewportSize({ width, height });
    }

    /**
     * Reads the total scrollable height of the document.
     * @returns Document height in pixels.
     */
    readScrollHeight() {
        return this.page.evaluate(() => document.documentElement.scrollHeight);
    }

    /**
     * Verifies how many sections are currently pinned.
     * @param count - Expected number of pinned sections.
     */
    async verifyPinnedCount(count: number) {
        await expect(this.selectors.pinned).toHaveCount(count);
    }

    /**
     * Verifies that the document height did not jump sharply after a height-only resize.
     * @param expected - Previous scrollHeight in pixels.
     * @param tolerance - Maximum allowed pixel change.
     */
    async verifyScrollHeightNear(expected: number, tolerance = 500) {
        const diff = () => this.page.evaluate((previous) => Math.abs(document.documentElement.scrollHeight - previous), expected);
        await expect.poll(diff).toBeLessThan(tolerance);
    }

    /**
     * Verifies that the specs heading is visible on screen.
     */
    async verifyHeadingInViewport() {
        await expect(this.selectors.fadingHeading).toBeInViewport();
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
    /**
     * Scrolls so that a feature starts this far below the top of the window.
     * @param index - Which feature, from 0.
     * @param below - Pixels between the top of the window and the feature.
     */
    async scrollToFeature(index: number, below = 0) {
        await this.selectors.features.nth(index).evaluate((feature, gap) => {
            window.scrollTo({ top: feature.getBoundingClientRect().top + window.scrollY - gap, behavior: 'instant' });
        }, below);
    }

    /**
     * Turns the mouse wheel.
     * @param delta - Pixels, downwards when positive.
     */
    async turnWheel(delta: number) {
        await this.page.mouse.move(600, 400);
        await this.page.mouse.wheel(0, delta);
    }

    /**
     * Waits until the page is ready for the next turn of the wheel.
     */
    async restWheel() {
        // The page holds back further turns for a moment and shows no sign of when it stops.
        await this.page.waitForTimeout(900);
    }

    /**
     * Verifies where a feature sits in the window.
     * @param index - Which feature, from 0.
     * @param below - Pixels between the top of the window and the feature.
     */
    async verifyFeatureAt(index: number, below = 0) {
        const top = () => this.selectors.features.nth(index).evaluate((feature) => feature.getBoundingClientRect().top);
        await expect.poll(async () => Math.abs((await top()) - below)).toBeLessThanOrEqual(2);
    }
    /**
     * Makes saving fail from the next page load, as it does when the visitor blocks site data.
     */
    async blockStorage() {
        await this.page.addInitScript(() => {
            Storage.prototype.setItem = () => {
                throw new Error('Storage is blocked');
            };
        });
    }

    /**
     * Waits until hero entrance animations and initial reveal transitions have finished, with no fixed wait.
     */
    async waitForSettled() {
        await expect
            .poll(() =>
                this.page.evaluate(() => {
                    const reveals = [...document.querySelectorAll('.reveal')];
                    const heroItems = [...document.querySelectorAll('#home .hero-text > *')];
                    return (
                        reveals.every((element) => ['0', '1'].includes(getComputedStyle(element).opacity)) &&
                        heroItems.every((element) => getComputedStyle(element).opacity === '1')
                    );
                }),
            )
            .toBe(true);
    }

    /**
     * Blocks Bootstrap's script from loading before the next page load.
     */
    async blockBootstrap() {
        await this.page.route('**/bootstrap.bundle.min.js', (route) => route.abort());
    }
}
