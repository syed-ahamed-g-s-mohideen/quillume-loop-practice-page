import type { Page } from '@playwright/test';

/**
 * Finds the parts of the slider on a page.
 * @param page - The page under test.
 * @returns A locator for each part, or a function that finds one.
 */
const selectors = (page: Page) => ({
    slides: page.locator('#review-carousel .carousel-item'), // Every review
    current: page.locator('#review-carousel .carousel-item.active figcaption'), // Author of the review on show
    rating: page.locator('#review-carousel .carousel-item.active .rating'), // Stars of the review on show, in words
    next: page.locator('#review-carousel .carousel-control-next'), // Moves forwards
    previous: page.locator('#review-carousel .carousel-control-prev'), // Moves back
    indicators: page.locator('#review-carousel .carousel-indicators button'), // One dot per review
    currentIndicator: page.locator('#review-carousel .carousel-indicators [aria-current="true"]'), // Its dot
    /**
     * Dot of one review.
     * @param review - Number of the review, from 1.
     * @returns Its locator.
     */
    indicator: (review: number) => page.locator(`#review-carousel [aria-label="Review ${review}"]`),
});

export default selectors;
