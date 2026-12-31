const selectors = {
    root: 'html', // Carries the paused class
    heading: 'h1', // Product name in the first screen
    skipLink: '.skip-link', // First stop for a keyboard user
    hero: '#home', // First screen
    heroItems: '#home .hero-text > *', // Words and buttons that animate in
    phonePair: '.phone-pair', // The two phones that lean towards the pointer
    motionToggle: '#motion-toggle', // Pauses everything that moves
    progressBar: '.scroll-progress', // Shows how far down the page the visitor is
    spin: {
        section: '#spin',
        phone: '#phone-3d', // The phone that turns
        caption: '#spin .captions .current strong', // Caption of the view on show
    },
    inside: {
        section: '#inside',
        stack: '#inside .stack', // The layers that come apart
        caption: '#inside .captions .current strong',
    },
    pinned: '.stunt.pinned', // A section that stays on screen while the page scrolls
    reveal: '.reveal', // Content that fades in
    counters: '#whats-new .count', // Figures that count up
    fadingHeading: '#specs h2', // A heading that fades in and out
    feature: '.feature', // One feature, a screen to itself
    pinnedHint: '.when-pinned', // Words that only make sense while a section is pinned
    /**
     * A section of the page.
     * @param {string} id - Id of the section.
     * @returns {string} Its selector.
     */
    section: (id) => `#${id}`,
};

export default selectors;
