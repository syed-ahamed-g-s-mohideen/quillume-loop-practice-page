const selectors = {
    colour: (value) => `input[name="colour"][value="${value}"]`, // Colour choice
    colourName: '.colour-name', // Name of the chosen colour, shown twice
    model: (id) => `input[name="model"][value="${id}"]`, // Model choice in the buy panel
    chooseModel: (id) => `.choose-model[data-model="${id}"]`, // Button on a model card
    modelCard: '.model-card', // One model
    cardPrice: '.price', // Price on a card
    tableHeads: '.compare-table thead th', // Columns of the comparison
    tableRows: '.compare-table tbody tr', // Rows of the comparison
    buyName: '#buy-name',
    buyConfig: '#buy-config',
    buyPrice: '#buy-price',
    buyArt: '#buy-phone', // Drawing of the chosen phone
    buyNow: '#buy-now',
    buyMessage: '#buy-message',
    reviews: '#reviews',
};

export default selectors;
