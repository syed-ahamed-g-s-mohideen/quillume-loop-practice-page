import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    bar: page.locator('.site-nav'), // The floating bar itself
    menu: page.locator('#nav-bar'), // The list of links, collapsed on small screens
    current: page.locator('#nav-bar [aria-current]'), // Link of the section on screen
    toggler: page.getByRole('button', { name: 'Toggle navigation' }), // Opens the menu on small screens
    link: (label: string) => page.locator('#nav-bar').getByRole('link', { name: label, exact: true }), // A link to a section
    section: (id: string) => page.locator(`#${id}`), // A section of the page
});

export default selectors;
