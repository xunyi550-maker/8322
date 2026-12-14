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

// Animate each group once, as it enters the viewport.
if ("IntersectionObserver" in window && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("entered");
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  document.querySelectorAll(".hero-copy, .about-copy, .gallery, .section-heading, .project-grid article, .connect-grid article, .contact h2")
    .forEach(element => reveal.observe(element));
}

const viewer = document.querySelector(".photo-viewer:not(.support-dialog)");
if (typeof viewer?.showModal === "function") {
  const photo = viewer.querySelector("img");
  const caption = viewer.querySelector("figcaption");

  for (const link of document.querySelectorAll(".photo-zoom")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.alt = link.querySelector("img").alt;
      photo.src = link.href;
      caption.textContent = link.dataset.caption;
      viewer.showModal();
    });
  }

  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
}

const oceanView = document.querySelector(".ocean-view");
if (typeof oceanView?.showModal === "function") {
  const entry = document.querySelector(".ocean-entry");
  const video = oceanView.querySelector("video");
  const sound = oceanView.querySelector(".ocean-sound");

  entry.addEventListener("click", () => {
    oceanView.showModal();
    video.play().catch(() => {
      if (oceanView.open) video.controls = true;
    });
  });

  sound.addEventListener("click", () => {
    video.muted = !video.muted;
    sound.setAttribute("aria-pressed", String(!video.muted));
    sound.textContent = video.muted ? "Sound off" : "Sound on";
  });

  oceanView.addEventListener("close", () => {
    video.pause();
    entry.focus({ preventScroll: true });
  });
}

const supportDialog = document.querySelector(".support-dialog");
document.querySelector(".support-button").addEventListener("click", () => supportDialog.showModal());
supportDialog.addEventListener("click", event => {
  if (event.target === supportDialog) supportDialog.close();
});

const fieldAlbum = document.querySelector(".field-album");
fieldAlbum.addEventListener("toggle", () => {
  if (!fieldAlbum.open) {
    fieldAlbum.querySelectorAll("video").forEach(video => video.pause());
  }
});
