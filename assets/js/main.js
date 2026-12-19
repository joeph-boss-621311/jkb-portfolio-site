/* JKB GLOBAL — PORTFOLIO JS */

// ===== THEME TOGGLE =====
const THEME_KEY = 'jkb-theme';
const root = document.documentElement;
function applyTheme(t) {
  root.setAttribute('data-theme', t);
  localStorage.setItem(THEME_KEY, t);
}
const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
applyTheme(savedTheme);
document.querySelectorAll('.theme-toggle').forEach(btn => {
  btn.addEventListener('click', () => applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
});

// ===== NAVBAR =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => { if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50); });

// ===== HAMBURGER =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(l => l.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }));
}

// ===== FADE UP ON SCROLL =====
const obs = new IntersectionObserver(entries => {
  entries.forEach((e, i) => { if (e.isIntersecting) setTimeout(() => e.target.classList.add('visible'), i * 70); });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));

// ===== STAT COUNTERS =====
function countUp(el) {
  const target = parseInt(el.dataset.count);
  const dur = 1800; const start = performance.now();
  const tick = now => {
    const p = Math.min((now - start) / dur, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(e * target);
    if (p < 1) requestAnimationFrame(tick); else el.textContent = target;
  };
  requestAnimationFrame(tick);
}
const statObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.querySelectorAll('[data-count]').forEach(countUp); statObs.unobserve(e.target); } });
}, { threshold: 0.5 });
const hs = document.querySelector('.hero-stats');
if (hs) statObs.observe(hs);

// ===== SKILL GAUGES =====
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gaugeObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    gaugeObs.unobserve(e.target);
    e.target.querySelectorAll('.gauge').forEach(g => {
      g.classList.add('is-in');
      const b = g.querySelector('.g-val b');
      if (!b) return;
      const target = parseInt(g.style.getPropertyValue('--pct')) || parseInt(b.textContent) || 0;
      if (reduceMotion) { b.textContent = target; return; }
      b.textContent = '0';
      const start = performance.now();
      const tick = now => {
        const p = Math.min((now - start) / 1400, 1);
        b.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });
}, { threshold: 0.3 });
const gp = document.querySelector('.gauge-panel');
if (gp) gaugeObs.observe(gp);

// ===== PROJECT FILTER =====
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project-item').forEach(item => {
      const cats = item.dataset.category || '';
      const show = f === 'all' || cats.includes(f);
      item.style.display = show ? '' : 'none';
      if (show) { item.style.opacity='0'; setTimeout(() => item.style.opacity='1', 50); }
    });
  });
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const t = document.querySelector(link.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ===== FEATURED PROJECTS CAROUSEL =====
(function() {
  const track = document.getElementById('fpTrack');
  const prevBtn = document.getElementById('fpPrev');
  const nextBtn = document.getElementById('fpNext');
  const dotsWrap = document.getElementById('fpDots');
  if (!track || !prevBtn || !nextBtn) return;

  const cards = track.querySelectorAll('.fp-card');
  const total = cards.length;
  let current = 0;

  function getVisible() {
    const w = window.innerWidth;
    if (w >= 1024) return 3;
    if (w >= 600) return 2;
    return 1;
  }

  function maxIndex() {
    return Math.max(0, total - getVisible());
  }

  // Build dots
  function buildDots() {
    dotsWrap.innerHTML = '';
    const steps = maxIndex() + 1;
    for (let i = 0; i < steps; i++) {
      const d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      d.className = 'fp-dot' + (i === current ? ' active' : '');
      d.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(d);
    }
  }

  function goTo(idx) {
    const max = maxIndex();
    current = Math.max(0, Math.min(idx, max));
    const offset = cards[current].offsetLeft - cards[0].offsetLeft;
    track.style.transform = `translateX(-${offset}px)`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= max;
    dotsWrap.querySelectorAll('.fp-dot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Touch/swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 40) dx > 0 ? goTo(current + 1) : goTo(current - 1);
  });

  buildDots();
  goTo(0);
  window.addEventListener('resize', () => { buildDots(); goTo(Math.min(current, maxIndex())); });
})();


// ===== ORBIT STORY (services) =====
(function () {
  const scroller = document.getElementById('osScroller');
  const stage = document.getElementById('osStage');
  if (!scroller || !stage) return;
  const loops = Array.from(stage.querySelectorAll('.os-loop'));
  const panels = Array.from(stage.querySelectorAll('.os-panel'));
  const ghost = stage.querySelector('.os-ghost');
  const N = loops.length;
  let active = -1;

  const pinned = () => getComputedStyle(stage).position === 'sticky';

  function setActive(i) {
    if (i === active) return;
    active = i;
    stage.dataset.active = String(i);
    loops.forEach((l, k) => { l.classList.toggle('is-active', k === i); if (k === i) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
    panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
  }

  function update() {
    if (!pinned()) return;
    const span = scroller.offsetHeight - stage.offsetHeight;
    const progress = span > 0 ? Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / span)) : 0;
    setActive(Math.min(N - 1, Math.floor(progress * N)));
    if (ghost) ghost.style.setProperty('--p', progress.toFixed(3));
  }

  loops.forEach((loop, i) => loop.addEventListener('click', () => {
    if (!pinned()) return;
    const span = scroller.offsetHeight - stage.offsetHeight;
    const top = scroller.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + span * ((i + 0.5) / N), behavior: reduceMotion ? 'auto' : 'smooth' });
  }));

  let ticking = false;
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
  window.addEventListener('resize', () => { measure(); update(); });

  // a planet rides each loop; positions come from the cached loop sizes
  const planets = loops.map(l => l.querySelector('.os-planet'));
  let dims = [];
  function measure() { dims = loops.map(l => ({ a: l.offsetWidth / 2 - 0.5, b: l.offsetHeight / 2 - 0.5 })); }
  function place(t) {
    planets.forEach((pl, k) => {
      if (!pl || !dims[k]) return;
      const th = t * (0.5 + k * 0.07) + k * 1.3;
      pl.style.transform = 'translate(' + (dims[k].a * Math.cos(th)).toFixed(1) + 'px,' + (dims[k].b * Math.sin(th)).toFixed(1) + 'px)';
    });
  }
  measure();
  place(0.6);
  let visible = true, raf = 0;
  function loop(now) { place(now / 1000); raf = visible ? requestAnimationFrame(loop) : 0; }
  if (!reduceMotion) {
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(stage);
    raf = requestAnimationFrame(loop);
  }
  update();
  if (active < 0) { stage.dataset.active = '0'; setActive(0); }
})();
