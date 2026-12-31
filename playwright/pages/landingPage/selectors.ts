import type { Page } from '@playwright/test';

/**
 * Finds the parts of the landingPage on a page.
 * @param page - The page under test.
 * @returns A locator for each part, or a function that finds one.
 */
const selectors = (page: Page) => ({
    root: page.locator('html'), // Carries the paused class
    heading: page.getByRole('heading', { level: 1 }), // Product name in the first screen
    hero: page.locator('#home'), // First screen
    phonePair: page.locator('.phone-pair'), // The two phones that lean towards the pointer
    skipLink: page.getByRole('link', { name: 'Skip to content' }), // First stop for a keyboard user
    progressBar: page.locator('.scroll-progress'), // Shows how far down the page the visitor is
    motionToggle: page.locator('#motion-toggle'), // Pauses everything that moves
    spin: {
        section: page.locator('#spin'),
        phone: page.locator('#phone-3d'), // The phone that turns
        caption: page.locator('#spin .captions .current strong'), // Caption of the view on show
    },
    inside: {
        section: page.locator('#inside'),
        stack: page.locator('#inside .stack'), // The layers that come apart
        caption: page.locator('#inside .captions .current strong'),
    },
    pinned: page.locator('.stunt.pinned'), // A section that stays on screen while the page scrolls
    reveal: page.locator('.reveal'), // Content that fades in
    firstUpgrade: page
        .locator('.reveal')
        .filter({ has: page.locator('.count') })
        .first(), // card of the first counter
    counters: page.locator('#whats-new .count'), // Figures that count up
    fadingHeading: page.locator('#specs h2'), // A heading that fades in and out
    features: page.locator('.feature'), // One feature, a screen to itself
    pinnedHint: page.locator('.when-pinned'), // Words that only make sense while a section is pinned
    /**
     * A section of the page.
     * @param id - Id of the section.
     * @returns Its locator.
     */
    section: (id: string) => page.locator(`#${id}`),
});

export default selectors;
