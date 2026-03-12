// grid.js — Game grid, filtering, sorting, sidebar counts

let activeCategory = "all";
let searchQuery    = "";
let sortMode       = "default";

const CAT_LABELS = {
  all:"ALL GAMES", action:"ACTION", arcade:"ARCADE", puzzle:"PUZZLE",
  strategy:"STRATEGY", sandbox:"SANDBOX", casual:"CASUAL",
  fighting:"FIGHTING", sports:"SPORTS", racing:"RACING",
};

function getFilteredGames() {
  let list = GAMES.filter(g => {
    const mc = activeCategory === "all" || g.cat === activeCategory;
    const q  = searchQuery.toLowerCase();
    const mq = !q || g.title.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q);
    return mc && mq;
  });
  if (sortMode === "az")     list = [...list].sort((a,b) => a.title.localeCompare(b.title));
  if (sortMode === "rating") list = [...list].sort((a,b) => b.stars - a.stars);
  return list;
}

function renderGrid() {
  const grid  = document.getElementById("gameGrid");
  const noRes = document.getElementById("noResults");
  const list  = getFilteredGames();

  if (!list.length) { grid.innerHTML = ""; noRes.classList.remove("hidden"); return; }
  noRes.classList.add("hidden");

  grid.innerHTML = list.map((g, i) => `
    <div class="game-card" data-id="${g.id}"
      style="--card-accent:${g.accent};--card-shadow:${g.accent}28;animation-delay:${Math.min(i*.035,.45)}s">
      <div class="card-thumb" style="background:${g.bg}">
        <div class="card-thumb-bg">
          <img src="${g.logo}" alt="" loading="lazy" onerror="this.style.display='none'"/>
        </div>
        <div class="card-logo-wrap">
          <img class="card-logo" src="${g.logo}" alt="${g.title}" loading="lazy"
            onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
          <div class="card-logo-fallback" style="background:${g.accent}22">${g.fallback||"🎮"}</div>
        </div>
        <div class="card-play-overlay">
          <div class="play-hex">▶</div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-top-row">
          <span class="card-cat cat-${g.cat}">${g.cat}</span>
          <span class="card-stars">${"★".repeat(g.stars)}${"☆".repeat(5-g.stars)}</span>
        </div>
        <div class="card-title">${g.title}</div>
        <div class="card-desc">${g.desc}</div>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll(".game-card").forEach(c =>
    c.addEventListener("click", () => openModal(GAMES.find(g => g.id === +c.dataset.id)))
  );
}

function updateSidebarCounts() {
  Object.keys(CAT_LABELS).forEach(cat => {
    const el = document.getElementById(`count-${cat}`);
    if (el) el.textContent = cat === "all" ? GAMES.length : GAMES.filter(g => g.cat === cat).length;
  });
  const t = document.getElementById("total-count");
  if (t) t.textContent = GAMES.length;
}

function initGrid() {
  updateSidebarCounts();
  renderGrid();

  document.querySelectorAll(".nb").forEach(btn =>
    btn.addEventListener("click", () => {
      document.querySelectorAll(".nb").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      document.getElementById("libTitle").textContent = CAT_LABELS[activeCategory] || "ALL GAMES";
      renderGrid();
      document.getElementById("sidebar")?.classList.remove("open");
    })
  );
  document.getElementById("searchInput")?.addEventListener("input", e => {
    searchQuery = e.target.value; renderGrid();
  });
  document.getElementById("sortSelect")?.addEventListener("change", e => {
    sortMode = e.target.value; renderGrid();
  });
  document.getElementById("hamburger")?.addEventListener("click", () =>
    document.getElementById("sidebar")?.classList.toggle("open")
  );
}
