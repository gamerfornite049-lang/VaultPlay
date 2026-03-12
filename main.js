// loader.js — Smart iframe loader with mirror fallback
//
//  1. Load first URL → if done in < MIN_LOAD_MS it's a firewall redirect → skip
//  2. On error or timeout → try next URL
//  3. All URLs exhausted → show failure message

const MIN_LOAD_MS = 800;
const TIMEOUT_MS  = 10000;

let _urlIndex  = 0;
let _loadStart = 0;
let _loadTimer = null;
let _activeGame = null;

function setLoaderStatus(text, type = "loading") {
  const statusEl = document.getElementById("loaderStatus");
  const ringEl   = document.getElementById("loaderRing");
  const hintEl   = document.getElementById("loaderHint");

  if (statusEl) statusEl.textContent = text;

  if (ringEl) {
    ringEl.className = "loader-hex";
    if (type === "trying")  ringEl.classList.add("trying");
    if (type === "blocked") ringEl.classList.add("blocked");
  }

  if (hintEl) hintEl.style.display = type === "blocked" ? "none" : "flex";
}

function tryNextUrl(game) {
  if (_urlIndex >= game.urls.length) {
    setLoaderStatus("COULDN'T LOAD — TRY ANOTHER GAME", "blocked");
    clearTimeout(_loadTimer);
    return;
  }

  const url   = game.urls[_urlIndex];
  const label = _urlIndex === 0
    ? "LOADING..."
    : `TRYING SOURCE ${_urlIndex + 1} / ${game.urls.length}...`;

  setLoaderStatus(label, _urlIndex === 0 ? "loading" : "trying");

  const frame = document.getElementById("gameFrame");
  frame.classList.remove("loaded");
  frame.src = "";

  _loadStart = Date.now();
  clearTimeout(_loadTimer);
  _loadTimer = setTimeout(() => { _urlIndex++; tryNextUrl(game); }, TIMEOUT_MS);

  requestAnimationFrame(() =>
    requestAnimationFrame(() => { frame.src = url; })
  );
}

function handleFrameLoad() {
  const elapsed = Date.now() - _loadStart;
  clearTimeout(_loadTimer);

  if (elapsed < MIN_LOAD_MS) {
    _urlIndex++;
    setLoaderStatus(`SOURCE ${_urlIndex} BLOCKED — SWITCHING...`, "trying");
    setTimeout(() => tryNextUrl(_activeGame), 300);
  } else {
    document.getElementById("stageLoader").style.display = "none";
    document.getElementById("gameFrame").classList.add("loaded");
  }
}

function handleFrameError() {
  clearTimeout(_loadTimer);
  _urlIndex++;
  setLoaderStatus("ERROR — TRYING NEXT SOURCE...", "trying");
  setTimeout(() => tryNextUrl(_activeGame), 300);
}

function startLoader(game) {
  _activeGame = game;
  _urlIndex   = 0;
  clearTimeout(_loadTimer);

  const frame = document.getElementById("gameFrame");
  frame.src = "";
  frame.classList.remove("loaded");
  frame.onload  = handleFrameLoad;
  frame.onerror = handleFrameError;

  document.getElementById("stageLoader").style.display = "flex";
  tryNextUrl(game);
}

function stopLoader() {
  clearTimeout(_loadTimer);
  _activeGame = null;
  const frame = document.getElementById("gameFrame");
  if (frame) {
    frame.onload  = null;
    frame.onerror = null;
    frame.src     = "";
    frame.classList.remove("loaded");
  }
  const loader = document.getElementById("stageLoader");
  if (loader) loader.style.display = "flex";
}
