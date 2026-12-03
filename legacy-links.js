// Keep bookmarked links from the original single-page portfolio working.
const previousPages = new Map([
  ["#about", "about.html"],
  ["#projects", "projects.html"],
  ["#connect", "connect.html"],
  ["#contact", "contact.html"],
]);

function openBookmarkedPage() {
  const currentFile = location.pathname.split("/").pop();
  const destination = previousPages.get(location.hash);
  if ((!currentFile || currentFile === "index.html") && destination) {
    location.replace(destination);
  }
}

openBookmarkedPage();
window.addEventListener("hashchange", openBookmarkedPage);
