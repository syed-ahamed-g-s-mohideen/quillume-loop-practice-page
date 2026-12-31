/**
 * Formats axe results as "impact id: element" lines.
 * @param {object[]} results - axe results.
 * @param {string} [prefix] - Label prefix.
 * @returns {string[]} Formatted entries.
 */
export function formatResults(results, prefix = '') {
    return results.flatMap(({ id, impact, nodes }) =>
        nodes.map((node) => `${prefix}${impact ?? 'unknown'} ${id}: ${node.target.join(' ')}`),
    );
}

/**
 * Drops allowed incomplete results.
 * @param {Document} doc - The document being scanned.
 * @param {object[]} incomplete - Incomplete entries from axe.run.
 * @param {Record<string, string[]>} allowed - Allowed containers by rule.
 * @returns {object[]} Unexpected incomplete entries.
 */
export function findUnexpectedIncomplete(doc, incomplete, allowed) {
    return incomplete.flatMap(({ id, impact, nodes }) => {
        const unexpected = nodes.filter((node) => {
            const element = doc.querySelector(node.target[0]);
            return !(allowed[id] ?? []).some((container) => element?.closest(container));
        });
        return unexpected.length ? [{ id, impact, nodes: unexpected }] : [];
    });
}
