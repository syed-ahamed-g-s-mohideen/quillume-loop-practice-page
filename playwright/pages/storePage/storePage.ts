import { expect, type Page } from '@playwright/test';
import selectors from './selectors';

/** One colour, as the test data describes it. */
export type Colour = {
    id: string;
    name: string;
    body: string;
    fill: string;
};

/** One model, as the test data describes it. */
export type Model = {
    id: string;
    name: string;
    card: string;
    column: string;
    screen: string;
    refresh: string;
    battery: string;
    charging: string;
    price: string;
    memory: string;
    storage: string;
    cameras: string;
    art: string;
};

/**
 * Colours, models, comparison and the buy panel.
 */
export class StorePage {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * @param page - The page under test.
     */
    constructor(private readonly page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Opens the page with reduced motion, so nothing fades or slides under a click.
     * The motion itself has its own tests.
     */
    async open() {
        await this.page.emulateMedia({ reducedMotion: 'reduce' });
        await this.page.goto('/');
        await expect(this.selectors.buyNow).toBeAttached();
    }

    /**
     * Picks a colour.
     * @param colour - Colour name, such as "Coral".
     */
    async chooseColour(colour: string) {
        await this.selectors.colour(colour).check();
    }

    /**
     * Verifies that the whole page took the colour.
     * @param colour - Colour from the test data.
     */
    async verifyColour(colour: Colour) {
        await expect(this.selectors.html).toHaveAttribute('data-colour', colour.id);
        await expect.poll(() => this.selectors.html.evaluate((html) => getComputedStyle(html).getPropertyValue('--phone-body').trim())).toBe(colour.body);
        await expect(this.selectors.colourName).toHaveText([colour.name, colour.name]);
        await expect(this.selectors.phoneShell).toHaveCSS('fill', colour.fill);
    }

    /**
     * Picks a model with the button on its card.
     * @param id - Model id.
     */
    async chooseFromCard(id: string) {
        await this.selectors.chooseModel(id).click();
    }

    /**
     * Picks a model in the buy panel.
     * @param id - Model id.
     */
    async chooseInPanel(id: string) {
        await this.selectors.model(id).check();
    }

    /**
     * Verifies everything the buy panel says about a model, and that it is on screen.
     * @param model - Model from the test data.
     */
    async verifyBuyPanel(model: Model) {
        await expect(this.selectors.model(model.id)).toBeChecked();
        await expect(this.selectors.buyName).toHaveText(model.name);
        await expect(this.selectors.buyConfig).toHaveText(`${model.memory} + ${model.storage}`);
        await expect(this.selectors.buyPrice).toHaveText(model.price);
        await expect(this.selectors.buyArt).toHaveAttribute('href', model.art);
        await expect(this.selectors.pricing).toBeInViewport();
    }

    /**
     * Verifies that a model's card, comparison column, and (for Loop) Specifications section agree.
     * @param model - Model from the test data.
     */
    async verifyFigures(model: Model) {
        const card = this.selectors.card(model.card);
        await expect(card).toContainText(model.price);
        await expect(card).toContainText(`${model.memory} + ${model.storage}`);
        await expect(card).toContainText(`${model.screen}, ${model.refresh} screen`);
        await expect(card).toContainText(`${model.battery}, ${model.charging}`);

        const column = (await this.selectors.tableHeads.allTextContents()).indexOf(model.column);
        const rows = {
            Screen: model.screen,
            Refresh: model.refresh,
            Cameras: model.cameras,
            Battery: model.battery,
            Charging: model.charging,
            Memory: model.memory,
            Storage: model.storage,
            Price: model.price,
        };
        for (const [name, value] of Object.entries(rows)) await expect(this.selectors.row(name).nth(column)).toHaveText(value);

        if (model.id === 'loop') {
            await expect(this.selectors.specs).toContainText(model.screen);
            await expect(this.selectors.specs).toContainText(model.refresh);
            await expect(this.selectors.specs).toContainText(`${model.battery}, ${model.charging}`);
            await expect(this.selectors.specs).toContainText(`${model.memory} RAM, ${model.storage} storage`);
        }
    }

    /**
     * Presses Buy now.
     */
    async buyNow() {
        await this.selectors.buyNow.click();
    }

    /**
     * Verifies the message under Buy now.
     * @param message - Expected text, empty for none.
     */
    async verifyBuyMessage(message: string) {
        await expect(this.selectors.buyMessage).toHaveText(message);
    }

    /**
     * Verifies that the reviews say they are made up.
     */
    async verifyReviewsAreLabelled() {
        await expect(this.selectors.reviews).toContainText('Made up to show the layout');
        await expect(this.selectors.reviewAuthors).toHaveText(Array(5).fill(/^Sample user [A-E]/));
    }
    /**
     * Clicks a model's card away from its button.
     * @param card - Name on the card.
     */
    async clickCard(card: string) {
        await this.selectors.cardTitle(card).click();
    }

    /**
     * Rests the mouse on a card.
     * @param card - Name on the card.
     */
    async hoverCard(card: string) {
        await this.selectors.cardTitle(card).hover();
    }

    /**
     * Takes the mouse off the cards.
     */
    async leaveCards() {
        await this.page.mouse.move(0, 0);
    }

    /**
     * Verifies which model the cards and the comparison mark as chosen.
     * @param model - Model from the test data.
     */
    async verifyChosen(model: Model) {
        await expect(this.selectors.pressed).toHaveAttribute('data-model', model.id);
        await expect(this.selectors.chosenHeads).toHaveText(model.column);
    }

    /**
     * Verifies that one card, and only that one, is outlined.
     * @param card - Name on the card.
     */
    async verifyHighlight(card: string) {
        const outlined = () =>
            this.selectors.cards.evaluateAll((cards) =>
                cards
                    .filter((element) => getComputedStyle(element).borderTopColor === 'rgb(79, 209, 197)')
                    .map((element) => element.querySelector('h3')?.textContent),
            );
        await expect.poll(outlined).toEqual([card]);
    }
    /**
     * Moves on from the chosen colour with an arrow key.
     * @param colour - Name of the chosen colour.
     */
    async arrowFromColour(colour: string) {
        await this.selectors.colour(colour).press('ArrowRight');
    }

    /**
     * Verifies whether a swatch is ringed.
     * @param colour - Colour name.
     * @param style - 'solid' with a ring, 'none' without.
     */
    async verifyFocusRing(colour: string, style: 'solid' | 'none') {
        await expect(this.selectors.swatch(colour)).toHaveCSS('outline-style', style);
    }
}
