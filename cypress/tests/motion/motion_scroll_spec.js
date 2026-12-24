import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: scroll effects', () => {
    const views = [
        { progress: 0, degrees: 0, caption: 'A clear front.' },
        { progress: 0.25, degrees: 90, caption: 'A slim side.' },
        { progress: 0.5, degrees: 180, caption: 'The loop.' },
        { progress: 0.75, degrees: 270, caption: 'All the way round.' },
    ];

    context('With motion', () => {
    /**
     * Opens the page before each test.
     */
        beforeEach('Open the page', () => {
            landingPage.open();
        });

        views.forEach(({ progress, degrees, caption }) => {
        /**
         * Test Description: Scrolls part of the way through the spin and verifies the angle and caption.
         */
            it(`Turns the phone ${degrees} degrees`, TEST_TAG_SMOKE, () => {
                landingPage.scrollThrough('spin', progress);
                landingPage.verifyTurn(degrees);
                landingPage.verifyCaption('spin', caption);
            });
        });

        /**
         * Test Description: Scrolls through the exploded view and verifies that the layers come apart.
         */
        it('Pulls the layers apart', TEST_TAG_REGRESSION, () => {
            // --- Step 1: Closed at the start ---
            landingPage.scrollThrough('inside', 0);
            landingPage.verifySpread(0);

            // --- Step 2: Open at the end ---
            landingPage.scrollThrough('inside', 1);
            landingPage.verifySpread(1);
            landingPage.verifyCaption('inside', 'Back glass.');
        });

        /**
         * Test Description: Verifies that content fades in when reached and out when left.
         */
        it('Fades content in and out', TEST_TAG_REGRESSION, () => {
            landingPage.scrollToHeading();
            landingPage.verifyHeadingShown(true);
            landingPage.scrollToTop();
            landingPage.verifyHeadingShown(false);
        });

        /**
         * Test Description: Verifies that the counters run from the old figures and stop on the new ones.
         */
        it('Counts to the new figures', TEST_TAG_REGRESSION, () => {
            landingPage.verifyCountUp(['5,000', '45', '120', '189']);
        });

        /**
         * Test Description: Moves the pointer across the first screen and verifies that the phones follow.
         */
        it('Leans the phones towards the pointer', TEST_TAG_REGRESSION, () => {
            landingPage.movePointer(1200);
            landingPage.verifyLean('right');
            landingPage.movePointer(100);
            landingPage.verifyLean('left');
            landingPage.leaveHero();
            landingPage.verifyNoLean();
        });

        /**
         * Test Description: Verifies that a finger or a paused page does not tilt the phones.
         */
        it('Keeps the phones straight for touch and while paused', TEST_TAG_REGRESSION, () => {
            // --- Step 1: Touch ---
            landingPage.movePointer(1200, 'touch');
            landingPage.verifyNoLean();

            // --- Step 2: Paused ---
            landingPage.pauseMotion();
            landingPage.movePointer(1200);
            landingPage.verifyNoLean();
        });

        /**
         * Test Description: Verifies that the progress bar is empty at the top and full at the bottom.
         */
        it('Fills the progress bar on the way down', TEST_TAG_REGRESSION, () => {
            landingPage.verifyProgress(0);
            landingPage.scrollToBottom();
            landingPage.verifyProgress(1);
        });
    });

    context('Reduced motion', () => {
    /**
     * Test Description: Verifies that a visitor who asks for less motion gets still sections and sliders.
     */
        it('Leaves the page still', TEST_TAG_REGRESSION, () => {
            landingPage.openWithReducedMotion();
            landingPage.verifyNoEffects();
            landingPage.waitForASliderTurn();
            landingPage.verifySlide('features', 'A screen that stays out of the way');
        });
    });

    context('Screen taller than the page', { viewportHeight: 12000 }, () => {
    /**
     * Test Description: Verifies that the progress bar stays empty when there is nothing to scroll.
     */
        it('Shows no progress', TEST_TAG_REGRESSION, () => {
            landingPage.openWithReducedMotion();
            landingPage.verifyProgress(0);
        });
    });

    context('Screen held sideways', { viewportWidth: 812, viewportHeight: 375 }, () => {
    /**
     * Test Description: Verifies that a short screen gets no pinned section.
     */
        it('Pins nothing', TEST_TAG_REGRESSION, () => {
            landingPage.open();
            landingPage.verifyNothingPinned();
        });
    });

    context('Layout', () => {
        [320, 768, 992, 1280].forEach((width) => {
        /**
         * Test Description: Verifies that the page cannot be scrolled sideways at this width.
         */
            it(`Fits a ${width}px screen`, { ...TEST_TAG_REGRESSION, viewportWidth: width }, () => {
                landingPage.open();
                landingPage.verifyNoSidewaysScroll();
            });
        });
    });
});
