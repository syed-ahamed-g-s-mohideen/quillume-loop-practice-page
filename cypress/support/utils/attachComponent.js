/**
 * Adds a component's methods to a page.
 * @param {object} page - Receiving page.
 * @param {object} component - The component that has them.
 */
export function attachComponent(page, component) {
    Object.getOwnPropertyNames(Object.getPrototypeOf(component))
        .filter((name) => name !== 'constructor')
        .forEach((name) => {
            if (name in page) throw new Error(`${page.constructor.name} already has a method named ${name}.`);
            page[name] = component[name].bind(component);
        });
}
