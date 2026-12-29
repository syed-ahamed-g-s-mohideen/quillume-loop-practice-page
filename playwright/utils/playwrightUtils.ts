import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import accessibility from '@testData/accessibility.json' with { type: 'json' };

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
 * Runs an accessibility scan of the open page against WCAG 2.0, 2.1 and 2.2 A and AA, failing on every impact.
 * Reports each rule and element, plus any incomplete results outside the known allowlist.
 * @param page - The page under test.
 * @returns Formatted violation and unexpected incomplete entries, sorted.
 */
export async function findAccessibilityViolations(page: Page) {
    const { violations, incomplete } = await new AxeBuilder({ page }).withTags(accessibility.tags).analyze();

    const violationEntries = violations.flatMap(({ id, impact, nodes }) =>
        nodes.map((node) => `${impact ?? 'unknown'} ${id}: ${node.target.map((part) => String(part)).join(' ')}`),
    );

    const allowedMap: Record<string, string[]> = accessibility.allowedIncomplete;
    const incompleteEntries = await page.evaluate(
        ({ results, allowed }) => {
            const entries: string[] = [];
            for (const { id, impact, nodes } of results) {
                const containers = allowed[id] ?? [];
                for (const node of nodes) {
                    const selector = node.target[0];
                    const element = document.querySelector(selector);
                    if (!containers.some((container) => element?.closest(container))) {
                        entries.push(`incomplete ${impact ?? 'unknown'} ${id}: ${node.target.join(' ')}`);
                    }
                }
            }
            return entries;
        },
        {
            results: incomplete.map(({ id, impact, nodes }) => ({
                id,
                impact,
                nodes: nodes.map((node) => ({ target: node.target.map((part) => String(part)) })),
            })),
            allowed: allowedMap,
        },
    );

    return [...violationEntries, ...incompleteEntries].sort();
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
