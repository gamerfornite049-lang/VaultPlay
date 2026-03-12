// background.js — Neon grid + floating particle dots

function initBackground() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H;

  // Particles
  const PARTICLES = Array.from({ length: 55 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - .5) * .0003,
    vy: (Math.random() - .5) * .0003,
    r: Math.random() * 1.4 + .4,
    alpha: Math.random() * .5 + .1,
    color: Math.random() > .5 ? "0,245,255" : "255,0,144",
  }));

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += .005;

    // Big ambient glows
    const glows = [
      { x: .15, y: .3,  r: .35, c: "0,245,255",  a: .04 },
      { x: .85, y: .7,  r: .3,  c: "255,0,144",  a: .035 },
      { x: .5,  y: .55, r: .25, c: "191,95,255", a: .025 },
    ];
    glows.forEach(g => {
      const pulse = g.a + Math.sin(t + g.x * 10) * .008;
      const grad  = ctx.createRadialGradient(g.x*W, g.y*H, 0, g.x*W, g.y*H, g.r * Math.min(W, H));
      grad.addColorStop(0, `rgba(${g.c},${pulse})`);
      grad.addColorStop(1, `rgba(${g.c},0)`);
      ctx.beginPath();
      ctx.arc(g.x * W, g.y * H, g.r * Math.min(W, H), 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    // Particles
    PARTICLES.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
      if (p.y < 0) p.y = 1; if (p.y > 1) p.y = 0;
      const glow = ctx.createRadialGradient(p.x*W, p.y*H, 0, p.x*W, p.y*H, p.r * 8);
      glow.addColorStop(0, `rgba(${p.color},${p.alpha})`);
      glow.addColorStop(1, `rgba(${p.color},0)`);
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r * 8, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha * 2})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
}
