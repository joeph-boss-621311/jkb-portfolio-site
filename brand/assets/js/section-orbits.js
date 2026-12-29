(function () {
  let dimColor = [242, 240, 236];
  function refreshColor() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    dimColor = isLight ? [23, 20, 15] : [242, 240, 236];
  }
  refreshColor();
  new MutationObserver(refreshColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  // ===== SERVICES — orbit rail above the grid =====
  (function servicesRail() {
    const canvas = document.getElementById('servicesOrbitRail');
    const grid = document.querySelector('.services-grid');
    if (!canvas || !grid) return;

    let ctx, w, h, points = [];

    function measure() {
      const s = setupCanvas(canvas);
      ctx = s.ctx; w = s.w; h = s.h;
      const railRect = canvas.getBoundingClientRect();
      // only the first row's cards — later rows repeat the same columns,
      // and the rail is a single strip above the grid, not per-row.
      const cards = grid.querySelectorAll('.service-card:nth-child(-n+3)');
      points = Array.from(cards).map((card) => {
        const r = card.getBoundingClientRect();
        return { x: r.left + r.width / 2 - railRect.left, y: h * 0.6 };
      });
    }
    measure();
    window.addEventListener('resize', measure);

    function draw(timeMs) {
      const t = timeMs / 1000;
      ctx.clearRect(0, 0, w, h);
      if (points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
          const midX = (points[i - 1].x + points[i].x) / 2;
          ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y - 12, midX, points[i].y);
        }
        ctx.strokeStyle = `rgba(217,154,78,0.28)`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        points.forEach((p) => {
          ctx.beginPath();
          ctx.fillStyle = 'rgba(217,154,78,0.6)';
          ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });

        // traveling particle along the rail
        const cycle = (t * 0.18) % 1;
        const seg = cycle * (points.length - 1);
        const i0 = Math.floor(seg);
        const f = seg - i0;
        const a = points[i0], b = points[Math.min(i0 + 1, points.length - 1)];
        const px = a.x + (b.x - a.x) * f;
        const py = a.y + (b.y - a.y) * f - Math.sin(f * Math.PI) * 12;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 10);
        glow.addColorStop(0, 'rgba(255,220,170,0.9)');
        glow.addColorStop(1, 'rgba(255,220,170,0)');
        ctx.beginPath();
        ctx.fillStyle = glow;
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = '#f4dcb8';
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  // ===== PRICING — concentric orbit rings behind the cards =====
  (function pricingRings() {
    const canvas = document.getElementById('pricingOrbitRings');
    const section = document.getElementById('pricing');
    if (!canvas || !section) return;

    let ctx, w, h;
    function measure() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = section.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      w = rect.width; h = rect.height;
    }
    measure();
    window.addEventListener('resize', measure);

    const RINGS = [
      { rx: 0.34, ry: 0.3, speed: 0.35, color: '217,154,78' },
      { rx: 0.44, ry: 0.38, speed: 0.22, color: '150,175,255' },
      { rx: 0.54, ry: 0.46, speed: 0.14, color: '217,154,78' },
    ];

    function draw(timeMs) {
      const t = timeMs / 1000;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.46;

      for (const ring of RINGS) {
        const rx = w * ring.rx, ry = h * ring.ry;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${dimColor[0]},${dimColor[1]},${dimColor[2]},0.08)`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const angle = t * ring.speed;
        const px = cx + Math.cos(angle) * rx;
        const py = cy + Math.sin(angle) * ry;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, 14);
        glow.addColorStop(0, `rgba(${ring.color},0.8)`);
        glow.addColorStop(1, `rgba(${ring.color},0)`);
        ctx.beginPath();
        ctx.fillStyle = glow;
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = `rgba(${ring.color},0.95)`;
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  // ===== TESTIMONIALS — connector arcs from spotlight to satellites =====
  (function testimonialConnector() {
    const canvas = document.getElementById('testimonialConnector');
    const wrap = document.querySelector('.testimonials-orbit');
    const spotlight = document.querySelector('.testimonial-spotlight');
    const left = document.querySelector('.testimonial-satellite-left');
    const right = document.querySelector('.testimonial-satellite-right');
    if (!canvas || !wrap || !spotlight || !left || !right) return;

    let ctx, w, h, sp, lp, rp;

    function measure() {
      const s = setupCanvas(canvas);
      ctx = s.ctx; w = s.w; h = s.h;
      const wrapRect = wrap.getBoundingClientRect();
      const rectOf = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - wrapRect.left, y: r.top + r.height / 2 - wrapRect.top };
      };
      sp = rectOf(spotlight);
      lp = rectOf(left);
      rp = rectOf(right);
    }
    measure();
    window.addEventListener('resize', measure);

    function drawArc(p1, p2, t, phaseOffset) {
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2 - 30;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo(midX, midY, p2.x, p2.y);
      ctx.strokeStyle = 'rgba(217,154,78,0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const f = (t * 0.2 + phaseOffset) % 1;
      const x = (1 - f) * (1 - f) * p1.x + 2 * (1 - f) * f * midX + f * f * p2.x;
      const y = (1 - f) * (1 - f) * p1.y + 2 * (1 - f) * f * midY + f * f * p2.y;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 8);
      glow.addColorStop(0, 'rgba(255,220,170,0.9)');
      glow.addColorStop(1, 'rgba(255,220,170,0)');
      ctx.beginPath();
      ctx.fillStyle = glow;
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    function draw(timeMs) {
      const t = timeMs / 1000;
      ctx.clearRect(0, 0, w, h);
      if (sp && lp && rp) {
        drawArc(sp, lp, t, 0);
        drawArc(sp, rp, t, 0.5);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();
})();
