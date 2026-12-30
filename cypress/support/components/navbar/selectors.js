const selectors = {
    bar: '.site-nav', // The floating bar itself
    logo: '.navbar-brand', // The Quillume brand link back to the top
    list: '#nav-bar .navbar-nav', // The links, which can scroll inside the menu
    themeToggle: '#theme-toggle', // Swaps the dark and light themes
    menu: '#nav-bar', // The list of links, collapsed on small screens
    link: '#nav-bar .nav-link', // One link to a section
    current: '#nav-bar [aria-current]', // Link of the section on screen
    toggler: '[aria-label="Toggle navigation"]', // Opens the menu on small screens
};

export default selectors;
