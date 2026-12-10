// Roccia · portada por escenas (adaptado del parallax de Ritito)
// 3 escenas con capas (scene, mid, near). T1: el pajonal sube y barre. T2: una roca cruza de derecha a izquierda.
// Ganchos de prueba: ?p=0.4 (fija el progreso), ?screenshot=1, ?reducedMotion=1
{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const q = new URLSearchParams(location.search);
  const reduce = q.has("reducedMotion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SHOT = q.has("screenshot");
  const fine = matchMedia("(pointer: fine)").matches && !reduce;

  // Carta completa en el diálogo
  const grid = $("#carta-grid");
  if (grid && !grid.children.length) (window.ROCCIA_CARTA || []).forEach(([fam, list]) => {
    const s = document.createElement("section"), h = document.createElement("h3"), ul = document.createElement("ul");
    h.textContent = fam; list.forEach((n) => { const li = document.createElement("li"); li.textContent = n; ul.append(li); });
    s.append(h, ul); grid.append(s);
  });
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => document.getElementById(b.dataset.open).showModal()));
  $$("[data-jump]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); }));

  // Capas: 1920 o 3840 según pantalla y ahorro de datos
  const LAYERS = window.ROCCIA_LAYERS || {};
  const conn = navigator.connection;
  const portrait = innerWidth < innerHeight;
  document.documentElement.classList.toggle("pt", portrait);
  addEventListener("resize", () => { if ((innerWidth < innerHeight) !== portrait) location.reload(); });
  const size = (innerWidth * (devicePixelRatio || 1) <= 2200 || (conn && conn.saveData)) ? "1920" : "3840";
  const imgs = $$("img[data-layer]");
  const lazy = innerWidth <= 700 || portrait;
  const sceneOf = (img) => { const k = img.dataset.layer; return k === "column" ? 2 : Number(k[1]) - 1; };
  const get = (root, key) => key.split(".").reduce((o, k) => (o ? o[k] : undefined), root);
  const urlOf = (img) => { const n = get(LAYERS, img.dataset.layer); return n && (n[size] || n["1920"] || n["3840"]); };
  let loadedTo = -1;
  function ensure(n) {
    n = Math.min(2, n);
    if (n <= loadedTo) return;
    imgs.forEach((img) => {
      const sc = sceneOf(img);
      if (sc > loadedTo && sc <= n && !img.getAttribute("src")) { const u = urlOf(img); if (u) { img.src = u; if (img.decode) img.decode().catch(() => {}); } }
    });
    loadedTo = n;
  }
  ensure(lazy ? 1 : 2);

  const S = [1, 2, 3].map((i) => {
    const el = document.getElementById("s" + i);
    return { el, scene: el.querySelector(".z-scene"), mid: el.querySelector(".z-mid"), near: el.querySelector(".z-near") };
  });
  const column = $("#column"), cover = $("#cover"), top = $("#top");
  const copies = $$(".copy[data-scene]");

  // Ventanas de la historia en p (0..1): R = reposo de cada escena, T = transiciones
  const R = [[0, .14], [.3, .48], [.64, 1]];
  const T = [[.14, .3], [.48, .64]];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lin = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  let mx = 0, my = 0, tx = 0, ty = 0;
  if (fine) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const showScene = (el, on) => { el.style.visibility = on ? "visible" : "hidden"; };
  const showTop = (el, on) => { el.style.visibility = on ? "visible" : "hidden"; };
  const tf = (el, s) => { if (el) el.style.transform = s; };
  const restLocal = (i, p) => { const [a, b] = R[i]; return clamp((p - a) / (b - a)) - .5; };

  function layers(i, p) {
    const s = S[i], r = reduce ? 0 : restLocal(i, p);
    tf(s.scene, `translate3d(${(-mx * 6).toFixed(1)}px,${(r * -1.5 + -my * 4).toFixed(2)}%,0) scale(1.02)`);
    tf(s.mid, `translate3d(${(mx * 14).toFixed(1)}px,${(r * -4 + my * 6).toFixed(2)}%,0)`);
    tf(s.near, `translate3d(${(mx * 30).toFixed(1)}px,${(r * -8 + my * 10).toFixed(2)}%,0)`);
  }

  function render(p) {
    let cur = 0;
    for (let i = 0; i < 3; i++) if (p >= R[i][0]) cur = i;
    S.forEach((s, i) => {
      showScene(s.el, i === cur); tf(s.el, "none"); s.el.style.clipPath = "none"; s.el.style.zIndex = "";
      layers(i, p);
      if (s.mid) s.mid.style.filter = "none";
    });
    S[0].scene.style.clipPath = "none";
    showTop(column, false);

    // Portada: el logo sube y se desvanece a su propia velocidad
    const c0 = lin(p, .02, .14);
    tf(cover, `translate(-50%,${(-c0 * 30).toFixed(1)}%)`); cover.style.opacity = (1 - c0).toFixed(3);

    // T1: el pajonal (s1.mid) crece desde abajo y sale por arriba como franja; la escena 2 aparece bajo su línea.
    let t = lin(p, ...T[0]);
    if (t > 0 && t < 1) {
      const g = S[0].mid, GT = 71; // borde superior del pasto, % del cuadro
      const sc = 1 + .5 * ease(lin(t, 0, .3)), y = -110 * ease(lin(t, .2, 1));
      const grassTop = 100 - (100 - GT) * sc + y;
      const edge = clamp(grassTop + 18, 0, 100);
      showScene(S[0].el, true); showScene(S[1].el, true);
      g.style.transformOrigin = "50% 100%";
      tf(g, `translate3d(0,${y.toFixed(3)}%,0) scale(${sc.toFixed(3)})`);
      g.style.filter = `blur(${(2 * Math.sin(Math.PI * t)).toFixed(2)}px)`;
      S[0].scene.style.clipPath = `inset(0 0 ${Math.max(0, 100 - edge - 6).toFixed(3)}% 0)`;
      S[1].el.style.clipPath = `inset(${edge.toFixed(3)}% 0 0 0)`;
      const u = ease(lin(t, 0, .6));
      tf(S[0].near, `translate3d(${(u * 110).toFixed(2)}%,${(u * 6).toFixed(2)}%,0)`);
      cover.style.opacity = Math.min(1 - c0, 1 - lin(t, 0, .25)).toFixed(3);
      cur = t < .5 ? 0 : 1;
    } else if (S[0].mid) S[0].mid.style.transformOrigin = "50% 100%";

    // T2: una roca cruza de derecha a izquierda; el laboratorio aparece detrás de ella.
    t = lin(p, ...T[1]);
    if (t > 0 && t < 1) {
      const k = ease(t), x = 100 - k * 200;
      showTop(column, true); showScene(S[1].el, true); showScene(S[2].el, true);
      S[1].el.style.zIndex = "1"; S[2].el.style.zIndex = "2";
      tf(column, `translate3d(${x.toFixed(2)}%,0,0)`);
      S[2].el.style.clipPath = `inset(0 0 0 ${clamp(50 + x, 0, 100).toFixed(2)}%)`;
      cur = k < .5 ? 1 : 2;
    }

    let rest = -1;
    for (let i = 0; i < 3; i++) if (p >= R[i][0] - .005 && p <= R[i][1] + .005) rest = i;
    copies.forEach((c) => c.classList.toggle("on", Number(c.dataset.scene) === rest + 1));
    S.forEach((s, i) => s.el.setAttribute("aria-hidden", i === rest ? "false" : "true"));
    const on = p > .02;
    top.classList.toggle("on", on); on ? top.removeAttribute("inert") : top.setAttribute("inert", "");
    if (lazy) ensure(cur + 1);
  }

  // Retrato: las capas 16:9 se recorren con object-position según la escena
  const FOC = [[.5, .62], [.55, .78], [.55, .8]];
  const frameEl = $("#frame");
  function focus(p) {
    if (p <= R[0][0]) return FOC[0][0];
    for (let i = 0; i < 3; i++) {
      if (p <= R[i][1]) return FOC[i][0] + (FOC[i][1] - FOC[i][0]) * lin(p, R[i][0], R[i][1]);
      if (i < 2 && p < T[i][1]) return FOC[i][1] + (FOC[i + 1][0] - FOC[i][1]) * ease(lin(p, T[i][0], T[i][1]));
    }
    return FOC[2][1];
  }
  const pan = (p) => { if (portrait) frameEl.style.setProperty("--ox", (focus(p) * 100).toFixed(2) + "%"); };

  const track = $("#track");
  const maxScroll = () => Math.max(1, track.offsetHeight - innerHeight);
  const stageEl = $("#stage"), selEl = $("#sabores"), masEl = $("#mas"), closerEl = $(".closer");
  const setHdr = () => document.documentElement.style.setProperty("--hdr", top.offsetHeight + "px");
  setHdr(); addEventListener("resize", setHdr);
  function chrome() {
    const trackH = track.offsetHeight;
    stageEl.style.visibility = scrollY >= trackH ? "hidden" : "";
    const sr = selEl.getBoundingClientRect(), mr = masEl.getBoundingClientRect();
    const hb = top.getBoundingClientRect().bottom;
    // Los textos del selector se apagan justo antes de tocar la cabecera
    const fo = (el) => { if (!el) return; const r = el.getBoundingClientRect(); const rest = r.top - sr.top; const span = Math.max(1, Math.min(48, rest - hb)); const k = clamp((r.top - hb) / span); el.style.opacity = k.toFixed(3); el.style.pointerEvents = k < .1 ? "none" : ""; };
    [...$("#sel-copy").children, $(".sel-kick"), $(".sel-tabs"), $("#sel-thumbs"), ...$$(".sel-arrow")].forEach(fo);
    const insel = $$(".sel").some((el) => { const r = el.getBoundingClientRect(); return r.top < hb && r.bottom > hb; });
    top.classList.toggle("insel", insel);
    top.classList.toggle("veil3", !insel && scrollY / maxScroll() > .55 && scrollY < trackH);
    top.classList.toggle("over", !insel && mr.top < 90);
    top.classList.toggle("nocta", closerEl.getBoundingClientRect().top < innerHeight * .85);
  }

  let target = 0, cp = 0;
  const forced = q.has("p") ? clamp(parseFloat(q.get("p")) || 0) : null;
  if (forced !== null) scrollTo(0, forced * maxScroll());

  function frame() {
    target = forced !== null ? forced : scrollY / maxScroll();
    cp += (SHOT || reduce ? 1 : .14) * (target - cp);
    if (fine) { mx += (tx - mx) * .06; my += (ty - my) * .06; }
    render(cp); pan(cp); chrome();
    if (!SHOT) requestAnimationFrame(frame);
  }

  // Arranque: esperar las capas de la portada (máx. 6 s)
  const boot = $$("#s1 img[data-layer]").filter((i) => i.getAttribute("src"));
  const ready = () => boot.every((i) => i.complete && i.naturalWidth > 0);
  const loader = $("#stage-loader");
  const start = () => {
    if (SHOT) { loader.style.display = "none"; document.documentElement.style.setProperty("scroll-behavior", "auto"); copies.forEach((c) => c.style.transition = "none"); }
    else loader.classList.add("done");
    cp = forced !== null ? forced : scrollY / maxScroll();
    frame();
    if (SHOT) document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { render(cp); pan(cp); chrome(); document.body.id = "screenshot-ready"; })));
  };
  let booted = false;
  const tryBoot = () => { if (!booted && ready()) { booted = true; start(); } };
  boot.forEach((i) => { i.addEventListener("load", tryBoot); i.addEventListener("error", tryBoot); });
  setTimeout(() => { if (!booted) { booted = true; start(); } }, 6000);
  tryBoot();
}
