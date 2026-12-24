import type { Page } from '@playwright/test';

const selectors = (page: Page) => ({
    root: page.locator('#review-carousel'), // Slider of the sample reviews
    current: page.locator('#review-carousel .carousel-item.active figcaption'), // Author of the review on show
});

export default selectors;
