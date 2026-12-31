import type { Locator } from '@playwright/test';

/**
 * Ways to press a control: with the mouse, or with a key while it holds the focus.
 */
export const WAYS_TO_PRESS = ['mouse', 'Enter', 'Space'] as const;

/**
 * One way to press a control.
 */
export type PressWith = (typeof WAYS_TO_PRESS)[number];

/**
 * Stops a method on an option value it does not know.
 * @param option - Name of the option.
 * @param value - What was given. Left out is fine.
 * @param allowed - Values the method knows.
 * @throws {Error} When the value is not one of them.
 */
export function requireOneOf<T>(option: string, value: T | undefined, allowed: readonly T[]) {
    if (value !== undefined && !allowed.includes(value)) {
        throw new Error(`Invalid ${option} "${String(value)}". Use one of: ${allowed.join(', ')}.`);
    }
}

/**
 * Presses a control the way a visitor would.
 * @param control - The control.
 * @param via - Click it, or focus it and press that key.
 * @throws {Error} When `via` is not a way to press.
 */
export async function press(control: Locator, via: PressWith = 'mouse') {
    requireOneOf('via', via, WAYS_TO_PRESS);
    if (via === 'mouse') await control.click();
    else await control.press(via);
}
