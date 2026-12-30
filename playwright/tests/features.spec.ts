import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Motion: features', () => {
    // A phone has no mouse wheel; it snaps to each feature with CSS instead.
    test.skip(({ isMobile }) => isMobile, 'A phone has no mouse wheel');

    /**
     * Test Description: Turns the wheel and verifies that each turn moves one feature.
     */
    test('Moves one feature for each turn of the wheel', TEST_TAG_SMOKE, async ({ landingPage }) => {
        // --- Step 1: The first turn brings the first feature to the top ---
        await landingPage.open();
        await landingPage.scrollToFeature(0, 400);
        await landingPage.turnWheel(100);
        await landingPage.verifyFeatureAt(0);

        // --- Step 2: Down one at a time ---
        await landingPage.restWheel();
        await landingPage.turnWheel(100);
        await landingPage.verifyFeatureAt(1);
        await landingPage.restWheel();
        await landingPage.turnWheel(100);
        await landingPage.verifyFeatureAt(2);

        // --- Step 3: And back up ---
        await landingPage.restWheel();
        await landingPage.turnWheel(-100);
        await landingPage.verifyFeatureAt(1);
    });

    /**
     * Test Description: Verifies that the page scrolls on as usual past the last feature.
     */
    test('Lets the page scroll on after the last feature', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.scrollToFeature(2);
        await landingPage.turnWheel(100);
        await landingPage.verifyFeatureAt(2, -100);
    });

    /**
     * Test Description: Verifies that pausing motion stops wheel hijacking over the features.
     */
    test('Leaves the wheel alone while motion is paused', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.pauseMotion();
        await landingPage.scrollToFeature(0, 200);
        await landingPage.turnWheel(100);
        await landingPage.verifyFeatureAt(0, 100);
    });
});

test.describe('Motion: phone feature snap', () => {
    // CSS scroll-snap-type targets coarse-pointer mobile viewports only.
    test.skip(({ isMobile }) => !isMobile, 'Desktop uses wheel stepping instead of touch scroll-snap');

    /**
     * Test Description: Scrolls 60px past the start of the second feature on a phone and verifies
     * that CSS scroll-snap settles the viewport cleanly onto that feature.
     */
    test('Snaps a phone scroll back to the nearest feature', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.scrollToFeature(1, -60);
        await landingPage.verifyFeatureAt(1);
    });
});
