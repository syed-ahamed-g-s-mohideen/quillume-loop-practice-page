/**
 * Emulates reduced motion in Chromium.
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
