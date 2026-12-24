import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    menu: page.locator('#nav-bar'), // The list of links, collapsed on small screens
    current: page.locator('#nav-bar [aria-current]'), // Link of the section on screen
    toggler: page.getByRole('button', { name: 'Toggle navigation' }), // Opens the menu on small screens
    /**
     * A link to a section.
     * @param label - Link text.
     * @returns The link.
     */
    link: (label: string) => page.locator('#nav-bar').getByRole('link', { name: label, exact: true }),
    /**
     * A section of the page.
     * @param id - Its id.
     * @returns The section.
     */
    section: (id: string) => page.locator(`#${id}`),
});

export default selectors;
