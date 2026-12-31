import type { Page } from '@playwright/test';

/**
 * Finds the parts of the storePage on a page.
 * @param page - The page under test.
 * @returns  Locators.
 */
const selectors = (page: Page) => ({
    html: page.locator('html'), // Carries the chosen colour
    /**
     * A colour choice.
     * @param value - Colour id.
     * @returns Its locator.
     */
    colour: (value: string) => page.locator(`input[name="colour"][value="${value}"]`),
    checkedColour: page.locator('input[name="colour"]:checked'), // The colour that is on
    colourName: page.locator('.colour-name'), // Name of the chosen colour, shown twice
    phoneShell: page.locator('#phone-shell'), // Shared body shape painted with --phone-body
    /**
     * A colour choice with its label.
     * @param value - Colour id.
     * @returns Its locator.
     */
    swatch: (value: string) => page.locator(`.swatch:has(input[name="colour"][value="${value}"])`),
    /**
     * A model choice in the buy panel.
     * @param id - Model id.
     * @returns Its locator.
     */
    model: (id: string) => page.locator(`input[name="model"][value="${id}"]`),
    /**
     * The button on a model card.
     * @param id - Model id.
     * @returns Its locator.
     */
    chooseModel: (id: string) => page.locator(`.choose-model[data-model="${id}"]`),
    modelCards: page.locator('.model-card'), // Every model
    selectedCard: page.locator('.model-card.selected'), // Card of the chosen model
    /**
     * Name on a card, by model.
     * @param id - Model id.
     * @returns Its locator.
     */
    cardHeading: (id: string) => page.locator(`.model-card[data-model="${id}"] h3`),
    /**
     * One model's card.
     * @param title - Name on the card.
     * @returns Its locator.
     */
    card: (title: string) => {
        const heading = page.getByRole('heading', { name: title, exact: true });
        return page.locator('.model-card').filter({ has: heading });
    },
    pressed: page.locator('.choose-model[aria-pressed="true"]'), // Button of the chosen model
    unpressed: page.locator('.choose-model[aria-pressed="false"]'), // Buttons of the other models
    tableHeads: page.locator('.compare-table thead th'), // Columns of the comparison
    chosenHeads: page.locator('.compare-table thead th.selected'), // Heading of the chosen model's column
    chosenCells: page.locator('.compare-table .selected'), // Every cell of the chosen model's column
    /**
     * A row of the comparison.
     * @param name - Compared feature.
     * @returns Its locator.
     */
    row: (name: string) => page.locator('.compare-table tbody tr').filter({ hasText: name }).locator('th, td'),
    pricing: page.locator('#pricing'), // The buy panel
    specs: page.locator('#specs'), // Specifications section for the standard Loop model
    buyName: page.locator('#buy-name'),
    buyConfig: page.locator('#buy-config'),
    buyPrice: page.locator('#buy-price'),
    buyArt: page.locator('#buy-phone'), // Drawing of the chosen phone
    buyNow: page.getByRole('button', { name: 'Buy now' }),
    buyMessage: page.locator('#buy-message'),
    reviews: page.locator('#reviews'),
    reviewAuthors: page.locator('#review-carousel figcaption'),
    reviewRatings: page.locator('#review-carousel .rating'),
});

export default selectors;
