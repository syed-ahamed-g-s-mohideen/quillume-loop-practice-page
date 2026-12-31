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
     * Loads the page the way a visitor with these settings meets it, and waits for its first screen.
     * @param config - How the visitor arrives.
     * @param config.motion - What the visitor asked for. Motion is on by default.
     * @param config.viewport - Window size to load at.
     * @param config.isStorageBlocked - Saving to local storage throws, as when site data is blocked.
     * @param config.isBootstrapBlocked - Bootstrap's script fails to load.
     * @param config.isSettled - Also wait until the entrance animations and the first reveals have ended.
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
     * @param config - The new size. A side left out stays as it is.
     * @param config.width - Pixels.
     * @param config.height - Pixels.
     * @param config.isScrollHeightKept - Also check that the document stays about as tall as it was.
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
     * Pauses or plays everything that moves, pressing the button only when the page is in the other state.
     * @param config - What the page should be doing.
     * @param config.isPaused - True to stop the motion, false to set it going. Left out changes nothing.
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
     * Checks whether the motion is stopped, on the page and on its button.
     * @param expected - What should be true.
     * @param expected.isPaused - Whether everything stands still.
     */
    async checkMotion({ isPaused }: { isPaused?: boolean } = {}) {
        if (isPaused === undefined) return;
        await expect(this.selectors.root).toHaveClass(isPaused ? /\bpaused\b/ : /^(?!.*\bpaused\b)/);
        // The button is out of sight in a closed menu and with reduced motion, so only its words are compared
        await expect(this.selectors.motionToggle).toHaveText(isPaused ? 'Play motion' : 'Pause motion');
    }

    /**
     * Scrolls to a place on the page at once, as a visitor who drags the scrollbar does.
     * @param config - Where to go. Without `to` the page stays where it is.
     * @param config.to - Kind of place.
     * @param config.progress - For `page`, `spin` and `inside`: from 0, the start, to 1, the end.
     * @param config.id - For `section`: its id.
     * @param config.index - For `feature`: which one, from 0.
     * @param config.offset - For `section` and `feature`: pixels between the top of the window and it.
     * @throws {Error} When the target is unknown or lacks what it needs.
     * @example
     * await landingPage.configureScroll({ to: 'spin', progress: 0.5 });
     */
    async configureScroll({ to, progress, id, index, offset = 0 }: ScrollConfig = {}) {
        requireOneOf('to', to, SCROLL_TARGETS);
        if (to === undefined) return;
        const needsProgress = to === 'page' || to === 'spin' || to === 'inside';
        if (needsProgress && !(progress !== undefined && progress >= 0 && progress <= 1)) {
            throw new Error(`Scrolling to "${to}" needs a progress from 0 to 1, not "${progress}".`);
        }
        if (to === 'section' && !id) throw new Error('Scrolling to a section needs its id.');
        if (to === 'feature' && index === undefined) throw new Error('Scrolling to a feature needs its index.');

        if (to === 'top') await scrollPage(this.page, 0);
        if (to === 'bottom') await scrollPage(this.page, 1);
        if (to === 'page') await scrollPage(this.page, progress ?? 0);
        if (to === 'heading') await scrollToCentre(this.selectors.fadingHeading);
        if (to === 'spin' || to === 'inside') await scrollThrough(this.selectors[to].section, progress ?? 0);
        if (to === 'section') await scrollBelow(this.selectors.section(id ?? ''), offset);
        if (to === 'feature') await scrollBelow(this.selectors.features.nth(index ?? 0), offset);
    }

    /**
     * Moves a pointer across the first screen, or takes it off.
     * @param config - What the pointer does.
     * @param config.x - Horizontal position from 0, the left edge of the window, to 1, the right.
     * @param config.pointerType - What is pointing.
     * @param config.isOverHero - False takes the pointer off the first screen.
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
     * Turns the mouse wheel over the features, one turn after the other, and checks what each turn does.
     * @param config - Where to start and what to turn.
     * @param config.from - Scroll there first, with the options of `configureScroll`.
     * @param config.turns - The turns, in order. Each may hold:
     * `deltaY`, pixels, downwards when positive, 100 when left out;
     * `ctrlKey`, held while zooming;
     * `at`, the time stamp in milliseconds, the browser's own when left out;
     * `isByWheel`, turn the real wheel over the middle of the window, which also scrolls the page;
     * `isRested`, wait until the page takes turns again before this one;
     * `isPrevented`, whether the page must have taken the turn over, for a turn that is not by the real wheel;
     * `index`, the feature that must be at the top after the turn, from 0;
     * `offset`, with `index`, the pixels between the top of the window and the feature.
     * @throws {Error} When `isPrevented` is asked of the real wheel, which cannot tell.
     * @example
     * await landingPage.configureWheel({ from: { to: 'feature', index: 0 }, turns: [{ isByWheel: true, index: 1 }] });
     */
    async configureWheel({ from, turns = [] }: { from?: ScrollConfig; turns?: WheelTurn[] } = {}) {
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
    }

    /**
     * Checks which scroll effects are in place.
     * @param expected - What should be true. A key left out is not checked.
     * @param expected.pinnedCount - Sections that stay on screen while the page scrolls.
     * @param expected.revealCount - Pieces of content that fade in.
     * @param expected.isPinnedHintVisible - Whether the words about scrolling on are shown.
     * @param expected.isHeadingShown - Whether the specs heading has faded in.
     * @param expected.progress - Filled share of the progress bar, from 0 to 1.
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
     * Checks what the two pinned sections show at this scroll position.
     * @param expected - What should be true. A key left out is not checked.
     * @param expected.spin - Degrees the phone has turned, and the caption.
     * @param expected.inside - How far apart the layers are, from 0 to 1, and the caption.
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
     * @param expected - What should be true. A key left out is not checked.
     * @param expected.hasSidewaysScroll - Whether the page can be scrolled sideways.
     * @param expected.isHeadingInViewport - Whether the specs heading is on screen.
     * @param expected.feature - A feature, from 0, and the pixels between the top of the window and it.
     * @param expected.scrollY - How far down the page is scrolled, in pixels.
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
        if (isHeadingInViewport === true) await expect(this.selectors.fadingHeading).toBeInViewport();
        if (isHeadingInViewport === false) await expect(this.selectors.fadingHeading).not.toBeInViewport();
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
     * @param expected.lean - The side they turn to, or `none` when they stand straight.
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
     * Checks the figures of the counters, and on request how they get there once scrolled to.
     * @param expected - What should be true.
     * @param expected.figures - Final figures, in order.
     * @param expected.isCountingUp - True: each runs from another figure to its own. False: each is put back to its old
     * figure and must show the new one at once. Left out: only the figures shown now are compared.
     */
    async checkCounters({ figures, isCountingUp }: { figures: string[]; isCountingUp?: boolean }) {
        if (isCountingUp === true) await this.#checkCountUp(figures);
        if (isCountingUp === false) await this.#showOldFigures();
        await expect(this.selectors.counters).toHaveText(figures);
    }

    /**
     * Presses Tab once and checks that the skip link takes the focus and can be clicked, then follows it.
     * @param expected - What should be true.
     * @param expected.isFollowed - Press Enter and check that the address points at the content.
     */
    async checkSkipLink({ isFollowed = false }: { isFollowed?: boolean } = {}) {
        await this.page.keyboard.press('Tab');
        await expect(this.selectors.skipLink).toBeFocused();
        // Focus alone says nothing about the eye: this fails while the link is clipped away or under the header
        await this.selectors.skipLink.click({ trial: true });
        if (!isFollowed) return;
        await this.page.keyboard.press('Enter');
        await expect(this.page).toHaveURL(/#main$/);
    }

    /**
     * Stops with the lower edge of the first counter's card just under the top of the window, and checks that the card
     * is shown or hidden at most once.
     * @param below - Pixels between the top of the window and the lower edge of the card.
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
            // A loop goes on while the page stands still, so only time can show it.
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
     * Sends one turn of the wheel to the first feature as an event, which does not scroll the page by itself.
     * @param turn - What the wheel reports.
     * @param turn.deltaY - Pixels, downwards when positive.
     * @param turn.ctrlKey - Held while zooming.
     * @param turn.at - Time stamp in milliseconds.
     * @param turn.isPrevented - Whether the page must have taken the turn over.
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
     * Waits until hero entrance animations and initial reveal transitions have finished, with no fixed wait.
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
     * Records what each counter shows while it runs, scrolls to them and checks where each ends up.
     * @param figures - Expected final figures, in order.
     */
    async #checkCountUp(figures: string[]) {
        // The page already holds the final figures, so record what each counter shows on the way.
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
         * @returns One list for each counter, oldest first.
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
        // The page holds back further turns for a moment and shows no sign of when it stops.
        await this.page.waitForTimeout(900);
    }
}
