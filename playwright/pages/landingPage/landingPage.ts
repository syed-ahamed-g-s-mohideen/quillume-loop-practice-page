import { expect, type Page } from '@playwright/test';
import { press, type PressWith, requireOneOf } from '@utils/actions';
import { blockStorage, collectProblems, readStyleNumber } from '@utils/playwrightUtils';
import { scrollBelow, scrollPage, scrollThrough, scrollToCentre } from '@utils/scroll';
import selectors from './selectors';

const MOTION_PREFERENCES = ['reduce', 'no-preference'] as const;
const SCROLL_TARGETS = ['top', 'bottom', 'page', 'heading', 'section', 'spin', 'inside', 'feature'] as const;
const POINTER_TYPES = ['mouse', 'touch'] as const;
const LEANS = ['left', 'right', 'none'] as const;

/**
 * A place `configureScroll` can go to.
 */
export type ScrollTarget = (typeof SCROLL_TARGETS)[number];

/**
 * How a visitor arrives at the page.
 */
export type OpenConfig = {
    motion?: (typeof MOTION_PREFERENCES)[number];
    viewport?: { width: number; height: number };
    isStorageBlocked?: boolean;
    isBootstrapBlocked?: boolean;
    isSettled?: boolean;
};

/**
 * A new window size.
 */
export type ViewportConfig = { width?: number; height?: number; isScrollHeightKept?: boolean };

/**
 * Where to scroll.
 */
export type ScrollConfig = {
    to?: ScrollTarget;
    progress?: number;
    id?: string;
    index?: number;
    offset?: number;
};

/**
 * One turn of the mouse wheel.
 */
export type WheelTurn = {
    deltaY?: number;
    ctrlKey?: boolean;
    at?: number;
    isByWheel?: boolean;
    isRested?: boolean;
    isPrevented?: boolean;
    index?: number;
    offset?: number;
};

/**
 * Turns of the wheel to make.
 */
export type WheelConfig = {
    from?: ScrollConfig;
    turns?: WheelTurn[];
    isRestedAfter?: boolean;
};

/**
 * What a pointer does over the first screen.
 */
export type PointerConfig = {
    x?: number;
    pointerType?: (typeof POINTER_TYPES)[number];
    isOverHero?: boolean;
};

/**
 * Which scroll effects should be in place.
 */
export type EffectsExpected = {
    pinnedCount?: number;
    revealCount?: number;
    isPinnedHintVisible?: boolean;
    isHeadingShown?: boolean;
    progress?: number;
};

/**
 * What the two pinned sections should show.
 */
export type PinnedExpected = {
    spin?: { turn?: number; caption?: string };
    inside?: { spread?: number; caption?: string };
};

/**
 * How the page should sit in the window.
 */
export type LayoutExpected = {
    hasSidewaysScroll?: boolean;
    isHeadingInViewport?: boolean;
    feature?: { index: number; offset?: number };
    scrollY?: number;
};

/**
 * The landing page and everything that moves on it.
 */
export class LandingPage {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * Keeps the page and finds its parts.
     * @param page - The page under test.
     */
    constructor(private readonly page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Loads the page and waits for the first screen.
     * @param config - How the visitor arrives.
     * @param config.motion - Motion preference.
     * @param config.viewport - Window size to load at.
     * @param config.isStorageBlocked - Saving to storage throws.
     * @param config.isBootstrapBlocked - Bootstrap's script fails to load.
     * @param config.isSettled - Wait for entrance animations.
     * @throws {Error} When `motion` is not a preference.
     * @example
     * await landingPage.open({ motion: 'reduce', isStorageBlocked: true });
     */
    async open(config: OpenConfig = {}) {
        const { motion = 'no-preference', viewport, isStorageBlocked, isBootstrapBlocked, isSettled } = config;
        requireOneOf('motion', motion, MOTION_PREFERENCES);
        await this.page.emulateMedia({ reducedMotion: motion });
        if (viewport) await this.page.setViewportSize(viewport);
        if (isBootstrapBlocked) await this.page.route('**/bootstrap.bundle.min.js', (route) => route.abort());
        if (isStorageBlocked) await blockStorage(this.page);
        await this.page.goto('/');
        await expect(this.selectors.heading).toHaveText('Quillume Loop');
        await this.checkMotion({ isPaused: false });
        if (isBootstrapBlocked) expect(await this.page.evaluate(() => 'bootstrap' in window)).toBe(false);
        if (isSettled) await this.#waitForSettled();
    }

    /**
     * Resizes the window of the open page.
     * @param config - New size.
     * @param config.width - Pixels.
     * @param config.height - Pixels.
     * @param config.isScrollHeightKept - Page height must not change.
     * @example
     * await landingPage.configureViewport({ height: 630, isScrollHeightKept: true });
     */
    async configureViewport({ width, height, isScrollHeightKept = false }: ViewportConfig = {}) {
        const size = this.page.viewportSize() ?? { width: 1280, height: 720 };
        /**
         * Reads how tall the document is.
         * @returns Pixels.
         */
        const tall = () => this.page.evaluate(() => document.documentElement.scrollHeight);
        const before = await tall();
        await this.page.setViewportSize({ width: width ?? size.width, height: height ?? size.height });
        if (!isScrollHeightKept) return;
        const message = 'scrollHeight change';
        await expect.poll(async () => Math.abs((await tall()) - before), { message }).toBeLessThan(500);
    }

    /**
     * Pauses or plays motion, if needed.
     * @param config - What the page should be doing.
     * @param config.isPaused - True to pause.
     * @param config.via - How the button is pressed.
     * @example
     * await landingPage.configureMotion({ isPaused: true, via: 'Space' });
     */
    async configureMotion({ isPaused, via = 'mouse' }: { isPaused?: boolean; via?: PressWith } = {}) {
        if (isPaused === undefined) return;
        const now = await this.selectors.root.evaluate((root) => root.classList.contains('paused'));
        if (now !== isPaused) await press(this.selectors.motionToggle, via);
        await this.checkMotion({ isPaused });
    }

    /**
     * Checks whether motion is paused.
     * @param expected - What should be true.
     * @param expected.isPaused - Whether everything stands still.
     */
    async checkMotion({ isPaused }: { isPaused?: boolean } = {}) {
        if (isPaused === undefined) return;
        await expect(this.selectors.root).toHaveClass(isPaused ? /\bpaused\b/ : /^(?!.*\bpaused\b)/);
        // The button may be hidden, so compare its words
        await expect(this.selectors.motionToggle).toHaveText(isPaused ? 'Play motion' : 'Pause motion');
    }

    /**
     * Jumps to a place on the page.
     * @param config - Target.
     * @param config.to - Kind of place.
     * @param config.progress - 0 to 1, for `page`, `spin` and `inside`.
     * @param config.id - For `section`: its id.
     * @param config.index - For `feature`: which one, from 0.
     * @param config.offset - Pixels above a section or feature.
     * @throws {Error} On an unknown or incomplete target.
     * @example
     * await landingPage.configureScroll({ to: 'spin', progress: 0.5 });
     */
    async configureScroll({ to, progress, id, index, offset = 0 }: ScrollConfig = {}) {
        requireOneOf('to', to, SCROLL_TARGETS);
        if (to === undefined) return;
        switch (to) {
            case 'page':
            case 'spin':
            case 'inside':
                if (progress !== undefined && progress >= 0 && progress <= 1) break;
                throw new Error(`Scrolling to "${to}" needs a progress from 0 to 1, not "${progress}".`);
            case 'section':
                if (id) break;
                throw new Error('Scrolling to a section needs its id.');
            case 'feature':
                if (index !== undefined) break;
                throw new Error('Scrolling to a feature needs its index.');
        }

        switch (to) {
            case 'top':
                await scrollPage(this.page, 0);
                break;
            case 'bottom':
                await scrollPage(this.page, 1);
                break;
            case 'page':
                await scrollPage(this.page, progress ?? 0);
                break;
            case 'heading':
                await scrollToCentre(this.selectors.fadingHeading);
                break;
            case 'spin':
            case 'inside':
                await scrollThrough(this.selectors[to].section, progress ?? 0);
                break;
            case 'section':
                await scrollBelow(this.selectors.section(id ?? ''), offset);
                break;
            case 'feature':
                await scrollBelow(this.selectors.features.nth(index ?? 0), offset);
                break;
        }
    }

    /**
     * Moves a pointer across the first screen, or takes it off.
     * @param config - What the pointer does.
     * @param config.x - 0 to 1 across the window.
     * @param config.pointerType - What is pointing.
     * @param config.isOverHero - False leaves the first screen.
     */
    async configurePointer({ x, pointerType = 'mouse', isOverHero = true }: PointerConfig = {}) {
        requireOneOf('pointerType', pointerType, POINTER_TYPES);
        if (!isOverHero) {
            await this.selectors.hero.dispatchEvent('pointerleave');
            return;
        }
        if (x === undefined) return;
        const clientX = Math.round((this.page.viewportSize()?.width ?? 1280) * x);
        if (pointerType === 'mouse') await this.page.mouse.move(clientX, 300);
        else await this.selectors.hero.dispatchEvent('pointermove', { clientX, clientY: 300, pointerType });
    }

    /**
     * Turns the wheel over the features and checks each turn.
     * @param config - Where to start and what to turn.
     * @param config.from - Scroll there first.
     * @param config.turns - Turns: `deltaY`, `ctrlKey`, `at`, `isByWheel` (real wheel), `isRested`, `isPrevented`,
     * `index` and `offset`.
     * @param config.isRestedAfter - Wait out the last turn.
     * @throws {Error} When `isPrevented` is asked of the real wheel.
     * @example
     * await landingPage.configureWheel({ from: { to: 'feature', index: 0 }, turns: [{ isByWheel: true, index: 1 }] });
     */
    async configureWheel({ from, turns = [], isRestedAfter = false }: WheelConfig = {}) {
        if (from !== undefined) await this.configureScroll(from);
        for (const { isRested, isByWheel, index, offset, ...turn } of turns) {
            if (isByWheel && turn.isPrevented !== undefined) {
                throw new Error('A real turn cannot say whether it was taken over.');
            }
            if (isRested) await this.#restWheel();
            if (isByWheel) {
                await this.page.mouse.move(600, 400);
                await this.page.mouse.wheel(0, turn.deltaY ?? 100);
            } else {
                await this.#sendWheelTurn(turn);
            }
            if (index !== undefined) await this.checkLayout({ feature: { index, offset } });
        }
        if (isRestedAfter) await this.#restWheel();
    }

    /**
     * Checks which scroll effects are in place.
     * @param expected - Expected state.
     * @param expected.pinnedCount - Pinned sections.
     * @param expected.revealCount - Pieces of content that fade in.
     * @param expected.isPinnedHintVisible - Scroll hint shown.
     * @param expected.isHeadingShown - Specs heading faded in.
     * @param expected.progress - Progress bar, 0 to 1.
     */
    async checkEffects(expected: EffectsExpected = {}) {
        const { pinnedCount, revealCount, isPinnedHintVisible, isHeadingShown, progress } = expected;
        if (pinnedCount !== undefined) await expect(this.selectors.pinned).toHaveCount(pinnedCount);
        if (revealCount !== undefined) await expect(this.selectors.reveal).toHaveCount(revealCount);
        if (isPinnedHintVisible !== undefined) {
            await expect(this.selectors.pinnedHint).toBeVisible({ visible: isPinnedHintVisible });
        }
        if (isHeadingShown !== undefined) {
            await expect(this.selectors.fadingHeading).toHaveClass(isHeadingShown ? /\bshown\b/ : /^(?!.*\bshown\b)/);
        }
        if (progress !== undefined) {
            await expect.poll(() => readStyleNumber(this.selectors.progressBar, '--progress')).toBeCloseTo(progress, 2);
        }
    }

    /**
     * Checks the two pinned sections.
     * @param expected - Expected state.
     * @param expected.spin - Turn and caption.
     * @param expected.inside - Layer spread and caption.
     * @example
     * await landingPage.checkPinnedSections({ spin: { turn: 90, caption: 'A slim side.' } });
     */
    async checkPinnedSections({ spin, inside }: PinnedExpected = {}) {
        if (spin?.turn !== undefined) {
            await expect.poll(() => readStyleNumber(this.selectors.spin.phone, '--turn')).toBeCloseTo(spin.turn, 0);
        }
        if (inside?.spread !== undefined) {
            /**
             * Reads how far apart the layers are now.
             * @returns From 0, closed, to 1, fully open.
             */
            const spread = () => readStyleNumber(this.selectors.inside.stack, '--spread');
            await expect.poll(spread).toBeCloseTo(inside.spread, 1);
        }
        if (spin?.caption !== undefined) await expect(this.selectors.spin.caption).toHaveText(spin.caption);
        if (inside?.caption !== undefined) await expect(this.selectors.inside.caption).toHaveText(inside.caption);
    }

    /**
     * Checks how the page sits in the window.
     * @param expected - Expected state.
     * @param expected.hasSidewaysScroll - Sideways scrolling.
     * @param expected.isHeadingInViewport - Specs heading on screen.
     * @param expected.feature - Feature and offset from the top.
     * @param expected.scrollY - Scroll position.
     * @example
     * await landingPage.checkLayout({ feature: { index: 1 } });
     */
    async checkLayout({ hasSidewaysScroll, isHeadingInViewport, feature, scrollY }: LayoutExpected = {}) {
        if (hasSidewaysScroll !== undefined) {
            /**
             * Measures how much wider than the window the page is.
             * @returns Pixels.
             */
            const overflow = () =>
                this.page.evaluate(() => {
                    const { scrollWidth, clientWidth } = document.documentElement;
                    return scrollWidth - clientWidth;
                });
            await expect.poll(async () => (await overflow()) > 0).toBe(hasSidewaysScroll);
        }
        switch (isHeadingInViewport) {
            case true:
                await expect(this.selectors.fadingHeading).toBeInViewport();
                break;
            case false:
                await expect(this.selectors.fadingHeading).not.toBeInViewport();
                break;
        }
        if (feature !== undefined) {
            const { index, offset = 0 } = feature;
            const target = this.selectors.features.nth(index);
            /**
             * Reads where the feature is now.
             * @returns Pixels from the top of the window.
             */
            const top = () => target.evaluate((element) => element.getBoundingClientRect().top);
            const message = `distance of feature ${index}`;
            await expect.poll(async () => Math.abs((await top()) - offset), { message }).toBeLessThanOrEqual(2);
        }
        if (scrollY !== undefined) await expect.poll(() => this.page.evaluate(() => window.scrollY)).toBe(scrollY);
    }

    /**
     * Checks which way the hero phones face.
     * @param expected - What should be true.
     * @param expected.lean - Side leaned to, or `none`.
     */
    async checkPhones({ lean }: { lean: (typeof LEANS)[number] }) {
        requireOneOf('lean', lean, LEANS);
        const { phonePair } = this.selectors;
        /**
         * Reads a tilt the page script set on the phones.
         * @param name - Property name.
         * @returns Its value, empty when unset.
         */
        const tilt = (name: string) => {
            return phonePair.evaluate((pair: HTMLElement, property) => pair.style.getPropertyValue(property), name);
        };
        if (lean === 'none') {
            await expect.poll(() => tilt('--tilt-y')).toBe('');
            await expect.poll(() => tilt('--tilt-x')).toBe('');
            return;
        }
        await expect.poll(async () => Math.sign(parseFloat(await tilt('--tilt-y')))).toBe(lean === 'right' ? 1 : -1);
    }

    /**
     * Checks the counter figures.
     * @param expected - What should be true.
     * @param expected.figures - Final figures, in order.
     * @param expected.isCountingUp - True counts up, false shows at once.
     */
    async checkCounters({ figures, isCountingUp }: { figures: string[]; isCountingUp?: boolean }) {
        switch (isCountingUp) {
            case true:
                await this.#checkCountUp(figures);
                break;
            case false:
                await this.#showOldFigures();
                break;
        }
        await expect(this.selectors.counters).toHaveText(figures);
    }

    /**
     * Checks the skip link takes the first Tab.
     * @param expected - What should be true.
     * @param expected.isFollowed - Also follow it.
     */
    async checkSkipLink({ isFollowed = false }: { isFollowed?: boolean } = {}) {
        await this.page.keyboard.press('Tab');
        await expect(this.selectors.skipLink).toBeFocused();
        // Focus alone does not show it is visible
        await this.selectors.skipLink.click({ trial: true });
        if (!isFollowed) return;
        await this.page.keyboard.press('Enter');
        await expect(this.page).toHaveURL(/#main$/);
    }

    /**
     * Checks a counter card does not flicker at the top edge.
     * @param below - Pixels below the top.
     */
    async checkSteadyAtTopEdge(below: number) {
        const card = this.selectors.firstUpgrade;
        await scrollToCentre(card);
        await expect(card).toHaveClass(/\bshown\b/);
        await expect.poll(() => card.evaluate((element) => element.getAnimations().length)).toBe(0);

        const changes = await card.evaluate(async (element, gap) => {
            let count = 0;
            const observer = new MutationObserver((records) => (count += records.length));
            observer.observe(element, { attributeFilter: ['class'] });
            window.scrollBy({ top: element.getBoundingClientRect().bottom - gap, behavior: 'instant' });
            // Only time can show a loop.
            await new Promise((resolve) => setTimeout(resolve, 2000));
            return count;
        }, below);
        expect(changes, 'times the card was shown or hidden').toBeLessThanOrEqual(1);
    }

    /**
     * Opens the page and checks that nothing fails while it loads.
     */
    async checkCleanLoad() {
        const problems = collectProblems(this.page);

        await this.page.goto('/', { waitUntil: 'load' });
        await expect(this.selectors.heading).toBeVisible();
        expect(problems).toEqual([]);
    }

    /**
     * Dispatches one wheel event at the first feature.
     * @param turn - What the wheel reports.
     * @param turn.deltaY - Pixels, downwards when positive.
     * @param turn.ctrlKey - Held while zooming.
     * @param turn.at - Time stamp in milliseconds.
     * @param turn.isPrevented - The page took the turn over.
     */
    async #sendWheelTurn({ deltaY = 100, ctrlKey = false, at, isPrevented }: WheelTurn) {
        const wasPrevented = await this.selectors.features.first().evaluate(
            (feature, turn) => {
                const event = new WheelEvent('wheel', { ...turn.keys, bubbles: true, cancelable: true });
                if (turn.at !== undefined) Object.defineProperty(event, 'timeStamp', { value: turn.at });
                feature.dispatchEvent(event);
                return event.defaultPrevented;
            },
            { keys: { deltaY, ctrlKey }, at },
        );
        if (isPrevented !== undefined) expect(wasPrevented, 'wheel event prevented').toBe(isPrevented);
    }

    /**
     * Waits for animations and reveals to end.
     */
    async #waitForSettled() {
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
     * Records the counters as they run.
     * @param figures - Expected final figures, in order.
     */
    async #checkCountUp(figures: string[]) {
        // Records figures, as the page already holds the final ones.
        await this.selectors.counters.evaluateAll((counters) => {
            counters.forEach((counter) => {
                /**
                 * Adds the figure now on show to the ones seen.
                 */
                const record = () => {
                    const before = counter.getAttribute('data-seen') ?? '';
                    counter.setAttribute('data-seen', `${before}${counter.textContent};`);
                };
                new MutationObserver(record).observe(counter, { childList: true });
            });
        });
        await scrollToCentre(this.selectors.counters.first());

        /**
         * Reads the figures each counter has shown.
         * @returns  Figures per counter.
         */
        const seen = () =>
            this.selectors.counters.evaluateAll((counters) => {
                return counters.map((counter) => (counter.getAttribute('data-seen') ?? '').split(';').slice(0, -1));
            });
        await expect.poll(async () => (await seen()).map((values) => values.at(-1))).toEqual(figures);
        (await seen()).forEach((values, index) => expect(values[0]).not.toBe(figures[index]));
    }

    /**
     * Puts every counter back to its old figure and scrolls to them.
     */
    async #showOldFigures() {
        await this.selectors.counters.evaluateAll((counters) => {
            counters.forEach((counter) => {
                counter.textContent = (counter as HTMLElement).dataset.from ?? '';
            });
            counters[0].scrollIntoView({ block: 'center', behavior: 'instant' });
        });
    }

    /**
     * Waits until the page is ready for the next turn of the wheel.
     */
    async #restWheel() {
        // The page gives no sign when turns count again.
        await this.page.waitForTimeout(900);
    }
}
