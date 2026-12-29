(function () {
  if (innerWidth <= 900) return;
  const canvas = document.createElement('canvas');
  canvas.id = 'pageStarfield';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width, height;
  let starColor = [242, 240, 236];

  function refreshColor() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    starColor = isLight ? [90, 80, 65] : [242, 240, 236];
  }
  refreshColor();
  new MutationObserver(refreshColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let stars = [];
  function build() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((width * height) / 22000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 0.9 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.25 + Math.random() * 0.35,
    }));
  }
  build();
  window.addEventListener('resize', build);

  function animate(timeMs) {
    const t = timeMs / 1000;
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      const tw = 0.3 + Math.sin(t * s.speed + s.phase) * 0.22;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${starColor[0]},${starColor[1]},${starColor[2]},${(tw * 0.35).toFixed(3)})`;
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
