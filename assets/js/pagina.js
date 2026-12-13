// Páginas interiores (Eventos, Mayoristas): cabecera, portada con leve parallax y formularios que abren WhatsApp.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const reduce = new URLSearchParams(location.search).has("reducedMotion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = $("#top"), hero = $(".phero"), heroImg = $(".phero img"), closer = $(".closer");
  const setHdr = () => document.documentElement.style.setProperty("--hdr", top.offsetHeight + "px");
  setHdr(); addEventListener("resize", setHdr);
  top.classList.add("on"); top.removeAttribute("inert");

  function chrome() {
    const hb = top.getBoundingClientRect().bottom;
    const insel = $$(".sel").some((el) => { const r = el.getBoundingClientRect(); return r.top < hb && r.bottom > hb; });
    top.classList.toggle("insel", insel);
    top.classList.toggle("over", !insel && (!hero || hero.getBoundingClientRect().bottom < hb + 10));
    top.classList.toggle("nocta", closer.getBoundingClientRect().top < innerHeight * .85);
    if (!reduce && heroImg) {
      const k = Math.min(1, Math.max(0, scrollY / innerHeight));
      heroImg.style.transform = `translateY(${(k * 18).toFixed(2)}vh) scale(${(1.06 + k * .04).toFixed(4)})`;
    }
  }
  addEventListener("scroll", () => requestAnimationFrame(chrome), { passive: true });
  addEventListener("resize", chrome);
  chrome();

  // Formularios: arman el mensaje y abren WhatsApp con el texto listo
  $$("form[data-wa]").forEach((form) => form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const lines = [form.dataset.wa];
    const seen = {};
    form.querySelectorAll("[name]").forEach((el) => {
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
      const v = (el.value || "").trim(); if (!v) return;
      const k = el.dataset.label || el.name;
      if (seen[k] !== undefined) { lines[seen[k]] += ", " + v; return; }
      seen[k] = lines.length; lines.push(`${k}: ${v}`);
    });
    window.open("https://wa.me/593963997478?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
    const ok = form.querySelector(".form-ok"); if (ok) ok.hidden = false;
  }));
})();
