const navLinks = document.querySelectorAll("#nav-bar .nav-link");
const menu = document.getElementById("nav-bar");
const sections = document.querySelectorAll("main > section");

// Highlight the nav link for the section on screen
function updateActiveLink() {
  let current = sections[0];
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= window.innerHeight / 3) {
      current = section;
    }
  });
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
    current = sections[sections.length - 1];
  }

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === "#" + current.id;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
updateActiveLink();

// Close the menu on small screens after choosing a link
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (menu.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });
});

// Create the carousel up front so swiping works; slides only change on request
new bootstrap.Carousel(document.getElementById("feature-carousel"), { interval: false });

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

document.getElementById("buy-now").addEventListener("click", () => {
  document.getElementById("buy-message").textContent = "Quillume is a made-up brand, so nothing is for sale.";
});

// Fade sections in, unless the visitor prefers less motion
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("shown");
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll("[data-reveal]").forEach((element) => {
    element.classList.add("reveal");
    observer.observe(element);
  });
}
