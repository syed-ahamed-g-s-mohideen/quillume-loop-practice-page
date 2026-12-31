const selectors = {
    root: '#review-carousel', // Slider of the sample reviews
    slides: '#review-carousel .carousel-item', // Every review
    current: '#review-carousel .carousel-item.active figcaption', // Author of the review on show
    rating: '#review-carousel .carousel-item.active .rating', // Stars of the review on show, in words
    next: '#review-carousel .carousel-control-next', // Moves forwards
    previous: '#review-carousel .carousel-control-prev', // Moves back
    indicators: '#review-carousel .carousel-indicators button', // One dot per review
    currentIndicator: '#review-carousel .carousel-indicators [aria-current="true"]', // Dot of the review on show
    /**
     * Dot of one review, from 1.
     * @param {string} review - Number of the review, from 1.
     * @returns {string} Its selector.
     */
    indicator: (review) => `#review-carousel [aria-label="Review ${review}"]`,
};

export default selectors;
