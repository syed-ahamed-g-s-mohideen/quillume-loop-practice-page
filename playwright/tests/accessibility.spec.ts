import { expect, test } from '@fixtures/uiTest';
import { findAccessibilityViolations } from '@utils/playwrightUtils';
import { TEST_TAG_REGRESSION } from '@utils/tags';

test.describe('Accessibility', () => {
    /**
     * Test Description: Scans the page, with everything shown, against WCAG 2 A and AA.
     */
    test('Breaks no accessibility rule', TEST_TAG_REGRESSION, async ({ page, landingPage }) => {
        await landingPage.openWithReducedMotion();

        expect(await findAccessibilityViolations(page)).toEqual([]);
    });
});
