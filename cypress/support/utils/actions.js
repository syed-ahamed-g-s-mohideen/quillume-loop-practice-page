/**
 * Ways to press a control: with the mouse, or with a key while it holds the focus.
 */
export const WAYS_TO_PRESS = ['mouse', 'Enter', 'Space'];

/**
 * Stops a method on an option value it does not know.
 * @param {string} option - Name of the option.
 * @param {unknown} value - What was given. Left out is fine.
 * @param {unknown[]} allowed - Values the method knows.
 * @throws {Error} When the value is not one of them.
 */
export function requireOneOf(option, value, allowed) {
    if (value !== undefined && !allowed.includes(value)) {
        throw new Error(`Invalid ${option} "${value}". Use one of: ${allowed.join(', ')}.`);
    }
}

/**
 * Presses a control the way a visitor would.
 * @param {string} selector - The control.
 * @param {'mouse'|'Enter'|'Space'} [via] - Click it, or focus it and press that key.
 * @throws {Error} When `via` is not a way to press.
 */
export function press(selector, via = 'mouse') {
    requireOneOf('via', via, WAYS_TO_PRESS);
    if (via === 'mouse') {
        cy.get(selector).click();
        return;
    }
    cy.get(selector).focus();
    if (via === 'Enter') {
        // cy.press sends Enter without the text that makes a button act. A control in focus is not clicked first
        cy.get(selector).type('{enter}');
        return;
    }
    cy.press(via);
}
