/**
 * @file  Menu, sliders, pickers and scroll effects. Needs Bootstrap's bundle for `bootstrap`.
 */
'use strict';

const root = document.documentElement;
const menu = document.getElementById('nav-bar');
const navLinks = [...menu.querySelectorAll('.nav-link')];
const sections = navLinks.map((link) => document.querySelector(link.getAttribute('href')));
const motionToggle = document.getElementById('motion-toggle');
const themeToggle = document.getElementById('theme-toggle');
const progressBar = document.querySelector('.scroll-progress');
const hero = document.getElementById('home');
const phonePair = hero.querySelector('.phone-pair');
const spin = document.getElementById('spin');
const spinPhone = document.getElementById('phone-3d');
const inside = document.getElementById('inside');
const layers = inside.querySelector('.stack');
const colourNames = document.querySelectorAll('.colour-name');
const modelCards = [...document.querySelectorAll('.model-card')];
const compareRows = document.querySelectorAll('.compare-table tr');
const features = [...document.querySelectorAll('.feature')];
const buyPanel = {
    section: document.getElementById('pricing'),
    name: document.getElementById('buy-name'),
    config: document.getElementById('buy-config'),
    price: document.getElementById('buy-price'),
    phone: document.getElementById('buy-phone'),
    message: document.getElementById('buy-message'),
};
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Content that fades in, none with less motion.
const revealItems = reduceMotion ? [] : [...document.querySelectorAll('[data-reveal]')];
// Wheel turns are ignored until then
let wheelBusyUntil = 0;
let wheelCap = 0;
let reviewSlider;
// Clicked section, marked until the page moves past it
let chosenSection = null;
let arrivedAt = null;
// Decided on load and width changes only
let lastWidth = window.innerWidth;
let room = hasRoom();

/**
 * Reads all layout values before writing.
 * @returns {object} Layout snapshot.
 */
function measureScroll() {
    const viewHeight = window.innerHeight;
    const scrollY = window.scrollY;
    const scrollHeight = document.body.scrollHeight;
    return {
        viewHeight,
        scrollY,
        scrollHeight,
        atEnd: viewHeight + scrollY >= scrollHeight - 2,
        spin: { height: spin.offsetHeight, top: spin.getBoundingClientRect().top },
        inside: { height: inside.offsetHeight, top: inside.getBoundingClientRect().top },
        sectionTops: sections.map((section) => section.getBoundingClientRect().top),
    };
}

/**
 * Lets scrolling control the highlight again.
 */
function clearChosenSection() {
    chosenSection = null;
    arrivedAt = null;
}

/**
 * Highlights the menu link of the section on screen.
 * @param {object} metrics - Measurements from `measureScroll`.
 */
function updateActiveLink(metrics) {
    if (arrivedAt !== null && Math.abs(metrics.scrollY - arrivedAt) > 2) clearChosenSection();

    const onScreen = sections[metrics.sectionTops.findLastIndex((top) => top <= metrics.viewHeight / 3)];
    const current = chosenSection ?? (metrics.atEnd ? sections.at(-1) : onScreen);

    navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${current?.id}`;
        link.classList.toggle('active', isActive);
        if (isActive) {
            link.setAttribute('aria-current', 'true');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

/**
 * Closes the menu that small screens open over the page.
 */
function closeMenu() {
    if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
}

/**
 * Starts a slider.
 * @param {string} id - Id of the slider.
 * @param {number} interval - Milliseconds each slide stays.
 * @returns {object} The Bootstrap carousel.
 */
function startSlider(id, interval) {
    const slider = new bootstrap.Carousel(document.getElementById(id), { interval: reduceMotion ? false : interval, pause: false });
    if (!reduceMotion) slider.cycle();
    return slider;
}

/**
 * Pauses or resumes everything that moves.
 */
function toggleMotion() {
    const paused = root.classList.toggle('paused');
    motionToggle.textContent = paused ? 'Play motion' : 'Pause motion';
    if (paused) {
        reviewSlider?.pause();
    } else {
        reviewSlider?.cycle();
    }
}

/**
 * Shows the current theme on the switch.
 */
function showTheme() {
    themeToggle.setAttribute('aria-pressed', root.dataset.theme === 'light');
}

/**
 * Toggles and saves the theme.
 */
function toggleTheme() {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    showTheme();
    try {
        localStorage.setItem('theme', root.dataset.theme);
    } catch {
        // Without storage the choice lasts one visit.
    }
}

/**
 * Displays the checked radio's values.
 * @param {string} name - Name of the radio group.
 * @param {(input: HTMLInputElement) => void} show - Shows one choice on the page.
 */
function bindChoice(name, show) {
    document.querySelectorAll(`input[name="${name}"]`).forEach((input) => {
        input.addEventListener('change', () => show(input));
        if (input.checked) show(input);
    });
}

/**
 * Paints the phones in the chosen colour and names it.
 * @param {HTMLInputElement} input - The chosen colour.
 */
function showColour(input) {
    root.dataset.colour = input.value;
    colourNames.forEach((name) => {
        name.textContent = input.parentElement.textContent.trim();
    });
}

/**
 * Marks the chosen model.
 * @param {string} model - Model value.
 */
function markModel(model) {
    const chosen = modelCards.findIndex((card) => card.dataset.model === model);

    modelCards.forEach((card, index) => {
        card.classList.toggle('selected', index === chosen);
        card.querySelector('.choose-model').setAttribute('aria-pressed', index === chosen);
    });
    compareRows.forEach((row) => {
        // The first column holds the names of the features
        [...row.cells].forEach((cell, column) => cell.classList.toggle('selected', column === chosen + 1));
    });
}

/**
 * Fills the buy panel with the chosen model.
 * @param {HTMLInputElement} input - The chosen model.
 */
function showModel(input) {
    buyPanel.name.textContent = input.dataset.name;
    buyPanel.config.textContent = input.dataset.config;
    buyPanel.price.textContent = input.dataset.price;
    buyPanel.phone.setAttribute('href', input.dataset.art);
    buyPanel.message.textContent = '';
    markModel(input.value);
}

/**
 * Chooses a model, as if its radio button had been pressed.
 * @param {string} model - Value of the model's radio button.
 * @returns {HTMLInputElement} The radio button.
 */
function pickModel(model) {
    const input = document.querySelector(`input[name="model"][value="${model}"]`);
    input.checked = true;
    showModel(input);
    return input;
}

/**
 * Picks a model and goes to the buy panel.
 * @param {string} model - Value of the model's radio button.
 */
function chooseModel(model) {
    const input = pickModel(model);
    clearChosenSection();
    buyPanel.section.scrollIntoView();
    input.focus({ preventScroll: true });
}

/**
 * Counts an element's number from its old figure to the new one.
 * @param {HTMLElement} element - Holds `data-from` and `data-to`.
 */
function countUp(element) {
    const from = Number(element.dataset.from);
    const to = Number(element.dataset.to);
    if (root.classList.contains('paused')) {
        element.textContent = to.toLocaleString('en-US');
        return;
    }
    const start = performance.now();

    /**
     * Draws one frame of the count.
     * @param {number} now - Time of the frame.
     */
    function step(now) {
        const progress = Math.min((now - start) / 1200, 1);
        element.textContent = Math.round(from + (to - from) * progress).toLocaleString('en-US');
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

/**
 * Hides an element until scrolled to.
 * @param {HTMLElement} element - Content to fade in.
 */
function prepareReveal(element) {
    const position = [...element.parentElement.children].indexOf(element);
    element.classList.add('reveal');
    element.style.setProperty('--delay', `${Math.min(position, 5) * 0.1}s`);
}

/**
 * Reveals items on screen and starts their counters.
 * @param {IntersectionObserverEntry[]} entries - Elements whose visibility changed.
 */
function onReveal(entries) {
    entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
        if (isIntersecting) target.querySelectorAll('.count').forEach(countUp);
        target.classList.toggle('shown', isIntersecting || boundingClientRect.bottom < window.innerHeight / 2);
    });
}

/**
 * Fills the progress bar.
 * @param {object} metrics - Measurements from `measureScroll`.
 */
function updateProgress(metrics) {
    // Full-screen features make the page taller than the window
    progressBar.style.setProperty('--progress', metrics.scrollY / (metrics.scrollHeight - metrics.viewHeight));
}

/**
 * Progress through a pinned section.
 * @param {{height: number, top: number}} section - Measured height and top.
 * @param {number} viewHeight - Current window height.
 * @returns {number} 0 to 1.
 */
function stuntProgress(section, viewHeight) {
    const distance = section.height - viewHeight;
    const travelled = -section.top;
    return Math.min(Math.max(travelled / distance, 0), 1);
}

/**
 * Shows the current caption.
 * @param {HTMLElement} section - Section with a list of captions.
 * @param {number} progress - From 0 to 1.
 * @param {(value: number) => number} [round] - Rounding between captions.
 */
function showCaption(section, progress, round = Math.floor) {
    const captions = section.querySelectorAll('.captions li');
    const current = Math.min(round(progress * captions.length), captions.length - 1);
    captions.forEach((caption, index) => caption.classList.toggle('current', index === current));
}

/**
 * Turns the phone once as its section is scrolled through.
 * @param {boolean} pinned - Whether it is pinned.
 * @param {object} metrics - Measurements from `measureScroll`.
 */
function updateSpin(pinned, metrics) {
    const turn = pinned ? stuntProgress(metrics.spin, metrics.viewHeight) : 0;
    const wave = Math.sin(turn * Math.PI * 2);
    spinPhone.style.setProperty('--turn', pinned ? `${turn * 360}deg` : '-30deg');
    spinPhone.style.setProperty('--lean', `${wave * 10}deg`);
    // Near 1 only when almost side-on
    spinPhone.style.setProperty('--edge', (Math.abs(wave) ** 12).toFixed(3));
    // Each caption centres on its view
    showCaption(spin, turn, Math.round);
}

/**
 * Separates the phone's layers on scroll.
 * @param {boolean} pinned - Whether it is pinned.
 * @param {object} metrics - Measurements from `measureScroll`.
 */
function updateLayers(pinned, metrics) {
    const open = pinned ? stuntProgress(metrics.inside, metrics.viewHeight) : 0;
    layers.style.setProperty('--spread', pinned ? Math.min(open * 1.3, 1) : 0.5);
    showCaption(inside, open);
}

/**
 * Whether the screen is tall enough for effects.
 * @returns {boolean} True on tall enough screens.
 */
function hasRoom() {
    return window.innerHeight >= 560;
}

/**
 * Pins the two scroll effects where there is room for them.
 * @returns {boolean} Whether they are pinned.
 */
function pinStunts() {
    const pinned = !reduceMotion && room;
    spin.classList.toggle('pinned', pinned);
    inside.classList.toggle('pinned', pinned);
    return pinned;
}

/**
 * Updates everything that depends on scroll.
 */
function onScroll() {
    const pinned = pinStunts();
    const metrics = measureScroll();
    updateSpin(pinned, metrics);
    updateLayers(pinned, metrics);
    updateActiveLink(metrics);
    updateProgress(metrics);
}

/**
 * Refits effects on width changes only.
 */
function onResize() {
    if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        room = hasRoom();
    }
    onScroll();
}

/**
 * Makes one wheel turn move one feature.
 * @param {WheelEvent} event - The turn of the wheel.
 */
function stepFeatures(event) {
    // Left to the browser
    if (event.ctrlKey || !event.deltaY || root.classList.contains('paused')) return;
    // Capped, as trackpads keep sending events
    if (event.timeStamp < wheelBusyUntil) {
        event.preventDefault();
        wheelBusyUntil = Math.min(Math.max(wheelBusyUntil, event.timeStamp + 200), wheelCap);
        return;
    }
    const down = event.deltaY > 0;
    const next = down
        ? features.find((feature) => feature.getBoundingClientRect().top > 1)
        : features.findLast((feature) => feature.getBoundingClientRect().top < -1);
    // Elsewhere the page scrolls as usual
    if (!next || !room || next.offsetHeight > window.innerHeight + 1) return;
    if (Math.abs(next.getBoundingClientRect().top) > window.innerHeight + 1) return;
    event.preventDefault();
    wheelBusyUntil = event.timeStamp + 700;
    wheelCap = event.timeStamp + 1000;
    next.scrollIntoView();
}

/**
 * Leans the hero phones towards the mouse.
 * @param {PointerEvent} event - Movement over the hero.
 */
function leanPhones(event) {
    if (root.classList.contains('paused') || event.pointerType === 'touch') return;
    const box = hero.getBoundingClientRect();
    phonePair.style.setProperty('--tilt-y', `${((event.clientX - box.left) / box.width - 0.5) * 24}deg`);
    phonePair.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - box.top) / box.height) * 16}deg`);
}

/**
 * Stands the hero phones straight again.
 */
function straightenPhones() {
    phonePair.style.removeProperty('--tilt-x');
    phonePair.style.removeProperty('--tilt-y');
}

/**
 * Builds one layer of the phone's depth.
 * @param {number} depth - Depth, 0 at the middle.
 * @returns {HTMLDivElement} The layer.
 */
function createSlice(depth) {
    const slice = document.createElement('div');
    slice.className = 'slice';
    slice.style.setProperty('--z', depth);
    return slice;
}

spinPhone.prepend(...Array.from({ length: 11 }, (_, index) => createSlice(index - 5)));
showTheme();
bindChoice('colour', showColour);
bindChoice('model', showModel);
if (revealItems.length) {
    const revealObserver = new IntersectionObserver(onReveal, { rootMargin: '-80px 0px -40px 0px' });
    revealItems.forEach((element) => {
        prepareReveal(element);
        revealObserver.observe(element);
    });
}

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        clearChosenSection();
        chosenSection = document.querySelector(link.getAttribute('href'));
        closeMenu();
        updateActiveLink(measureScroll());
    });
});
document.querySelector('.navbar-brand').addEventListener('click', () => {
    clearChosenSection();
    closeMenu();
});
motionToggle.addEventListener('click', toggleMotion);
themeToggle.addEventListener('click', toggleTheme);
// Notes keyboard or mouse for the focus ring
document.addEventListener('pointerdown', () => {
    root.dataset.input = 'pointer';
});
document.addEventListener('keydown', () => {
    delete root.dataset.input;
});
// A card click picks its model
modelCards.forEach((card) => {
    card.addEventListener('click', (event) => (event.target.closest('button') ? chooseModel(card.dataset.model) : pickModel(card.dataset.model)));
});
document.getElementById('buy-now').addEventListener('click', () => {
    buyPanel.message.textContent = 'Quillume is a made-up brand, so nothing is for sale.';
});
if (!reduceMotion) {
    hero.addEventListener('pointermove', leanPhones);
    hero.addEventListener('pointerleave', straightenPhones);
    window.addEventListener('wheel', stepFeatures, { passive: false });
}
// Scrolling takes over
['wheel', 'touchmove', 'keydown'].forEach((type) => window.addEventListener(type, clearChosenSection, { passive: true }));
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onResize);
window.addEventListener('scrollend', () => {
    if (chosenSection) arrivedAt = window.scrollY;
});
onScroll();
// Last, so missing Bootstrap breaks nothing else.
if (typeof bootstrap !== 'undefined') reviewSlider = startSlider('review-carousel', 4000);
