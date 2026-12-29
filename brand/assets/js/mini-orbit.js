(function () {
  const nodes = document.querySelectorAll('canvas.mini-orbit');
  if (!nodes.length) return;

  const instances = [];
  nodes.forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    instances.push({
      ctx,
      size,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 0.2,
    });
  });

  let dimColor = [242, 240, 236];
  function refreshColor() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    dimColor = isLight ? [23, 20, 15] : [242, 240, 236];
  }
  refreshColor();
  new MutationObserver(refreshColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function animate(timeMs) {
    const t = timeMs / 1000;
    for (const inst of instances) {
      const { ctx, size } = inst;
      const cx = size / 2, cy = size / 2;
      const rx = size * 0.42, ry = size * 0.2;
      const tilt = 0.5;

      ctx.clearRect(0, 0, size, size);

      // orbit ring
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, tilt, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${dimColor[0]},${dimColor[1]},${dimColor[2]},0.25)`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // core
      ctx.beginPath();
      ctx.fillStyle = 'rgba(217,154,78,0.9)';
      ctx.arc(cx, cy, size * 0.09, 0, Math.PI * 2);
      ctx.fill();

      // orbiting planet
      const angle = t * inst.speed + inst.phase;
      const ex = Math.cos(angle) * rx;
      const ey = Math.sin(angle) * ry;
      const px = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt);
      const py = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);

      const glow = ctx.createRadialGradient(px, py, 0, px, py, size * 0.18);
      glow.addColorStop(0, 'rgba(217,154,78,0.7)');
      glow.addColorStop(1, 'rgba(217,154,78,0)');
      ctx.beginPath();
      ctx.fillStyle = glow;
      ctx.arc(px, py, size * 0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = '#e6b077';
      ctx.arc(px, py, size * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    if (innerWidth > 900) __next(instances[0].ctx.canvas, animate);
  }
  requestAnimationFrame(animate);
})();
