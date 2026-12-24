const navLinks = document.querySelectorAll("#nav-bar .nav-link");
const menu = document.getElementById("nav-bar");

// Highlight the nav link that matches the current section
function setActive(hash) {
  const target = hash || "#home";
  // Ignore anchors that are not in the menu, such as the skip link
  if (![...navLinks].some((link) => link.getAttribute("href") === target)) return;

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === target;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setActive(link.getAttribute("href"));
    // Close the menu on small screens
    if (menu.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });
});

window.addEventListener("hashchange", () => setActive(location.hash));
setActive(location.hash);

// Create the carousel up front so swiping works; slides only change on request
new bootstrap.Carousel(document.getElementById("feature-carousel"), { interval: false });

document.getElementById("buy-now").addEventListener("click", () => {
  document.getElementById("buy-message").textContent = "This is a practice page, so nothing is for sale.";
});
