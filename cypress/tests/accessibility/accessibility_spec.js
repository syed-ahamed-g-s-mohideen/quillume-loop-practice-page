import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

describe('Accessibility', () => {
    /**
     * Test Description: Scans the page, with everything shown, for critical and serious problems.
     */
    it('Has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
        landingPage.openWithReducedMotion();
        landingPage.verifyAccessibility();
    });
});
