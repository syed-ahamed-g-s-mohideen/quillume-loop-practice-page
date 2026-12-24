import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';

/**
 * Reads a custom property the page script set on an element.
 * @param element - The element.
 * @param name - Property name, such as "--turn".
 * @returns Its number, without the unit.
 */
export function readStyleNumber(element: Locator, name: string) {
    return element.evaluate((node: HTMLElement | SVGElement, property) => parseFloat(node.style.getPropertyValue(property)), name);
}

/**
 * Runs an accessibility scan of the open page against WCAG 2 A and AA.
 * @param page - The page under test.
 * @returns The ids of the rules that are broken, sorted.
 */
export async function findAccessibilityViolations(page: Page) {
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

    return violations.map((violation) => violation.id).sort();
}

/**
 * Works out the contrast between two theme colours, for text on gradients, which a scan cannot judge.
 * @param page - The page under test.
 * @param pairs - Names of custom properties holding a text colour and a background colour.
 * @returns The pairs that fall short of 4.5 to 1.
 */
export function findWeakContrast(page: Page, pairs: [string, string][]) {
    return page.evaluate((list) => {
        const style = getComputedStyle(document.documentElement);
        const luminance = (name: string) => {
            const channels =
                style
                    .getPropertyValue(name)
                    .trim()
                    .match(/[0-9a-f]{2}/gi) ?? [];
            const [red, green, blue] = channels
                .map((hex) => parseInt(hex, 16) / 255)
                .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
            return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
        };
        return list.filter(([text, background]) => {
            const [dim, bright] = [luminance(text), luminance(background)].sort((a, b) => a - b);
            return !((bright + 0.05) / (dim + 0.05) >= 4.5);
        });
    }, pairs);
}
