import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    features: {
        root: page.locator('#feature-carousel'), // Slider of the three features
        current: page.locator('#feature-carousel .carousel-item.active h2'), // Title of the slide on show
    },
    reviews: {
        root: page.locator('#review-carousel'), // Slider of the sample reviews
        current: page.locator('#review-carousel .carousel-item.active figcaption'), // Author of the review on show
    },
});

export default selectors;
