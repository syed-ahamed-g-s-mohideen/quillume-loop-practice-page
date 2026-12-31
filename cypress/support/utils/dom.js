/**
 * Tells whether any part of an element's height is inside its window.
 * @param {Element} element - The element.
 * @returns {boolean} True while some of it is on screen.
 */
export function isInViewport(element) {
    const { top, bottom } = element.getBoundingClientRect();
    return top < element.ownerDocument.defaultView.innerHeight && bottom > 0;
}

/**
 * Measures how far down its document an element starts.
 * @param {Element} element - The element.
 * @returns {number} Pixels from the top of the document.
 */
export function topOf(element) {
    return element.getBoundingClientRect().top + element.ownerDocument.defaultView.scrollY;
}

/**
 * Reads a custom property that a script set on an element.
 * @param {HTMLElement} element - The element.
 * @param {string} name - Property name, such as `--turn`.
 * @returns {number} Its number without the unit, or `NaN` when unset.
 */
export function readStyleNumber(element, name) {
    return parseFloat(element.style.getPropertyValue(name));
}
