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
