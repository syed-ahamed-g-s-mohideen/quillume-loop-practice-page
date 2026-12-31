import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import accessibility from '@testData/accessibility.json' with { type: 'json' };
import { contrastRatio } from '@utils/colour';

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
 * Scans the page for WCAG A and AA violations.
 * @param page - The page under test.
 * @returns  Sorted findings.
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
 * Checks text contrast on gradients.
 * @param page - The page under test.
 * @param pairs - Selector and gradient colour property.
 * @returns  Pairs below 4.5 to 1 or missing.
 */
export async function findWeakContrast(page: Page, pairs: [string, string][]) {
    const colours = await page.evaluate((list) => {
        const rootStyle = getComputedStyle(document.documentElement);
        return list.map(([selector, background]) => {
            const element = document.querySelector(selector);
            const end = rootStyle.getPropertyValue(background).trim();
            return element ? [getComputedStyle(element).color, end] : null;
        });
    }, pairs);
    return pairs.filter((_, index) => {
        const found = colours[index];
        return !found || !(contrastRatio(found[0], found[1]) >= 4.5);
    });
}

/**
 * Makes saving to storage throw from the next load.
 * @param page - The page under test.
 */
export async function blockStorage(page: Page) {
    await page.addInitScript(() => {
        /**
         * Refuses to save.
         * @throws {Error} Every time.
         */
        Storage.prototype.setItem = () => {
            throw new Error('Storage is blocked');
        };
    });
}

/**
 * Collects the page's errors.
 * @param page - The page under test.
 * @returns  List that fills later.
 */
export function collectProblems(page: Page) {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
    page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
    });
    return problems;
}
