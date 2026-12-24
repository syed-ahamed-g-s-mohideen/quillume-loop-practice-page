import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const VIEWS = [
    { progress: 0, degrees: 0, caption: 'A clear front.' },
    { progress: 0.25, degrees: 90, caption: 'A slim side.' },
    { progress: 0.5, degrees: 180, caption: 'The loop.' },
    { progress: 0.75, degrees: 270, caption: 'All the way round.' },
];

test.describe('Motion: scroll effects', () => {
    for (const { progress, degrees, caption } of VIEWS) {
        /**
         * Test Description: Scrolls part of the way through the spin and verifies the angle and caption.
         */
        test(`Turns the phone ${degrees} degrees`, TEST_TAG_SMOKE, async ({ landingPage }) => {
            await landingPage.open();
            await landingPage.scrollThrough('spin', progress);
            await landingPage.verifyTurn(degrees);
            await landingPage.verifyCaption('spin', caption);
        });
    }

    /**
     * Test Description: Scrolls through the exploded view and verifies that the layers come apart.
     */
    test('Pulls the layers apart', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        // --- Step 1: Closed at the start ---
        await landingPage.open();
        await landingPage.scrollThrough('inside', 0);
        await landingPage.verifySpread(0);

        // --- Step 2: Open at the end ---
        await landingPage.scrollThrough('inside', 1);
        await landingPage.verifySpread(1);
        await landingPage.verifyCaption('inside', 'Back glass.');
    });

    /**
     * Test Description: Verifies that content fades in when reached and out when left.
     */
    test('Fades content in and out', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.scrollToHeading();
        await landingPage.verifyHeadingShown(true);
        await landingPage.scrollToTop();
        await landingPage.verifyHeadingShown(false);
    });

    /**
     * Test Description: Verifies that the counters run from the old figures and stop on the new ones.
     */
    test('Counts to the new figures', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.verifyCountUp(['5,000', '45', '120', '189']);
    });

    /**
     * Test Description: Moves the pointer across the first screen and verifies that the phones follow.
     */
    test('Leans the phones towards the pointer', TEST_TAG_REGRESSION, async ({ landingPage, isMobile }) => {
        test.skip(isMobile, 'A touch screen has no pointer to follow');

        await landingPage.open();
        await landingPage.movePointer(1200);
        await landingPage.verifyLean('right');
        await landingPage.movePointer(100);
        await landingPage.verifyLean('left');
        await landingPage.leaveHero();
        await landingPage.verifyNoLean();
    });

    /**
     * Test Description: Verifies that a finger or a paused page does not tilt the phones.
     */
    test('Keeps the phones straight for touch and while paused', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        // --- Step 1: Touch ---
        await landingPage.open();
        await landingPage.touchHero(1200);
        await landingPage.verifyNoLean();

        // --- Step 2: Paused ---
        await landingPage.pauseMotion();
        await landingPage.movePointer(1200);
        await landingPage.verifyNoLean();
    });

    /**
     * Test Description: Verifies that the progress bar is empty at the top and full at the bottom.
     */
    test('Fills the progress bar on the way down', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.verifyProgress(0);
        await landingPage.scrollToBottom();
        await landingPage.verifyProgress(1);
    });

    /**
     * Test Description: Verifies that the progress bar stays empty when there is nothing to scroll.
     */
    test('Shows no progress when the whole page fits', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.useTallScreen();
        await landingPage.openWithReducedMotion();
        await landingPage.verifyProgress(0);
    });

    /**
     * Test Description: Verifies that a visitor who asks for less motion gets still sections and sliders.
     */
    test('Leaves the page still for reduced motion', TEST_TAG_REGRESSION, async ({ landingPage, slider }) => {
        await landingPage.openWithReducedMotion();
        await landingPage.verifyNoEffects();
        await landingPage.waitForASliderTurn();
        await slider.verifySlide('features', 'A screen that stays out of the way');
    });
});

test.describe('Motion: screen held sideways', () => {
    test.use({ viewport: { width: 812, height: 375 } });

    /**
     * Test Description: Verifies that a short screen gets no pinned section.
     */
    test('Pins nothing', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.verifyNothingPinned();
    });
});
