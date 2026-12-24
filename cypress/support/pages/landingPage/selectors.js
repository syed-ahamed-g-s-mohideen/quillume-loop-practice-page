const selectors = {
    heading: 'h1', // Product name in the first screen
    hero: '#home', // First screen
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
};

export default selectors;
