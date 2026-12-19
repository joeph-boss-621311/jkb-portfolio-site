(() => {
  const URL = "https://umwmjklnhjfjznhbgaey.supabase.co";
  const KEY = "sb_publishable_Ey-qawrJe3yLjUNN-ri27g_Ky08BsuT";
  const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "") || "index";
  const ALLOWED = /^(SPAN|EM|STRONG|B|I|BR|SUP|SUB|SMALL|SVG|PATH|CIRCLE|RECT|LINE|POLYLINE|POLYGON|G|ELLIPSE)$/;

  function clean(html) {
    const t = document.createElement("template");
    t.innerHTML = html;
    t.content.querySelectorAll("*").forEach(el => {
      if (!ALLOWED.test(el.tagName.toUpperCase())) { el.replaceWith(...el.childNodes); return; }
      [...el.attributes].forEach(a => {
        if (/^on/i.test(a.name) || /javascript:/i.test(a.value)) el.removeAttribute(a.name);
      });
    });
    return t.innerHTML;
  }

  function apply(rows) {
    rows.forEach(r => {
      const el = document.querySelector('[data-cms="' + CSS.escape(r.key) + '"]');
      if (!el) return;
      if (r.kind === "img") {
        if (/^https:\/\//.test(r.value)) { el.src = r.value; el.removeAttribute("srcset"); }
      } else el.innerHTML = clean(r.value);
    });
  }

  fetch(URL + "/rest/v1/site_content?select=key,kind,value&page=eq." + page, {
    headers: { apikey: KEY, Authorization: "Bearer " + KEY }
  }).then(r => r.ok ? r.json() : []).then(apply).catch(() => {});

  let editing = false;
  window.addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || e.data.cms !== "edit") return;
    if (editing) return;
    editing = true;
    const st = document.createElement("style");
    st.textContent = "[data-cms]{outline:1px dashed rgba(255,190,90,.55);outline-offset:3px;cursor:text}[data-cms]:focus{outline:2px solid #ffb35a}img[data-cms]{cursor:pointer}";
    document.head.appendChild(st);
    document.addEventListener("click", ev => {
      const el = ev.target.closest("[data-cms]");
      if (!el) return;
      ev.preventDefault(); ev.stopPropagation();
      if (el.tagName === "IMG") { parent.postMessage({ cms: "img", key: el.dataset.cms, page }, location.origin); return; }
      if (el.isContentEditable) return;
      const before = el.innerHTML;
      el.contentEditable = "true"; el.focus();
      el.addEventListener("blur", () => {
        el.contentEditable = "false";
        if (el.innerHTML !== before) parent.postMessage({ cms: "text", key: el.dataset.cms, page, value: clean(el.innerHTML) }, location.origin);
      }, { once: true });
    }, true);
  });
  window.addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || e.data.cms !== "setimg") return;
    const el = document.querySelector('[data-cms="' + CSS.escape(e.data.key) + '"]');
    if (el) el.src = e.data.url;
  });
})();
