/**
 * Critical paths. Run on every change.
 */
export const TEST_TAG_SMOKE = { tags: ['@smoke'] };

/**
 * Everything else. Run before a release.
 */
export const TEST_TAG_REGRESSION = { tags: ['@regression'] };

/**
 * Accessibility rules, checked with axe.
 */
export const TEST_TAG_ACCESSIBILITY = { tags: ['@accessibility'] };
