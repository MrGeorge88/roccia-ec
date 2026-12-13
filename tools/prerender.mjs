// Escribe en el HTML el contenido que los selectores pintan con JavaScript,
// para que Google y los buscadores de IA lo lean sin ejecutar scripts.
// Correr después de editar sabores-data.js o los formatos de Eventos/Mayoristas:
//   node tools/prerender.mjs
// Es idempotente: reemplaza lo que está entre los marcadores <!-- pre:... -->.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function load(code) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx.window;
}
const DATA = load(fs.readFileSync(path.join(ROOT, "assets/js/sabores-data.js"), "utf8"));

// Reemplaza el contenido de un elemento (por clase) dentro de una sección, solo la primera vez que aparece.
function fill(sec, cls, html) {
  const re = new RegExp(`(<(\\w+)[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>)([\\s\\S]*?)(</\\2>)`);
  return sec.replace(re, (m, open, tag, _in, close) => open + html + close);
}

function block(name, html) { return `<!-- pre:${name} -->${html}<!-- /pre:${name} -->`; }
function upsert(sec, name, html, beforeClose) {
  const re = new RegExp(`<!-- pre:${name} -->[\\s\\S]*?<!-- /pre:${name} -->`);
  if (re.test(sec)) return sec.replace(re, () => block(name, html));
  return sec.replace(beforeClose, () => `  ${block(name, html)}\n${beforeClose}`);
}

function renderSel(html, id, items, label) {
  const start = html.indexOf(`<section class="sel" id="${id}"`);
  if (start < 0) throw new Error(`no encuentro #${id}`);
  const end = html.indexOf("</section>", start) + "</section>".length;
  let sec = html.slice(start, end);
  const f = items[0];
  // Primer elemento ya escrito (el JS lo reemplaza al cargar)
  sec = fill(sec, "sel-eyebrow", esc(f.group));
  sec = sec.replace(/(<div class="sel-copy"[^>]*>[\s\S]*?<h2[^>]*>)([\s\S]*?)(<\/h2>)/, `$1${esc(f.name)}$3`);
  sec = fill(sec, "sel-phrase", esc(f.phrase));
  if (f.price) sec = fill(sec, "sel-price", esc(f.price));
  if (f.points && /class="sel-points"/.test(sec)) {
    sec = sec.replace(/<ul class="sel-points"( hidden)?>[\s\S]*?<\/ul>/, `<ul class="sel-points">${f.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`);
  }
  // Lista completa para lectores de pantalla y buscadores (el carrusel muestra uno a la vez)
  const lis = items.map((it) => {
    const extra = [it.price, ...(it.points || [])].filter(Boolean).map(esc).join(". ");
    return `<li><strong>${esc(it.name)}</strong> (${esc(it.group)}): ${esc(it.phrase)}${extra ? " " + extra + "." : ""}</li>`;
  }).join("");
  sec = upsert(sec, `lista-${id}`, `<div class="sr-only"><h3>${esc(label)}</h3><ul>${lis}</ul></div>`, "</section>");
  return html.slice(0, start) + sec + html.slice(end);
}

function inlineData(html, name) {
  const m = html.match(new RegExp(`<script>\\s*(window\\.${name}\\s*=[\\s\\S]*?)</script>`));
  if (!m) throw new Error(`no encuentro ${name}`);
  return load(m[1])[name];
}

// JSON-LD: reemplaza o agrega nodos del @graph por @id
function ldUpdate(html, nodes, wrapGraph) {
  const re = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  const m = html.match(re);
  let doc = JSON.parse(m[2]);
  if (!doc["@graph"]) { const { "@context": c, ...rest } = doc; doc = { "@context": c, "@graph": [rest] }; }
  for (const n of nodes) {
    const k = doc["@graph"].findIndex((x) => x["@id"] === n["@id"]);
    if (k >= 0) doc["@graph"][k] = n; else doc["@graph"].push(n);
  }
  const json = JSON.stringify(doc, null, 2);
  return html.replace(re, (_m, a, _b, c) => `${a}\n${json}\n${c}`);
}

const BIZ = { "@id": "https://roccia.ec/#business" };
const VEGAN = "https://schema.org/VeganDiet";

function menuNode() {
  const secs = DATA.ROCCIA_CARTA.map(([fam, list]) => ({
    "@type": "MenuSection", name: fam,
    hasMenuItem: list.map((n) => ({ "@type": "MenuItem", name: n, ...(/vegan/i.test(fam) ? { suitableForDiet: VEGAN } : {}) })),
  }));
  secs.push({
    "@type": "MenuSection", name: "De la casa",
    hasMenuItem: DATA.ROCCIA_CASA.map((c) => ({
      "@type": "MenuItem", name: c.name, description: c.phrase,
      ...(c.price ? { offers: { "@type": "Offer", price: c.price.replace("$", ""), priceCurrency: "USD" } } : {}),
    })),
  });
  return { "@type": "Menu", "@id": "https://roccia.ec/#menu", name: "Menú Roccia", description: "Sabores de gelato artesanal hechos cada día, sin colorantes, y creaciones de la casa. Precios del local; en delivery pueden variar.", hasMenuSection: secs };
}

function servicios(items, base, tipo) {
  return items.map((it) => ({
    "@type": "Service", "@id": `${base}#${it.slug}`, name: it.name, serviceType: tipo,
    description: [it.phrase, ...(it.points || [])].join(" "),
    provider: BIZ, areaServed: "Quito, Cumbayá, Tumbaco y valles cercanos",
    image: `https://roccia.ec/assets/img/${base.endsWith("eventos") ? "eventos" : "mayoristas"}/${it.slug}-1200.webp`,
  }));
}

function write(file, fn) {
  const p = path.join(ROOT, file);
  const before = fs.readFileSync(p, "utf8");
  const after = fn(before);
  if (after !== before) { fs.writeFileSync(p, after); console.log("actualizado", file); } else console.log("sin cambios", file);
}

write("index.html", (h) => {
  h = renderSel(h, "sabores", DATA.ROCCIA_SABORES, "Sabores destacados");
  h = renderSel(h, "casa", DATA.ROCCIA_CASA, "De la casa");
  // Carta completa dentro del diálogo
  const carta = DATA.ROCCIA_CARTA.map(([fam, list]) => `<section><h3>${esc(fam)}</h3><ul>${list.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></section>`).join("");
  h = h.replace(/(<div class="carta-grid" id="carta-grid">)[\s\S]*?(<\/div>)/, (_m, a, b) => a + carta + b);
  return ldUpdate(h, [menuNode()]);
});
write("eventos.html", (h) => renderSel(h, "formatos", inlineData(h, "ROCCIA_EVENTOS"), "Formatos para eventos"));
write("mayoristas.html", (h) => {
  const it = inlineData(h, "ROCCIA_MAYORISTAS");
  h = renderSel(h, "formatos", it, "Formatos profesionales");
  return ldUpdate(h, servicios(it, "https://roccia.ec/mayoristas", "Gelato artesanal al por mayor"));
});
