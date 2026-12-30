#!/usr/bin/env python3
"""Genera las imágenes del home por escenas a partir de las generaciones de Nano Banana 3.

Lee tools/imagenes-manifest.json, baja cada PNG (o lo toma de --raw si ya está bajado)
y escribe WebP en assets/img/escenas y assets/img/sabores, más assets/js/layers.js
y assets/img/og-escenas-galleta-arriba.jpg.

Uso:  python3 tools/build_images.py            (baja de la CDN de Higgsfield)
      python3 tools/build_images.py --raw DIR  (usa PNG ya bajados: DIR/<clave>.png)
Solo necesita Pillow.
"""
import argparse, io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ESC = os.path.join(ROOT, "assets/img/escenas")
SAB = os.path.join(ROOT, "assets/img/sabores")

# Vaso de la portada (capa cercana): centro x y alto relativos al cuadro 16:9
NEAR_CX, NEAR_H, NEAR_BOTTOM = .80, .78, 1.06


def fetch(base, name, raw, key):
    if raw:
        p = os.path.join(raw, key + ".png")
        if os.path.exists(p):
            return Image.open(p)
    with urllib.request.urlopen(base + name, timeout=120) as r:
        data = r.read()
    if raw:
        os.makedirs(raw, exist_ok=True)
        open(os.path.join(raw, key + ".png"), "wb").write(data)
    return Image.open(io.BytesIO(data))


def save(im, path, w, q=82):
    h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(path, "WEBP", quality=q, method=6)


def near_layer(cup, W, H):
    """Pone el vaso (recortado a su contenido) en un cuadro 16:9 transparente."""
    cup = cup.convert("RGBA")
    cup = cup.crop(cup.getbbox())
    h = round(H * NEAR_H); w = round(cup.width * h / cup.height)
    cup = cup.resize((w, h), Image.LANCZOS)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.alpha_composite(cup, (round(W * NEAR_CX - w / 2), round(H * NEAR_BOTTOM - h)))
    return out


def producto(im, out, k):
    """Pieza recortada en un lienzo 4:5 transparente: -1200 (960 px), -720 (576 px) y -thumb."""
    im = im.convert("RGBA")
    im = im.crop(im.getbbox())
    cw = max(im.width, round(im.height * .8)); ch = round(cw / .8)
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    canvas.alpha_composite(im, ((cw - im.width) // 2, (ch - im.height) // 2))
    save(canvas, os.path.join(out, f"{k}-1200.webp"), 960)
    save(canvas, os.path.join(out, f"{k}-720.webp"), 576)
    save(canvas, os.path.join(out, f"{k}-thumb.webp"), 120, 78)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", help="carpeta con los PNG originales (se usa como caché)")
    ap.add_argument("--solo", action="store_true", help="solo productos (De la casa, Eventos, Mayoristas) y portadas de páginas")
    a = ap.parse_args()
    m = json.load(open(os.path.join(ROOT, "tools/imagenes-manifest.json")))
    base = m["base"]
    os.makedirs(ESC, exist_ok=True); os.makedirs(SAB, exist_ok=True)

    jobs = [("esc", k, v) for k, v in m["escenas"].items() if not k.endswith(".full") or k == "s1.full"]
    jobs += [("sab", k, v) for k, v in m["sabores"].items()]
    jobs += [("prod", k, v) for k, v in m.get("productos", {}).items()]
    jobs += [("pag", k, v) for k, v in m.get("paginas", {}).items()]
    if a.solo:  # solo productos y portadas de páginas (más rápido)
        jobs = [j for j in jobs if j[0] in ("prod", "pag")]
    with ThreadPoolExecutor(6) as ex:
        imgs = dict(zip([(t, k) for t, k, _ in jobs], ex.map(lambda j: fetch(base, j[2], a.raw, j[1]), jobs)))

    layers = {}
    W, H = 3840, 2160
    for (t, k), im in imgs.items():
        if t != "esc" or k.endswith(".full"):
            continue
        im = im.convert("RGBA") if k != "s1.near" else near_layer(im, W, H)
        if k == "s1.near":  # vaso con la galleta redonda (30-dic-2026): se retocó a mano, no se regenera
            layers.setdefault("s1", {})["near"] = {str(w): f"/assets/img/escenas/d-s1-near-galleta-arriba-{w}.webp" for w in (3840, 1920)}
            continue
        if im.size != (W, H):
            im = im.resize((W, H), Image.LANCZOS)
        if k.endswith(".scene"):
            im = im.convert("RGB")
        name = "d-" + k.replace(".", "-")
        node = {}
        for w in (3840, 1920):
            p = os.path.join(ESC, f"{name}-{w}.webp")
            save(im, p, w, 80 if w == 3840 else 82)
            node[str(w)] = f"/assets/img/escenas/{name}-{w}.webp"
        cur = layers
        parts = k.split(".")
        for part in parts[:-1]:
            cur = cur.setdefault(part, {})
        cur[parts[-1]] = node
        print("escena", k)

    for (t, k), im in imgs.items():
        if t != "sab":
            continue
        producto(im, SAB, k)
        print("sabor", k)

    for (t, k), im in imgs.items():
        if t != "prod":
            continue
        d, slug = k.split("/")
        out = os.path.join(ROOT, "assets/img", d); os.makedirs(out, exist_ok=True)
        producto(im, out, slug)
        print("producto", k)

    pag = os.path.join(ROOT, "assets/img/paginas"); os.makedirs(pag, exist_ok=True)
    for (t, k), im in imgs.items():
        if t != "pag":
            continue
        im = im.convert("RGB").resize((3840, 2160), Image.LANCZOS)
        save(im, os.path.join(pag, f"{k}-3840.webp"), 3840, 78)
        save(im, os.path.join(pag, f"{k}-1920.webp"), 1920, 80)
        og = im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
        og.save(os.path.join(pag, k.replace("-hero", "-og") + ".jpg"), "JPEG", quality=84)
        print("página", k)
    if a.solo:
        print("listo"); return

    js = "// Generado por tools/build_images.py\nwindow.ROCCIA_LAYERS = " + json.dumps(layers, indent=1) + ";\n"
    open(os.path.join(ROOT, "assets/js/layers.js"), "w").write(js)

    # Imagen para compartir: portada con el logo
    full = imgs[("esc", "s1.full")].convert("RGB").resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
    logo = Image.open(os.path.join(ROOT, "assets/img/logo-crema.png")).convert("RGBA")
    lw = 560; logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    full = full.convert("RGBA"); full.alpha_composite(logo, ((1200 - lw) // 2, 70))
    near = Image.open(os.path.join(ESC, "d-s1-near-galleta-arriba-3840.webp")).convert("RGBA").resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652))
    full.alpha_composite(near)
    full.convert("RGB").save(os.path.join(ROOT, "assets/img/og-escenas-galleta-arriba.jpg"), "JPEG", quality=84)
    print("listo")


if __name__ == "__main__":
    sys.exit(main())
