import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Motion: scroll effects', () => {
    const views = [
        { progress: 0.25, degrees: 90, caption: 'A slim side.' },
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
         * Test Description: Scrolls to the back of the phone and back to the front, verifying angle and caption both ways.
         */
        it('Turns the phone 180 degrees and back to 0', TEST_TAG_SMOKE, () => {
            landingPage.scrollThrough('spin', 0.5);
            landingPage.verifyTurn(180);
            landingPage.verifyCaption('spin', 'The loop.');
            landingPage.scrollThrough('spin', 0);
            landingPage.verifyTurn(0);
            landingPage.verifyCaption('spin', 'A clear front.');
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
            landingPage.movePointer(0.9);
            landingPage.verifyLean('right');
            landingPage.movePointer(0.1);
            landingPage.verifyLean('left');
            landingPage.leaveHero();
            landingPage.verifyNoLean();
        });

        /**
         * Test Description: Verifies that touch ignores lean, pausing stops lean after proving it works, and paused counters show final values.
         */
        it('Keeps the phones straight for touch and while paused', TEST_TAG_REGRESSION, () => {
            // --- Step 1: Touch ---
            landingPage.movePointer(0.9, 'touch');
            landingPage.verifyNoLean();

            // --- Step 2: Prove phones lean before pausing ---
            landingPage.movePointer(0.9);
            landingPage.verifyLean('right');
            landingPage.leaveHero();
            landingPage.verifyNoLean();

            // --- Step 3: Paused stops lean and snaps counters ---
            landingPage.pauseMotion();
            landingPage.movePointer(0.9);
            landingPage.verifyNoLean();
            landingPage.verifyCountersImmediate(['5,000', '45', '120', '189']);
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
            landingPage.verifySlide('Sample user A');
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

    context('Height-only resize', { viewportWidth: 375, viewportHeight: 553 }, () => {
    /**
     * Test Description: Verifies that crossing 560px height at the same width does not toggle pinned sections,
     * while changing the width recomputes the pinned layout.
     */
        it('Ignores height-only resizes until the width changes', TEST_TAG_REGRESSION, () => {
            landingPage.open();
            landingPage.verifyPinnedCount(0);
            landingPage.scrollToHeading();
            landingPage.withScrollHeight((beforeHeight) => {
                landingPage.setViewport(375, 630);
                landingPage.verifyPinnedCount(0);
                landingPage.verifyScrollHeightNear(beforeHeight);
                landingPage.verifyHeadingInViewport();
            });
            landingPage.setViewport(812, 630);
            landingPage.verifyPinnedCount(2);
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
