// Selector de productos: cada pieza es protagonista, el fondo toma su color y el nombre aparece gigante detrás.
// Se usa para los sabores, De la casa, los formatos de Eventos y los de Mayoristas.
// Uso: RocciaSelector(sección, items, { dir, tabs, eyebrow, hook })
//   items: [{ slug, name, group, bg, fg, phrase, price?, points?[] }]
//   fotos: /assets/img/<dir>/<slug>-1200.webp, -720.webp y -thumb.webp
(() => {
  const CAF = "#50351c";
  const q = new URLSearchParams(location.search);
  const reduce = q.has("reducedMotion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches && !reduce;
  const small = innerWidth <= 700 || innerWidth < innerHeight;
  const W = small ? 720 : 1200;
  const EASE = "cubic-bezier(.22,.7,.2,1)";
  const pad = (n) => String(n).padStart(2, "0");
  const SELS = (window.ROCCIA_SELS = window.ROCCIA_SELS || []);

  // La cabecera toma el color del selector que tiene debajo
  const rs = document.documentElement.style;
  function paint(f) {
    rs.setProperty("--sel-bg", f.bg); rs.setProperty("--sel-fg", f.fg);
    document.documentElement.dataset.selfg = f.fg === CAF ? "dark" : "light";
  }
  function under() {
    const top = document.getElementById("top");
    const hb = top ? top.getBoundingClientRect().bottom : 80;
    return SELS.find((s) => { const r = s.root.getBoundingClientRect(); return r.top < hb && r.bottom > hb; });
  }
  function sync() { const s = under(); if (s && s.cur) paint(s.cur); }
  addEventListener("scroll", sync, { passive: true });
  window.ROCCIA_SEL_UNDER = under;

  window.RocciaSelector = function (root, items, opt = {}) {
    if (!root || !items || !items.length) return null;
    const dir = opt.dir || "sabores";
    const FL = items.map((f) => ({ ...f, line: f.group }));
    const N = FL.length;
    const $ = (s) => root.querySelector(s);
    const photoURL = (f) => `/assets/img/${dir}/${f.slug}-${W}.webp`;
    const thumbURL = (f) => `/assets/img/${dir}/${f.slug}-thumb.webp`;

    const phs = Array.from(root.querySelectorAll(".ph"));
    const nms = Array.from(root.querySelectorAll(".nm"));
    const follow = $(".sel-follow"), thumbs = $(".sel-thumbs");
    const eyebrow = $(".sel-eyebrow"), h2 = $(".sel-copy h2"), phrase = $(".sel-phrase"), count = $(".sel-count"), live = $(".sel-live");
    const price = $(".sel-price"), points = $(".sel-points");
    const tabsEl = $(".sel-tabs");
    const GROUPS = [...new Set(FL.map((f) => f.group))];
    const tabs = tabsEl && opt.tabs !== false && GROUPS.length > 1 ? GROUPS.map((g) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "tab"; b.dataset.line = g; b.textContent = g; tabsEl.append(b); return b;
    }) : [];
    if (tabsEl && !tabs.length) tabsEl.remove();

    const thumbEls = thumbs ? FL.map((f, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "thumb" + (tabs.length && i && f.group !== FL[i - 1].group ? " first-c" : "");
      b.setAttribute("aria-label", f.name);
      const im = document.createElement("img"); im.dataset.src = thumbURL(f); im.alt = ""; im.decoding = "async";
      b.append(im); b.addEventListener("click", () => go(i, i > idx ? 1 : -1));
      thumbs.append(b); return b;
    }) : [];
    const loadThumbs = () => { root.querySelectorAll("img[data-src]").forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); }); };
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { loadThumbs(); io.disconnect(); } }, { rootMargin: "100% 0px" }); io.observe(root); } else loadThumbs();

    const warm = new Set();
    function preload(i) { i = (i + N) % N; if (warm.has(i)) return; warm.add(i); const im = new Image(); im.src = photoURL(FL[i]); }
    const fitName = (name) => Math.min(small ? 15 : 20, (small ? 92 : 84) / (name.length * .6));

    const NO = small ? .16 : .1;
    let idx = -1, slot = 0, nslot = 0;
    const self = { root, cur: null, go: (i, d) => go(i, d), count: N };
    function render(i, dir, first) {
      const f = FL[i];
      self.cur = f;
      root.style.setProperty("--sel-bg", f.bg); root.style.setProperty("--sel-fg", f.fg);
      root.dataset.fg = f.fg === CAF ? "dark" : "light";
      if (first ? SELS[0] === self : under() === self) paint(f);
      root.classList.toggle("limitada", f.group === "Edición limitada");
      eyebrow.textContent = opt.eyebrow ? opt.eyebrow(f) : f.group;
      h2.textContent = f.name; phrase.textContent = f.phrase;
      if (count) count.textContent = `${pad(i + 1)} / ${pad(N)}`;
      if (price) { price.textContent = f.price || ""; price.hidden = !f.price; }
      if (points) { points.replaceChildren(...(f.points || []).map((t) => { const li = document.createElement("li"); li.textContent = t; return li; })); points.hidden = !(f.points && f.points.length); }
      if (live) live.textContent = `${f.name}. ${i + 1} de ${N}.`;
      tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.line === f.line)));
      thumbEls.forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      const tb = thumbEls[i]; if (tb) thumbs.scrollTo({ left: tb.offsetLeft - (thumbs.clientWidth - 50) / 2, behavior: first || reduce ? "auto" : "smooth" });
      // nombre gigante
      const inn = nms[nslot ^ 1], out = nms[nslot];
      inn.textContent = f.name; inn.style.fontSize = fitName(f.name).toFixed(2) + "vw";
      const dy = reduce ? 0 : 2.5;
      if (first) { inn.style.opacity = String(NO); out.style.opacity = "0"; }
      else {
        inn.animate([{ opacity: 0, transform: `translate(-50%,calc(-50% + ${dy}vh))` }, { opacity: NO, transform: "translate(-50%,-50%)" }], { duration: 600, easing: EASE, fill: "forwards" });
        out.animate([{ opacity: NO, transform: "translate(-50%,-50%)" }, { opacity: 0, transform: `translate(-50%,calc(-50% - ${dy}vh))` }], { duration: 600, easing: EASE, fill: "forwards" });
      }
      nslot ^= 1;
      // foto
      const pin = phs[slot ^ 1], pout = phs[slot];
      pin.alt = f.alt || ""; pin.src = photoURL(f);
      [pin, pout].forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
      if (first) { pin.classList.add("on"); pout.classList.remove("on"); }
      else {
        const d = reduce ? 300 : 650, mv = reduce ? 0 : 14 * dir, rot = reduce ? 0 : 9 * dir;
        pin.classList.add("on");
        pin.animate([{ opacity: 0, transform: `translateX(${mv}vw) rotate(${rot}deg)` }, { opacity: 1, transform: "none" }], { duration: d, easing: EASE, fill: "none" });
        pout.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-mv}vw) rotate(${-rot}deg)` }], { duration: d, easing: EASE, fill: "none" }).onfinish = () => pout.classList.remove("on");
      }
      slot ^= 1;
      preload(i + 1); preload(i - 1);
    }
    function go(i, dir) {
      i = ((i % N) + N) % N; if (i === idx) return;
      const d = dir || (i > idx ? 1 : -1);
      const first = idx < 0; idx = i; render(i, d, first);
    }
    const next = () => go(idx + 1, 1), prev = () => go(idx - 1, -1);
    root.querySelector(".next")?.addEventListener("click", next);
    root.querySelector(".prev")?.addEventListener("click", prev);
    tabs.forEach((t) => t.addEventListener("click", () => { const k = FL.findIndex((f) => f.line === t.dataset.line); go(k, k > idx ? 1 : -1); }));

    // Teclado (solo con este selector en pantalla y sin diálogo abierto) y swipe
    const inView = () => { const r = root.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
    addEventListener("keydown", (e) => {
      if ((e.key !== "ArrowRight" && e.key !== "ArrowLeft") || e.altKey || e.ctrlKey || e.metaKey) return;
      if (document.querySelector("dialog[open]") || !inView() || e.target.closest("input,textarea,select")) return;
      e.preventDefault(); e.key === "ArrowRight" ? next() : prev();
    });
    let sx = 0, sy = 0, st = 0, sid = null;
    root.addEventListener("pointerdown", (e) => { if (e.target.closest("button,a")) return; sx = e.clientX; sy = e.clientY; st = Date.now(); sid = e.pointerId; });
    root.addEventListener("pointerup", (e) => {
      if (sid !== e.pointerId) return; sid = null;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - st < 900) dx < 0 ? next() : prev();
    });
    root.addEventListener("pointercancel", () => { sid = null; });

    // La foto sigue un poco al mouse (±10 px)
    if (fine && follow) {
      let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
      const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; follow.style.setProperty("--mx", cx.toFixed(1) + "px"); follow.style.setProperty("--my", cy.toFixed(1) + "px"); if (inView() || Math.abs(tx - cx) > .1) requestAnimationFrame(loop); else run = false; };
      root.addEventListener("pointermove", (e) => { const r = root.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 20; ty = ((e.clientY - r.top) / r.height - .5) * 20; if (!run) { run = true; requestAnimationFrame(loop); } }, { passive: true });
    }

    SELS.push(self);
    const want = FL.findIndex((f) => f.slug === q.get("sel"));
    go(want >= 0 ? want : 0, 1);
    if (opt.hook) window[opt.hook] = self;
    return self;
  };

  // Arranque automático de los selectores de la página
  const boot = () => {
    const S = document.getElementById("sabores");
    if (S && window.ROCCIA_SABORES) RocciaSelector(S, window.ROCCIA_SABORES, { dir: "sabores-galleta", hook: "ROCCIA_SELECTOR", eyebrow: (f) => f.group + (f.group === "Frutales" ? " · veganos" : "") });
    document.querySelectorAll(".sel[data-items]").forEach((el) => {
      RocciaSelector(el, window[el.dataset.items], { dir: el.dataset.dir, tabs: el.dataset.tabs !== "no", eyebrow: el.dataset.eyebrow ? () => el.dataset.eyebrow : null, hook: el.dataset.hook });
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
