// carousel.js — Featured games hero carousel

const featuredGames = GAMES.filter(g => g.featured);
let featuredIndex = 0, featuredAutoTimer = null;

function buildCarousel() {
  const track = document.getElementById("featuredTrack");
  const dots  = document.getElementById("featDots");
  if (!track || !dots) return;

  track.innerHTML = featuredGames.map(g => `
    <div class="hero-slide" data-id="${g.id}">
      <div class="hero-slide-bg" style="background:${g.bg}"></div>
      <div class="hero-content">
        <img
          class="hero-img" src="${g.logo}" alt="${g.title}"
          onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
        />
        <div class="hero-img-fallback" style="background:${g.accent}22">${g.fallback||"🎮"}</div>
        <div class="hero-text">
          <div class="hero-eyebrow" style="color:${g.accent}">${g.cat.toUpperCase()} &nbsp;·&nbsp; ★${g.stars}</div>
          <div class="hero-title">${g.title}</div>
          <div class="hero-desc">${g.desc}</div>
        </div>
        <button class="hero-play" data-id="${g.id}"
          style="background:${g.accent}">▶ &nbsp;PLAY</button>
      </div>
    </div>
  `).join("");

  dots.innerHTML = featuredGames.map((_, i) =>
    `<div class="hero-dot${i === 0 ? " active" : ""}" data-i="${i}"></div>`
  ).join("");

  dots.querySelectorAll(".hero-dot").forEach(d =>
    d.addEventListener("click", () => goToSlide(+d.dataset.i))
  );
  track.querySelectorAll(".hero-play").forEach(btn =>
    btn.addEventListener("click", e => {
      e.stopPropagation();
      openModal(GAMES.find(g => g.id === +btn.dataset.id));
    })
  );
  track.querySelectorAll(".hero-slide").forEach(s =>
    s.addEventListener("click", () =>
      openModal(GAMES.find(g => g.id === +s.dataset.id))
    )
  );
}

function goToSlide(i) {
  featuredIndex = (i + featuredGames.length) % featuredGames.length;
  document.getElementById("featuredTrack").style.transform =
    `translateX(-${featuredIndex * 100}%)`;
  document.querySelectorAll(".hero-dot").forEach((d, di) =>
    d.classList.toggle("active", di === featuredIndex)
  );
}

function startCarouselAuto() {
  clearInterval(featuredAutoTimer);
  featuredAutoTimer = setInterval(() => goToSlide(featuredIndex + 1), 5000);
}

function initCarousel() {
  buildCarousel();
  startCarouselAuto();
  document.getElementById("featPrev")?.addEventListener("click", () => { goToSlide(featuredIndex - 1); startCarouselAuto(); });
  document.getElementById("featNext")?.addEventListener("click", () => { goToSlide(featuredIndex + 1); startCarouselAuto(); });
}
