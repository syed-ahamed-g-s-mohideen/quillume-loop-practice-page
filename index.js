const navLinks = document.querySelectorAll("#nav-bar .nav-link");
const menu = document.getElementById("nav-bar");
const sections = [...navLinks].map((link) => document.querySelector(link.getAttribute("href")));

// Highlight the nav link for the section on screen
function updateActiveLink() {
  let current = null;
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight / 3) {
      current = section;
    }
  });
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
    current = sections[sections.length - 1];
  }

  navLinks.forEach((link) => {
    const isActive = current !== null && link.getAttribute("href") === "#" + current.id;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}


// Close the menu on small screens after choosing a link
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (menu.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });
});

// Sliders
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sliders = [["feature-carousel", 5000], ["review-carousel", 4000]].map(([id, time]) => {
  const slider = new bootstrap.Carousel(document.getElementById(id), { interval: reduceMotion ? false : time, pause: false });
  if (!reduceMotion) slider.cycle();
  return slider;
});

// Pause or resume everything that moves
const motionToggle = document.getElementById("motion-toggle");
motionToggle.addEventListener("click", () => {
  const paused = document.documentElement.classList.toggle("paused");
  motionToggle.setAttribute("aria-pressed", paused);
  motionToggle.textContent = paused ? "Play motion" : "Pause motion";
  sliders.forEach((slider) => (paused ? slider.pause() : slider.cycle()));

  // Restart the slide progress bar so it matches the slider timer
  const dot = document.querySelector("#feature-carousel .carousel-indicators .active");
  if (!paused) {
    dot.classList.remove("active");
    void dot.offsetWidth;
    dot.classList.add("active");
  }
});

// Colour picker
function setColour(input) {
  document.documentElement.dataset.colour = input.value;
  document.querySelectorAll(".colour-name").forEach((name) => {
    name.textContent = input.parentElement.textContent.trim();
  });
}

document.querySelectorAll('input[name="colour"]').forEach((input) => {
  input.addEventListener("change", () => setColour(input));
});
setColour(document.querySelector('input[name="colour"]:checked'));

// Model choice in the buy panel
function setModel(input) {
  document.getElementById("buy-name").textContent = input.dataset.name;
  document.getElementById("buy-config").textContent = input.dataset.config;
  document.getElementById("buy-price").textContent = input.dataset.price;
  document.getElementById("buy-phone").setAttribute("href", input.dataset.art);
  document.getElementById("buy-message").textContent = "";
}

document.querySelectorAll('input[name="model"]').forEach((input) => {
  input.addEventListener("change", () => setModel(input));
});
setModel(document.querySelector('input[name="model"]:checked'));

document.querySelectorAll(".choose-model").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(`input[name="model"][value="${button.dataset.model}"]`);
    input.checked = true;
    setModel(input);
    document.getElementById("pricing").scrollIntoView();
    input.focus({ preventScroll: true });
  });
});

document.getElementById("buy-now").addEventListener("click", () => {
  document.getElementById("buy-message").textContent = "Quillume is a made-up brand, so nothing is for sale.";
});

// Count from the old figure to the new one
function countUp(element) {
  const from = Number(element.dataset.from);
  const to = Number(element.dataset.to);
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / 1200, 1);
    element.textContent = Math.round(from + (to - from) * progress).toLocaleString("en-US");
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Fade pieces in and out, unless the visitor prefers less motion
const revealItems = reduceMotion ? [] : document.querySelectorAll("[data-reveal]");

revealItems.forEach((element) => {
  element.classList.add("reveal");
  // Neighbours appear one after another
  const position = [...element.parentElement.children].indexOf(element);
  element.style.setProperty("--delay", `${Math.min(position, 5) * 0.1}s`);
});

// Position in the page, ignoring the animation's own movement
function pageTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

function updateReveal() {
  const viewTop = window.scrollY + 80;
  const viewBottom = window.scrollY + window.innerHeight - 40;
  const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;

  revealItems.forEach((element) => {
    const top = pageTop(element);
    const visible = top + element.offsetHeight > viewTop && (atEnd || top < viewBottom);
    if (visible && !element.classList.contains("shown")) {
      element.querySelectorAll(".count").forEach(countUp);
    }
    element.classList.toggle("shown", visible);
  });
}

function updateProgress() {
  const distance = document.body.scrollHeight - window.innerHeight;
  const progress = distance > 0 ? window.scrollY / distance : 0;
  document.querySelector(".scroll-progress").style.setProperty("--progress", progress);
}

// How far through a pinned section the page is, from 0 to 1
function stuntProgress(section) {
  const distance = section.offsetHeight - window.innerHeight;
  const travelled = -section.getBoundingClientRect().top;
  return Math.min(Math.max(travelled / distance, 0), 1);
}

function showCaption(section, progress, round = Math.floor) {
  const captions = section.querySelectorAll(".captions li");
  const current = Math.min(round(progress * captions.length), captions.length - 1);
  captions.forEach((caption, index) => caption.classList.toggle("current", index === current));
}

const spin = document.getElementById("spin");
const inside = document.getElementById("inside");

// Scrolling turns the phone once, then pulls its layers apart
function updateStunts() {
  // Short screens, such as a phone held sideways, get the plain sections
  const pin = !reduceMotion && window.innerHeight >= 560;
  spin.classList.toggle("pinned", pin);
  inside.classList.toggle("pinned", pin);

  const turn = pin ? stuntProgress(spin) : 0;
  const phone = document.getElementById("phone-3d");
  phone.style.setProperty("--turn", pin ? `${turn * 360}deg` : "-30deg");
  phone.style.setProperty("--lean", `${Math.sin(turn * Math.PI * 2) * 10}deg`);
  // Close to 1 only when the phone is almost exactly side-on
  phone.style.setProperty("--edge", Math.pow(Math.abs(Math.sin(turn * Math.PI * 2)), 12).toFixed(3));
  // Rounding centres each caption on its view: front, side, back, side
  showCaption(spin, turn, Math.round);

  const open = pin ? stuntProgress(inside) : 0;
  inside.querySelector(".stack").style.setProperty("--spread", pin ? Math.min(open * 1.3, 1) : 0.5);
  showCaption(inside, open);
}

function onScroll() {
  updateStunts();
  updateActiveLink();
  updateReveal();
  updateProgress();
}

if (!reduceMotion) {
  const hero = document.getElementById("home");
  const pair = hero.querySelector(".phone-pair");
  hero.addEventListener("pointermove", (event) => {
    if (document.documentElement.classList.contains("paused") || event.pointerType === "touch") return;
    const box = hero.getBoundingClientRect();
    pair.style.setProperty("--tilt-y", `${((event.clientX - box.left) / box.width - 0.5) * 24}deg`);
    pair.style.setProperty("--tilt-x", `${(0.5 - (event.clientY - box.top) / box.height) * 16}deg`);
  });
  hero.addEventListener("pointerleave", () => {
    pair.style.removeProperty("--tilt-x");
    pair.style.removeProperty("--tilt-y");
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();
