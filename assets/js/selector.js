// Selector de sabores: cada sabor es protagonista, el fondo toma su color y el nombre aparece gigante detrás.
(() => {
  const CAF = "#50351c";
  const FL = (window.ROCCIA_SABORES || []).map((f) => ({ ...f, line: f.group }));
  const $ = (s) => document.querySelector(s);
  const root = $("#sabores");
  if (!root) return;
  const q = new URLSearchParams(location.search);
  const reduce = q.has("reducedMotion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches && !reduce;
  const small = innerWidth <= 700 || innerWidth < innerHeight;
  const W = small ? 720 : 1200;
  const photoURL = (f) => `/assets/img/sabores/${f.slug}-${W}.webp`;
  const renderURL = (f) => `/assets/img/sabores/${f.slug}-thumb.webp`;
  const N = FL.length, pad = (n) => String(n).padStart(2, "0");

  const phs = Array.from(root.querySelectorAll(".ph"));
  const nms = Array.from(root.querySelectorAll(".nm"));
  const follow = $("#sel-follow"), thumbs = $("#sel-thumbs");
  const eyebrow = $("#sel-eyebrow"), h2 = $("#sel-h2"), phrase = $("#sel-phrase"), count = $("#sel-count"), live = $("#sel-live");
  const tabsEl = root.querySelector(".sel-tabs");
  const GROUPS = [...new Set(FL.map((f) => f.group))];
  const tabs = GROUPS.map((g) => { const b = document.createElement("button"); b.type = "button"; b.className = "tab"; b.dataset.line = g; b.textContent = g; tabsEl.append(b); return b; });

  // Miniaturas (los renders reales)
  const thumbEls = FL.map((f, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "thumb" + (i && f.group !== FL[i - 1].group ? " first-c" : "");
    b.setAttribute("aria-label", `${f.name}, ${f.group}`);
    const im = document.createElement("img"); im.dataset.src = renderURL(f); im.alt = ""; im.decoding = "async";
    b.append(im); b.addEventListener("click", () => go(i, i > idx ? 1 : -1));
    thumbs.append(b); return b;
  });

  const loadThumbs = () => { thumbs.querySelectorAll("img[data-src]").forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); }); };
  if ("IntersectionObserver" in window) { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { loadThumbs(); io.disconnect(); } }, { rootMargin: "100% 0px" }); io.observe(root); } else loadThumbs();
  // Fotos: se usa la de estudio y, si aún no existe, el render real
  const warm = new Set();
  function preload(i) {
    i = (i + N) % N; if (warm.has(i)) return; warm.add(i);
    const f = FL[i], im = new Image(); im.onerror = () => { im.onerror = null; im.src = renderURL(f); }; im.src = photoURL(f);
  }
  function setPhoto(img, f) {
    img.onerror = () => { img.onerror = null; img.src = renderURL(f); };
    img.alt = ""; img.src = photoURL(f);
  }
  function fitName(name) { // una sola línea, medida para caber en el ancho disponible
    return { text: name, vw: Math.min(small ? 15 : 20, (small ? 92 : 84) / (name.length * .6)) };
  }

  const NO = small ? .16 : .1;
  let idx = -1, slot = 0, nslot = 0;
  const EASE = "cubic-bezier(.22,.7,.2,1)";
  function render(i, dir, first) {
    const f = FL[i], isC = f.group === "Edición limitada";
    const rs = document.documentElement.style;
    rs.setProperty("--sel-bg", f.bg); rs.setProperty("--sel-fg", f.fg); document.documentElement.dataset.selfg = f.fg === CAF ? "dark" : "light";
    root.classList.toggle("limitada", isC);
    // texto
    eyebrow.textContent = f.group + (f.group === "Frutales" ? " · veganos" : "");
    h2.textContent = f.name; phrase.textContent = f.phrase; count.textContent = `${pad(i + 1)} / ${N}`;
    live.textContent = `${f.name}, ${f.group}. ${i + 1} de ${N}.`;
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.line === f.line)));
    thumbEls.forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const tb = thumbEls[i]; thumbs.scrollTo({ left: tb.offsetLeft - (thumbs.clientWidth - 50) / 2, behavior: first || reduce ? "auto" : "smooth" });
    // nombre gigante
    const nm = fitName(f.name), inn = nms[nslot ^ 1], out = nms[nslot];
    inn.textContent = nm.text; inn.style.fontSize = nm.vw.toFixed(2) + "vw";
    const dy = reduce ? 0 : 2.5;
    if (first) { inn.style.opacity = String(NO); out.style.opacity = "0"; }
    else {
      inn.animate([{ opacity: 0, transform: `translate(-50%,calc(-50% + ${dy}vh))` }, { opacity: NO, transform: "translate(-50%,-50%)" }], { duration: 600, easing: EASE, fill: "forwards" });
      out.animate([{ opacity: NO, transform: "translate(-50%,-50%)" }, { opacity: 0, transform: `translate(-50%,calc(-50% - ${dy}vh))` }], { duration: 600, easing: EASE, fill: "forwards" });
    }
    nslot ^= 1;
    // foto
    const pin = phs[slot ^ 1], pout = phs[slot];
    setPhoto(pin, f);
    [pin, pout].forEach((p) => p.getAnimations().forEach((a) => a.cancel()));
    if (first) { pin.classList.add("on"); pout.classList.remove("on"); }
    else {
      const d = reduce ? 300 : 650, mv = reduce ? 0 : 14 * dir, rot = reduce ? 0 : 9 * dir;
      pin.classList.add("on");
      pin.animate([{ opacity: 0, transform: `translateX(${mv}vw) rotate(${rot}deg)` }, { opacity: 1, transform: "none" }], { duration: d, easing: EASE, fill: "none" });
      pout.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-mv}vw) rotate(${-rot}deg)` }], { duration: d, easing: EASE, fill: "none" }).onfinish = () => pout.classList.remove("on");
    }
    slot ^= 1;
    preload(i); preload(i + 1); preload(i - 1);
  }
  function go(i, dir) {
    i = ((i % N) + N) % N; if (i === idx) return;
    const d = dir || (i > idx ? 1 : -1);
    const first = idx < 0; idx = i; render(i, d, first);
  }
  const next = () => go(idx + 1, 1), prev = () => go(idx - 1, -1);
  root.querySelector(".next").addEventListener("click", next);
  root.querySelector(".prev").addEventListener("click", prev);
  tabs.forEach((t) => t.addEventListener("click", () => { const k = FL.findIndex((f) => f.line === t.dataset.line); go(k, k > idx ? 1 : -1); }));

  // Teclado (solo con el selector en pantalla y sin diálogo abierto) y swipe
  const inView = () => { const r = root.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; };
  addEventListener("keydown", (e) => {
    if ((e.key !== "ArrowRight" && e.key !== "ArrowLeft") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector("dialog[open]") || !inView()) return;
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
  if (fine) {
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; follow.style.setProperty("--mx", cx.toFixed(1) + "px"); follow.style.setProperty("--my", cy.toFixed(1) + "px"); if (inView() || Math.abs(tx - cx) > .1) requestAnimationFrame(loop); else run = false; };
    root.addEventListener("pointermove", (e) => { const r = root.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 20; ty = ((e.clientY - r.top) / r.height - .5) * 20; if (!run) { run = true; requestAnimationFrame(loop); } }, { passive: true });
  }

  // Estado inicial (?sel=slug para pruebas)
  const want = FL.findIndex((f) => f.slug === q.get("sel"));
  go(want >= 0 ? want : 0, 1);
  window.ROCCIA_SELECTOR = { go, count: N };
})();
