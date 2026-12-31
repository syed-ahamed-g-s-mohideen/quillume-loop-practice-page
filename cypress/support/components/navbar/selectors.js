const selectors = {
    root: 'html', // Carries the theme
    body: 'body', // Shows the theme's background
    bar: '.site-nav', // The floating bar itself
    logo: '.navbar-brand', // The Quillume brand link back to the top
    list: '#nav-bar .navbar-nav', // The links, which can scroll inside the menu
    themeToggle: '#theme-toggle', // Swaps the dark and light themes
    menu: '#nav-bar', // The list of links, collapsed on small screens
    link: '#nav-bar .nav-link', // One link to a section
    current: '#nav-bar [aria-current]', // Link of the section on screen
    active: '#nav-bar .nav-link.active', // Link drawn as current
    toggler: '[aria-label="Toggle navigation"]', // Opens the menu on small screens
    /**
     * A section of the page.
     * @param {string} id - Id of the section.
     * @returns {string} Its selector.
     */
    section: (id) => `#${id}`,
};

export default selectors;
