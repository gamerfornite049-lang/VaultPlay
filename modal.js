// main.js — Boot sequence
//
// Script load order in index.html:
//   games.js → background.js → carousel.js → grid.js →
//   fullscreen.js → loader.js → modal.js → main.js

document.addEventListener("DOMContentLoaded", () => {
  initBackground();
  initCarousel();
  initGrid();
  initFullscreen();
  initModal();
});
