import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    html: page.locator('html'), // Carries the chosen colour
    colourName: page.locator('.colour-name'), // Name of the chosen colour, shown twice
    phoneShell: page.locator('#phone-shell'), // Shared body shape painted with --phone-body
    swatch: (name: string) => page.locator('.swatch', { hasText: name }), // A colour choice with its label
    buyName: page.locator('#buy-name'),
    buyConfig: page.locator('#buy-config'),
    buyPrice: page.locator('#buy-price'),
    buyArt: page.locator('#buy-phone'), // Drawing of the chosen phone
    buyNow: page.getByRole('button', { name: 'Buy now' }),
    buyMessage: page.locator('#buy-message'),
    pricing: page.locator('#pricing'),
    specs: page.locator('#specs'), // Specifications section for the standard Loop model
    tableHeads: page.locator('.compare-table thead th'), // Columns of the comparison
    chosenHeads: page.locator('.compare-table thead th.selected'), // Heading of the chosen model's column
    pressed: page.locator('.choose-model[aria-pressed="true"]'), // Button of the chosen model
    cards: page.locator('.model-card'), // Every model
    cardTitle: (title: string) => page.getByRole('heading', { name: title, exact: true }), // Name on a card
    reviews: page.locator('#reviews'),
    reviewAuthors: page.locator('#review-carousel figcaption'),
    colour: (name: string) => page.getByRole('radio', { name }), // A colour choice
    model: (id: string) => page.locator(`input[name="model"][value="${id}"]`), // A model choice in the buy panel
    chooseModel: (id: string) => page.locator(`.choose-model[data-model="${id}"]`), // The button on a model card
    card: (title: string) => page.locator('.model-card').filter({ has: page.getByRole('heading', { name: title, exact: true }) }), // The card of one model
    row: (name: string) => page.locator('.compare-table tbody tr').filter({ hasText: name }).locator('th, td'), // A row of the comparison
});

export default selectors;
