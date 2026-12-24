import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    html: page.locator('html'), // Carries the chosen colour
    colourName: page.locator('.colour-name'), // Name of the chosen colour, shown twice
    buyName: page.locator('#buy-name'),
    buyConfig: page.locator('#buy-config'),
    buyPrice: page.locator('#buy-price'),
    buyArt: page.locator('#buy-phone'), // Drawing of the chosen phone
    buyNow: page.getByRole('button', { name: 'Buy Now' }),
    buyMessage: page.locator('#buy-message'),
    pricing: page.locator('#pricing'),
    tableHeads: page.locator('.compare-table thead th'), // Columns of the comparison
    reviews: page.locator('#reviews'),
    reviewAuthors: page.locator('#review-carousel figcaption'),
    /**
     * A colour choice.
     * @param name - Colour name.
     * @returns The radio button.
     */
    colour: (name: string) => page.getByRole('radio', { name }),
    /**
     * A model choice in the buy panel.
     * @param id - Model id.
     * @returns The radio button.
     */
    model: (id: string) => page.locator(`input[name="model"][value="${id}"]`),
    /**
     * The button on a model card.
     * @param id - Model id.
     * @returns The button.
     */
    chooseModel: (id: string) => page.locator(`.choose-model[data-model="${id}"]`),
    /**
     * The card of one model.
     * @param title - Its heading.
     * @returns The card.
     */
    card: (title: string) => page.locator('.model-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) }),
    /**
     * A row of the comparison.
     * @param name - Row heading.
     * @returns The cells of the row, heading first.
     */
    row: (name: string) => page.locator('.compare-table tbody tr').filter({ hasText: name }).locator('th, td'),
});

export default selectors;
