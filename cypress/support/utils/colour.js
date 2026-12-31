/**
 * Works out how bright a colour looks, as WCAG defines it.
 * @param {string} colour - A `#rrggbb` or `rgb()` colour.
 * @returns {number} From 0, black, to 1, white.
 */
function luminance(colour) {
    const channels = colour.startsWith('#')
        ? colour.match(/[0-9a-f]{2}/gi).map((hex) => parseInt(hex, 16) / 255)
        : colour.match(/\d+(\.\d+)?/g).slice(0, 3).map((value) => Number(value) / 255);
    const [red, green, blue] = channels.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * The WCAG contrast ratio of two colours.
 * @param {string} first - A `#rrggbb` or `rgb()` colour.
 * @param {string} second - The other one.
 * @returns {number} From 1, no contrast, to 21.
 */
export function contrastRatio(first, second) {
    const [dim, bright] = [luminance(first), luminance(second)].sort((a, b) => a - b);
    return (bright + 0.05) / (dim + 0.05);
}
