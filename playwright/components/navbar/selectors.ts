import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    bar: page.locator('.site-nav'), // The floating bar itself
    logo: page.locator('.navbar-brand'), // The Quillume brand link back to the top
    list: page.locator('#nav-bar .navbar-nav'), // The links, which can scroll inside the menu
    html: page.locator('html'), // Carries the theme
    body: page.locator('body'), // Shows the theme's background
    themeToggle: page.getByRole('button', { name: 'Light theme' }), // Swaps the dark and light themes
    menu: page.locator('#nav-bar'), // The list of links, collapsed on small screens
    current: page.locator('#nav-bar [aria-current]'), // Link of the section on screen
    toggler: page.getByRole('button', { name: 'Toggle navigation' }), // Opens the menu on small screens
    link: (label: string) => page.locator('#nav-bar').getByRole('link', { name: label, exact: true }), // A link to a section
    section: (id: string) => page.locator(`#${id}`), // A section of the page
});

export default selectors;
