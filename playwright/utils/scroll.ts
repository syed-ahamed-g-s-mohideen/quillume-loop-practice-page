import type { Locator, Page } from '@playwright/test';

/**
 * Scrolls an element to the middle of the window.
 * @param target - The element.
 */
export async function scrollToCentre(target: Locator) {
    await target.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
}

/**
 * Scrolls so that an element starts this far below the top of the window.
 * @param target - The element.
 * @param offset - Pixels between the top of the window and the element.
 */
export async function scrollBelow(target: Locator, offset: number) {
    await target.evaluate((element, gap) => {
        window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - gap, behavior: 'instant' });
    }, offset);
}

/**
 * Scrolls a share of the way from the top of the page to its end.
 * @param page - The page under test.
 * @param progress - From 0, the start, to 1, the end.
 */
export async function scrollPage(page: Page, progress: number) {
    await page.evaluate((fraction) => {
        window.scrollTo({ top: (document.body.scrollHeight - window.innerHeight) * fraction, behavior: 'instant' });
    }, progress);
}

/**
 * Scrolls a share of the way through an element taller than the window.
 * @param target - The element.
 * @param progress - From 0, its start, to 1, its end.
 */
export async function scrollThrough(target: Locator, progress: number) {
    await target.evaluate((element: HTMLElement, fraction) => {
        const start = element.getBoundingClientRect().top + window.scrollY;
        const distance = element.offsetHeight - window.innerHeight;
        window.scrollTo({ top: start + distance * fraction, behavior: 'instant' });
    }, progress);
}
