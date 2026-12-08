const header = document.querySelector("header");
const links = [...header.querySelectorAll("nav a")];
const sections = links.map(link => document.querySelector(link.hash));
let pending = false;

function updateNavigation() {
  pending = false;
  const marker = header.getBoundingClientRect().bottom + 24;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.at(-1) :
    sections.findLast(section => section.getBoundingClientRect().top <= marker) ?? sections[0];

  for (const link of links) {
    if (link.hash === "#" + active.id) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

function scheduleUpdate() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(updateNavigation);
  }
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("pageshow", scheduleUpdate);
scheduleUpdate();
