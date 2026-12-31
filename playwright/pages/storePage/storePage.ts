import { expect, type Page } from '@playwright/test';
import { press, requireOneOf } from '@utils/actions';
import selectors from './selectors';

const WAYS_TO_CHOOSE = ['panel', 'button', 'card', 'keyboard'] as const;
const GROUPS = ['colour', 'model'] as const;
const MARK = 'rgb(79, 209, 197)';

/**
 * One colour, as the test data describes it.
 */
export type Colour = {
    id: string;
    name: string;
    body: string;
    fill: string;
};

/**
 * One model, as the test data describes it.
 */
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
 * One sample review, as the test data describes it.
 */
export type Review = {
    author: string;
    rating: string;
};

/**
 * What to choose in the store.
 */
export type PhoneConfig = {
    colour?: string;
    model?: string;
    via?: (typeof WAYS_TO_CHOOSE)[number];
    keyboard?: RadioKey;
    isBought?: boolean;
};

/**
 * A key pressed on a radio button.
 */
export type RadioKey = { group: (typeof GROUPS)[number]; value: string; key: string };

/**
 * What the buy panel should show.
 */
export type BuyPanelExpected = {
    model?: Model;
    message?: string;
    isInViewport?: boolean;
    isFocused?: boolean;
};

/**
 * Colours, models, comparison and the buy panel.
 */
export class StorePage {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * Keeps the page and finds the parts of the store.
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
     * Chooses a colour and a model, works a radio group from the keyboard and presses Buy now, as asked.
     * @param config - What to choose. A key left out is left alone.
     * @param config.colour - Colour name, such as "Coral".
     * @param config.model - Model id.
     * @param config.via - How the model is chosen: its radio button in the buy panel, the button on its card, the name
     * on its card, or Enter on that button.
     * @param config.keyboard - A key to press on a radio button: its `group`, the `value` of the button that holds
     * the focus and the `key`.
     * @param config.isBought - Press Buy now afterwards.
     * @throws {Error} When `via` or the group is unknown.
     * @example
     * await storePage.configurePhone({ colour: 'Coral', model: 'pro', via: 'button', isBought: true });
     */
    async configurePhone({ colour, model, via = 'panel', keyboard, isBought = false }: PhoneConfig = {}) {
        requireOneOf('via', via, WAYS_TO_CHOOSE);
        if (colour !== undefined) {
            await this.selectors.colour(colour.toLowerCase()).check();
            await expect(this.selectors.checkedColour).toHaveValue(colour.toLowerCase());
        }
        if (model !== undefined) {
            if (via === 'panel') await this.selectors.model(model).check();
            if (via === 'button') await press(this.selectors.chooseModel(model));
            if (via === 'keyboard') await press(this.selectors.chooseModel(model), 'Enter');
            if (via === 'card') await this.selectors.cardHeading(model).click();
            await expect(this.selectors.model(model)).toBeChecked();
        }
        if (keyboard !== undefined) await this.#pressOnRadio(keyboard);
        if (isBought) {
            await this.selectors.buyNow.click();
            await expect(this.selectors.buyMessage).not.toHaveText('');
        }
    }

    /**
     * Takes the keyboard or the mouse to a card, or away from it.
     * @param config - Which card and what to do there. A key left out is left alone.
     * @param config.model - Model id.
     * @param config.isFocused - Whether the button of the card holds the focus.
     * @param config.isHovered - Whether the mouse rests on the card. False moves it off the cards.
     * @example
     * await storePage.configureCard({ model: 'lite', isHovered: true });
     */
    async configureCard({ model, isFocused, isHovered }: { model: string; isFocused?: boolean; isHovered?: boolean }) {
        const button = this.selectors.chooseModel(model);
        if (isFocused === true) {
            await button.focus();
            await expect(button).toBeFocused();
        }
        if (isFocused === false) {
            await button.blur();
            await expect(button).not.toBeFocused();
        }
        if (isHovered === true) await this.selectors.cardHeading(model).hover();
        if (isHovered === false) await this.page.mouse.move(0, 0);
    }

    /**
     * Checks that the whole page took a colour.
     * @param colour - Colour from the test data.
     */
    async checkColour(colour: Colour) {
        await expect(this.selectors.html).toHaveAttribute('data-colour', colour.id);
        await expect.poll(() => this.selectors.html.evaluate((html) => getComputedStyle(html).getPropertyValue('--phone-body').trim())).toBe(colour.body);
        await expect(this.selectors.checkedColour).toHaveValue(colour.id);
        await expect(this.selectors.colourName).toHaveText([colour.name, colour.name]);
        await expect(this.selectors.phoneShell).toHaveCSS('fill', colour.fill);
    }

    /**
     * Checks what the buy panel says.
     * @param expected - What should be true. A key left out is not checked.
     * @param expected.model - Model from the test data whose name, set-up, price and drawing must show.
     * @param expected.message - Words under Buy now, empty for none.
     * @param expected.isInViewport - Whether the panel is on screen.
     * @param expected.isFocused - Whether the focus is on the chosen model's radio button.
     * @example
     * await storePage.checkBuyPanel({ model: models[2], message: '', isInViewport: true });
     */
    async checkBuyPanel({ model, message, isInViewport, isFocused }: BuyPanelExpected = {}) {
        if (model !== undefined) {
            await expect(this.selectors.model(model.id)).toBeChecked();
            await expect(this.selectors.buyName).toHaveText(model.name);
            await expect(this.selectors.buyConfig).toHaveText(`${model.memory} + ${model.storage}`);
            await expect(this.selectors.buyPrice).toHaveText(model.price);
            await expect(this.selectors.buyArt).toHaveAttribute('href', model.art);
        }
        if (message !== undefined) await expect(this.selectors.buyMessage).toHaveText(message);
        if (isInViewport === true) await expect(this.selectors.pricing).toBeInViewport();
        if (isInViewport === false) await expect(this.selectors.pricing).not.toBeInViewport();
        if (isFocused && model !== undefined) await expect(this.selectors.model(model.id)).toBeFocused();
    }

    /**
     * Checks which model is marked as chosen, everywhere the page marks one, and which card is outlined.
     * @param expected - What should be true. A key left out is not checked.
     * @param expected.model - Model from the test data that must be marked, and no other.
     * @param expected.outlined - Name on the only outlined card.
     */
    async checkSelection({ model, outlined }: { model?: Model; outlined?: string } = {}) {
        if (model !== undefined) await this.#checkMarks(model);
        if (outlined === undefined) return;
        /**
         * Lists the names on the outlined cards.
         * @returns The names.
         */
        const names = () =>
            this.selectors.modelCards.evaluateAll((cards, mark) => {
                const outlinedCards = cards.filter((card) => getComputedStyle(card).borderTopColor === mark);
                return outlinedCards.map((card) => card.querySelector('h3')?.textContent);
            }, MARK);
        await expect.poll(names, { message: 'outlined cards' }).toEqual([outlined]);
    }

    /**
     * Checks that a model's card, comparison column, and (for Loop) Specifications section agree.
     * @param model - Model from the test data.
     */
    async checkFigures(model: Model) {
        const card = this.selectors.card(model.card);
        await expect(card).toContainText(model.price);
        await expect(card).toContainText(`${model.memory} + ${model.storage}`);
        await expect(card).toContainText(`${model.screen}, ${model.refresh} screen`);
        await expect(card).toContainText(`${model.battery}, ${model.charging}`);

        const column = (await this.selectors.tableHeads.allTextContents()).indexOf(model.column);
        expect(column, `column ${model.column}`).toBeGreaterThan(0);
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
     * Checks the sample reviews and that they say they are made up.
     * @param reviews - Every review, in order.
     */
    async checkReviews(reviews: Review[]) {
        await expect(this.selectors.reviews).toContainText('Made up to show the layout');
        await expect(this.selectors.reviewAuthors).toHaveText(reviews.map(({ author }) => author));
        await expect(this.selectors.reviewRatings).toHaveText(reviews.map(({ rating }) => rating));
    }

    /**
     * Checks the swatch that holds the focus.
     * @param expected - What should be true.
     * @param expected.colour - Colour name of the swatch that must hold the focus and be on.
     * @param expected.ring - 'solid' with a ring, 'none' without.
     */
    async checkSwatch({ colour, ring }: { colour: string; ring: 'solid' | 'none' }) {
        await expect(this.selectors.colour(colour.toLowerCase())).toBeFocused();
        await expect(this.selectors.colour(colour.toLowerCase())).toBeChecked();
        await expect(this.selectors.focusedSwatch).toHaveCSS('outline-style', ring);
    }

    /**
     * Presses a key on a choice of a radio group, as a keyboard user moves through it. An arrow key must leave the
     * focus on a chosen radio button.
     * @param keyboard - Where and what.
     * @param keyboard.group - The radio group.
     * @param keyboard.value - Value of the radio button that holds the focus.
     * @param keyboard.key - Key to press, such as "ArrowRight".
     * @throws {Error} When the group is unknown.
     */
    async #pressOnRadio({ group, value, key }: RadioKey) {
        requireOneOf('group', group, GROUPS);
        await this.selectors[group](value.toLowerCase()).press(key);
        if (key.startsWith('Arrow')) await expect(this.page.locator(':focus')).toBeChecked();
    }

    /**
     * Checks the buttons, the card and the comparison column that mark the chosen model.
     * @param model - Model from the test data.
     */
    async #checkMarks(model: Model) {
        await expect(this.selectors.pressed).toHaveCount(1);
        await expect(this.selectors.pressed).toHaveAttribute('data-model', model.id);
        await expect(this.selectors.unpressed).toHaveCount(2);
        await expect(this.selectors.selectedCard).toHaveCount(1);
        await expect(this.selectors.selectedCard).toHaveAttribute('data-model', model.id);
        await expect(this.selectors.chosenHeads).toHaveText(model.column);
        const column = (await this.selectors.tableHeads.allTextContents()).indexOf(model.column);
        const { chosenCells } = this.selectors;
        /**
         * Reads the column of each marked cell.
         * @returns Column numbers, from 0.
         */
        const chosen = () => {
            return chosenCells.evaluateAll((cells) => cells.map((cell) => (cell as HTMLTableCellElement).cellIndex));
        };
        const message = 'heading and one cell per row, all in one column';
        await expect.poll(chosen, { message }).toEqual(Array(9).fill(column));
    }
}
