const selectors = {
    features: {
        root: '#feature-carousel', // Slider of the three features
        current: '#feature-carousel .carousel-item.active h2', // Title of the slide on show
    },
    reviews: {
        root: '#review-carousel', // Slider of the sample reviews
        current: '#review-carousel .carousel-item.active figcaption', // Author of the review on show
    },
    next: '.carousel-control-next', // Moves forwards
    previous: '.carousel-control-prev', // Moves back
};

export default selectors;
