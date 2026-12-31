import type { Page } from '@playwright/test';

/**
 * Finds the parts of the navbar on a page.
 * @param page - The page under test.
 * @returns A locator for each part, or a function that finds one.
 */
const selectors = (page: Page) => ({
    bar: page.locator('.site-nav'), // The floating bar itself
    logo: page.locator('.navbar-brand'), // The Quillume brand link back to the top
    list: page.locator('#nav-bar .navbar-nav'), // The links, which can scroll inside the menu
    html: page.locator('html'), // Carries the theme
    body: page.locator('body'), // Shows the theme's background
    themeToggle: page.getByRole('button', { name: 'Light theme' }), // Swaps the dark and light themes
    menu: page.locator('#nav-bar'), // The list of links, collapsed on small screens
    current: page.locator('#nav-bar [aria-current]'), // Link of the section on screen
    active: page.locator('#nav-bar .nav-link.active'), // Link drawn as current
    toggler: page.getByRole('button', { name: 'Toggle navigation' }), // Opens the menu on small screens
    /**
     * A link to a section.
     * @param label - Link text.
     * @returns Its locator.
     */
    // Found while the menu is closed too, so that what it says can be checked there
    link: (label: string) =>
        page.locator('#nav-bar').getByRole('link', {
            name: label,
            exact: true,
            includeHidden: true,
        }),
    /**
     * A section of the page.
     * @param id - Id of the section.
     * @returns Its locator.
     */
    section: (id: string) => page.locator(`#${id}`),
});

export default selectors;
