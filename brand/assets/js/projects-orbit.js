(() => {
  const big = [...document.querySelectorAll(".projects-grid > .case, .projects-grid > .proj-card")];
  const all = document.querySelectorAll("[data-card]");
  const cnt = document.getElementById("visibleCount"); if (cnt) cnt.textContent = all.length;
  const hero = document.querySelector(".projects-hero");
  if (hero) {
    const rings = [[180, 70, 40], [300, 115, 70], [430, 165, 110], [540, 215, 160]];
    let pl = "", el = "", i = 0;
    rings.forEach(([rx, ry, d], r) => {
      el += `<ellipse cx="550" cy="300" rx="${rx}" ry="${ry}"/>`;
      const per = Math.ceil(all.length / rings.length);
      let g = "";
      for (let k = 0; k < per && i < all.length; k++, i++) {
        const a = (k / per) * Math.PI * 2 + r;
        g += `<circle class="pl" cx="${550 + rx * Math.cos(a)}" cy="${300 + ry * Math.sin(a)}" r="${3 + (r % 2)}"/>`;
      }
      pl += `<g class="spin" style="--d:${d}s">${g}</g>`;
    });
    const o = document.createElement("div"); o.className = "pp-orbits"; o.setAttribute("aria-hidden", "true");
    o.innerHTML = `<svg viewBox="0 0 1100 600"><defs><radialGradient id="ppg"><stop offset="0" stop-color="#fff2d6"/><stop offset="1" stop-color="#e8873a"/></radialGradient></defs>${el}${pl}</svg>`;
    hero.prepend(o);
  }
  if (!big.length) return;
  const rail = document.createElement("nav"); rail.className = "pp-rail"; rail.setAttribute("aria-label", "Featured projects");
  big.forEach((c, k) => {
    if (!c.id) c.id = "p-" + (k + 1);
    const h = c.querySelector("h2"), a = document.createElement("a");
    a.href = "#" + c.id; a.innerHTML = `<span>${(h ? h.textContent : "Project").replace(/[<>&]/g, "")}</span>`;
    rail.appendChild(a);
  });
  document.body.appendChild(rail);
  const dots = [...rail.children], calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ticking = false;
  function frame() {
    ticking = false;
    const vh = innerHeight, wide = innerWidth > 900;
    let cur = -1;
    big.forEach((c, k) => {
      const r = c.getBoundingClientRect();
      if (r.top < vh * .5 && c.dataset.hidden !== "true") cur = k;
      if (!wide || calm) { c.style.removeProperty("--s"); c.style.removeProperty("--b"); return; }
      const nx = big.slice(k + 1).find(n => n.dataset.hidden !== "true");
      if (!nx) { c.style.setProperty("--s", 1); c.style.setProperty("--b", 1); return; }
      const p = Math.min(1, Math.max(0, 1 - (nx.getBoundingClientRect().top - 150) / (vh * .8)));
      c.style.setProperty("--s", (1 - p * .06).toFixed(4));
      c.style.setProperty("--b", (1 - p * .45).toFixed(3));
    });
    dots.forEach((d, k) => d.classList.toggle("on", k === cur));
    const g = document.querySelector(".projects-grid").getBoundingClientRect();
    rail.classList.toggle("on", wide && g.top < vh * .4 && g.bottom > vh * .6);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener("resize", frame);
  frame();
})();
(() => {
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
  document.querySelectorAll("[data-card]").forEach(c => {
    const act = c.querySelector(".proj-actions") || c.querySelector(".proj-sm-body, .proj-body");
    if (!act) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "pp-more"; b.textContent = "View project ↗"; b.dataset.open = "1";
    act.prepend(b);
  });
  let last = null;
  function open(card) {
    last = document.activeElement;
    const imgs = [...card.querySelectorAll("img")].map(i => i.currentSrc || i.src).filter(Boolean);
    (card.dataset.more || "").split(",").filter(Boolean).forEach(u => imgs.push(u));
    const uniq = [...new Set(imgs)];
    const h = card.querySelector("h2,h3"), p = card.querySelector(".proj-body p, .proj-sm-body p, p"), badge = card.querySelector(".proj-badge"), techs = card.querySelector(".proj-techs");
    const url = card.dataset.url;
    const d = document.createElement("div"); d.className = "pd"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", h ? h.textContent : "Project");
    d.innerHTML = `<div class="pd-box"><button class="pd-x" aria-label="Close">✕</button>
      ${uniq.length ? `<div class="pd-strip">${uniq.map((u, k) => `<figure class="wide"><img src="${esc(u)}" alt="${esc((h ? h.textContent : "Project") + " picture " + (k + 1))}" loading="lazy"/></figure>`).join("")}</div>
      ${uniq.length > 1 ? `<div class="pd-nav"><button data-d="-1" aria-label="Previous picture">←</button><button data-d="1" aria-label="Next picture">→</button></div>` : ""}` : ""}
      <div class="pd-body">${badge ? `<span class="proj-badge">${esc(badge.textContent)}</span>` : ""}<h2>${esc(h ? h.textContent : "")}</h2><p>${esc(p ? p.textContent.trim() : "")}</p>
      ${techs ? `<div class="proj-techs">${techs.innerHTML}</div>` : ""}
      <div class="pd-cta">${url ? `<a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener">Visit live site ↗</a>` : ""}<a class="btn btn-outline" href="contact.html">Build something similar →</a></div></div></div>`;
    document.body.appendChild(d); document.documentElement.style.overflow = "hidden";
    d.querySelectorAll(".pd-strip img").forEach(im => { const set = () => { if (im.naturalHeight > im.naturalWidth) im.parentNode.className = "tall"; }; im.complete ? set() : im.addEventListener("load", set); });
    requestAnimationFrame(() => d.classList.add("on"));
    const strip = d.querySelector(".pd-strip");
    const close = () => { d.classList.remove("on"); document.documentElement.style.overflow = ""; setTimeout(() => d.remove(), 300); removeEventListener("keydown", key); last && last.focus && last.focus(); };
    const key = e => { if (e.key === "Escape") close(); if (strip && (e.key === "ArrowRight" || e.key === "ArrowLeft")) strip.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * strip.clientWidth * .8, behavior: "smooth" }); };
    addEventListener("keydown", key);
    d.addEventListener("click", e => {
      if (e.target === d || e.target.closest(".pd-x")) return close();
      const nb = e.target.closest("[data-d]"); if (nb && strip) strip.scrollBy({ left: nb.dataset.d * strip.clientWidth * .8, behavior: "smooth" });
    });
    d.querySelector(".pd-x").focus();
  }
  document.addEventListener("click", e => {
    const card = e.target.closest("[data-card]"); if (!card) return;
    if (e.target.closest("a") || (e.target.closest("button") && !e.target.closest("[data-open]"))) return;
    if (window.parent !== window) return;
    e.preventDefault(); e.stopImmediatePropagation(); open(card);
  }, true);
})();
