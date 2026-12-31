/**
 * Whether an element is on screen.
 * @param {Element} element - The element.
 * @returns {boolean} True when partly visible.
 */
export function isInViewport(element) {
    const { top, bottom } = element.getBoundingClientRect();
    return top < element.ownerDocument.defaultView.innerHeight && bottom > 0;
}

/**
 * Measures how far down its document an element starts.
 * @param {Element} element - The element.
 * @returns {number} Pixels from the top.
 */
export function topOf(element) {
    return element.getBoundingClientRect().top + element.ownerDocument.defaultView.scrollY;
}

/**
 * Reads a custom property that a script set on an element.
 * @param {HTMLElement} element - The element.
 * @param {string} name - Property name, such as `--turn`.
 * @returns {number} Number, or `NaN`.
 */
export function readStyleNumber(element, name) {
    return parseFloat(element.style.getPropertyValue(name));
}
