import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const FIGURES = ['5,000', '45', '120', '189'];

const VIEWS = [
    { progress: 0.25, degrees: 90, caption: 'A slim side.' },
    { progress: 0.75, degrees: 270, caption: 'All the way round.' },
];

const LAYERS = [
    { progress: 0, spread: 0, caption: 'Built in layers.' },
    { progress: 0.3, spread: 0.39, caption: 'Display and frame.' },
    { progress: 0.6, spread: 0.78, caption: 'Board and battery.' },
    { progress: 1, spread: 1, caption: 'Back glass.' },
];

test.describe('Motion: scroll effects', () => {
    for (const { progress, degrees, caption } of VIEWS) {
        /**
         * Test Description: Scrolls part of the way through the spin and verifies the angle and caption.
         */
        test(`Turns the phone ${degrees} degrees`, TEST_TAG_SMOKE, async ({ landingPage }) => {
            await landingPage.open();
            await landingPage.configureScroll({ to: 'spin', progress });
            await landingPage.checkPinnedSections({ spin: { turn: degrees, caption } });
        });
    }

    /**
     * Test Description: Scrolls to the back of the phone and back to the front, verifying angle and caption both ways.
     */
    test('Turns the phone 180 degrees and back to 0', TEST_TAG_SMOKE, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.configureScroll({ to: 'spin', progress: 0.5 });
        await landingPage.checkPinnedSections({ spin: { turn: 180, caption: 'The loop.' } });
        await landingPage.configureScroll({ to: 'spin', progress: 0 });
        await landingPage.checkPinnedSections({ spin: { turn: 0, caption: 'A clear front.' } });
    });

    /**
     * Test Description: Scrolls through the exploded view and verifies that the layers come apart.
     */
    test('Pulls the layers apart', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        for (const { progress, spread, caption } of LAYERS) {
            await landingPage.configureScroll({ to: 'inside', progress });
            await landingPage.checkPinnedSections({ inside: { spread, caption } });
        }
    });

    /**
     * Test Description: Verifies that content fades in when reached and out when left.
     */
    test('Fades content in and out', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkEffects({ isHeadingShown: false });
        await landingPage.configureScroll({ to: 'heading' });
        await landingPage.checkEffects({ isHeadingShown: true });
        await landingPage.configureScroll({ to: 'top' });
        await landingPage.checkEffects({ isHeadingShown: false });
    });

    /**
     * Test Description: Stops where the counters are about to leave at the top and verifies that they do not flicker there.
     */
    test('Keeps content steady at the top edge', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkSteadyAtTopEdge(60);
    });

    /**
     * Test Description: Verifies that the counters run from the old figures and stop on the new ones.
     */
    test('Counts to the new figures', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkCounters({ figures: FIGURES, isCountingUp: true });
    });

    /**
     * Test Description: Moves the pointer across the first screen and verifies that the phones follow.
     */
    test('Leans the phones towards the pointer', TEST_TAG_REGRESSION, async ({ landingPage, isMobile }) => {
        test.skip(isMobile, 'A touch screen has no pointer to follow');

        await landingPage.open();
        await landingPage.configurePointer({ x: 0.9 });
        await landingPage.checkPhones({ lean: 'right' });
        await landingPage.configurePointer({ x: 0.1 });
        await landingPage.checkPhones({ lean: 'left' });
        await landingPage.configurePointer({ isOverHero: false });
        await landingPage.checkPhones({ lean: 'none' });
    });

    /**
     * Test Description: Verifies that a touch move does not tilt the phones.
     */
    test('Keeps the phones straight for touch', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.configurePointer({ x: 0.9, pointerType: 'touch' });
        await landingPage.checkPhones({ lean: 'none' });
    });

    /**
     * Test Description: Proves phones lean, then verifies pausing stops lean and snaps counters to their final values.
     */
    test('Keeps the phones straight while paused', TEST_TAG_REGRESSION, async ({ landingPage, isMobile }) => {
        test.skip(isMobile, 'A touch screen has no pointer to follow');

        await landingPage.open();
        await landingPage.configurePointer({ x: 0.9 });
        await landingPage.checkPhones({ lean: 'right' });
        await landingPage.configurePointer({ isOverHero: false });
        await landingPage.checkPhones({ lean: 'none' });

        await landingPage.configureMotion({ isPaused: true });
        await landingPage.configurePointer({ x: 0.9 });
        await landingPage.checkPhones({ lean: 'none' });
        await landingPage.checkCounters({ figures: FIGURES, isCountingUp: false });
    });

    /**
     * Test Description: Verifies that the progress bar is empty at the top, half full half way and full at the bottom.
     */
    test('Fills the progress bar on the way down', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkEffects({ progress: 0 });
        await landingPage.configureScroll({ to: 'page', progress: 0.5 });
        await landingPage.checkEffects({ progress: 0.5 });
        await landingPage.configureScroll({ to: 'bottom' });
        await landingPage.checkEffects({ progress: 1 });
    });

    /**
     * Test Description: Verifies that a visitor who asks for less motion gets still sections and sliders.
     */
    test('Leaves the page still for reduced motion', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.open({ motion: 'reduce' });
        await landingPage.checkEffects({ pinnedCount: 0, revealCount: 0, isPinnedHintVisible: false });
        await slider.checkSlider({ author: 'Sample user A', review: 1, movement: 'still' });
    });

    /**
     * Test Description: Verifies that for less motion the phones do not follow the pointer, the figures are there from
     * the start and the wheel is left alone.
     */
    test('Leaves the phones and figures still for reduced motion', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open({ motion: 'reduce' });
        await landingPage.configurePointer({ x: 0.9 });
        await landingPage.checkPhones({ lean: 'none' });
        await landingPage.checkCounters({ figures: FIGURES });
        await landingPage.configureWheel({
            from: { to: 'feature', index: 0 },
            turns: [{ isPrevented: false, index: 0 }],
        });
    });
});

test.describe('Motion: tall window', () => {
    test.use({ viewport: { width: 1440, height: 1000 } });

    /**
     * Test Description: Verifies that the phone faces the visitor before anything has been scrolled.
     */
    test('Starts the turn at the front', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkPinnedSections({
            spin: { turn: 0, caption: 'A clear front.' },
            inside: { spread: 0, caption: 'Built in layers.' },
        });
    });
});

test.describe('Motion: screen held sideways', () => {
    test.use({ viewport: { width: 812, height: 375 } });

    /**
     * Test Description: Verifies that a short screen gets no pinned section.
     */
    test('Pins nothing', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkEffects({ pinnedCount: 0, isPinnedHintVisible: false });
    });
});
