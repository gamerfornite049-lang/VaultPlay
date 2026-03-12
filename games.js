// fullscreen.js — Opens game in about:blank popup → goes fullscreen
//
// WHY about:blank?
//   Opening a new window at about:blank and writing the game iframe into it
//   means the game URL never appears in the browser's history or address bar.
//   The tab just shows "about:blank". When the user closes it, no trace remains.

let _fsWindow = null;

function openFullscreenGame(game) {
  if (!game || !game.urls || !game.urls.length) return;

  // Close any existing popup
  if (_fsWindow && !_fsWindow.closed) _fsWindow.close();

  // Open a blank popup — this is what shows in history
  _fsWindow = window.open(
    "about:blank",
    "_blank",
    "width=" + screen.width + ",height=" + screen.height +
    ",top=0,left=0,menubar=no,toolbar=no,location=no,status=no,scrollbars=no,resizable=yes"
  );

  if (!_fsWindow) {
    // Popup was blocked — fall back to in-page modal
    console.warn("Popup blocked — using modal instead");
    return false;
  }

  const url = game.urls[0];
  const title = game.title;
  const accent = game.accent || "#00f5ff";

  // Write a self-contained page into the blank window
  _fsWindow.document.open();
  _fsWindow.document.write(`<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>${title}</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  html, body { width:100%; height:100%; background:#000; overflow:hidden; }
  iframe {
    position:fixed; inset:0; width:100%; height:100%;
    border:none; display:block;
  }
  #close-btn {
    position:fixed; top:12px; right:12px; z-index:9999;
    width:36px; height:36px;
    background:rgba(0,0,0,.7); border:1px solid rgba(255,255,255,.2);
    color:#fff; font-size:1.1rem; cursor:pointer; border-radius:6px;
    display:flex; align-items:center; justify-content:center;
    opacity:0; transition:opacity .3s;
    font-family:sans-serif;
  }
  body:hover #close-btn { opacity:1; }
</style>
</head>
<body>
<iframe
  src="${url}"
  allow="gamepad *; autoplay; fullscreen *; pointer-lock *"
  sandbox="allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-presentation allow-scripts allow-same-origin allow-top-navigation-by-user-activation"
  allowfullscreen
></iframe>
<button id="close-btn" onclick="window.close()" title="Close">✕</button>
<script>
  // Request fullscreen on the whole window
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen;
  if (req) req.call(el).catch(() => {});

  // If fullscreen is exited, close the window
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) window.close();
  });
  document.addEventListener('webkitfullscreenchange', () => {
    if (!document.webkitFullscreenElement) window.close();
  });
  // Escape key closes
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') window.close();
  });
<\/script>
</body>
</html>`);
  _fsWindow.document.close();
  return true;
}

function initFullscreen() {
  document.getElementById("btnFullscreen")?.addEventListener("click", () => {
    if (window._currentGame) {
      openFullscreenGame(window._currentGame);
    }
  });
}
