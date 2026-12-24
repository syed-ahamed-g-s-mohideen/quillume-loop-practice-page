/**
 * Tells the browser whether the visitor asked for less motion, so both the styles and the script see it.
 * Works in Chromium browsers, Electron included.
 * @param {'reduce'|'no-preference'} preference - What the visitor asked for.
 */
export function setMotionPreference(preference) {
    cy.wrap(
        Cypress.automation('remote:debugger:protocol', {
            command: 'Emulation.setEmulatedMedia',
            params: { features: [{ name: 'prefers-reduced-motion', value: preference }] },
        }),
        { log: false },
    );
}
