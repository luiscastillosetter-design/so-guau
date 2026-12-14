#!/usr/bin/env python3
"""
tint-garments.py - recolor the WHITE garment in model photos, keeping folds and shading.
Generated offline once; the site only serves static webp (no runtime cost, no DB).

Reusable for any store: everything lives in a JSON config.
  py scripts/tint-garments.py scripts/tint-garments.json [--only mujer] [--debug SHEET.jpg] [--sheet SHEET.jpg] [--boxes]

Config keys:
  photos  : dir with <modelo>/<prenda>-<angulo>.jpeg (white garment photos)
  out     : output pattern, e.g. public/modelos/{modelo}/colores/{prenda}-{angulo}-{color}.webp
  cache   : mask cache dir (keep it OUTSIDE the repo)
  width, quality : output webp size/quality
  models, angles : lists
  garments: { "<prenda>": [ {"id":"negro","sample":"public/mockups/FNF.png"} | {"id":"x","hex":"#112233"} | {"id":"blanco","original":true} ] }

Pipeline per photo:
  1. rembg u2net_cloth_seg -> upper-body clothes mask (cached as PNG).
  2. Refine: keep only near-white, low-saturation pixels inside the (slightly dilated)
     cloth mask, so skin, hair and jeans are never tinted; close gaps, fill holes,
     keep the big components, feather the edge.
  3. Recolor in Lab: L_out = L_target + k * (L - L_ref) keeps the folds of the white
     photo (k grows with the target lightness, so black keeps visible folds), a/b = target.
  4. --boxes prints a chest box {cx,cy,w,h} (percent of image) per photo for the front/back.
Needs: pip install "rembg[cpu]" pillow numpy opencv-python-headless scipy
"""
import json, sys, argparse
from pathlib import Path
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

_sess = None
_hsess = None


def person_mask(photo, cache):
    """Person silhouette (u2net_human_seg), so mask growth never leaks into the backdrop."""
    out = cache / (photo.parent.name + "-" + photo.stem + "-person.png")
    if out.exists():
        return np.array(Image.open(out).convert("L"))
    global _hsess
    from rembg import new_session, remove
    if _hsess is None:
        _hsess = new_session("u2net_human_seg")
    m = remove(Image.open(photo).convert("RGB"), session=_hsess, only_mask=True).convert("L")
    cache.mkdir(parents=True, exist_ok=True)
    m.save(out)
    return np.array(m)


def cloth_mask(photo, cache):
    out = cache / (photo.parent.name + "-" + photo.stem + "-cloth.png")
    if out.exists():
        return np.array(Image.open(out).convert("L"))
    global _sess
    from rembg import new_session
    if _sess is None:
        _sess = new_session("u2net_cloth_seg")
    img = Image.open(photo).convert("RGB")
    masks = _sess.predict(img)
    m = masks[0].convert("L").resize(img.size)  # 0 = upper body clothes
    cache.mkdir(parents=True, exist_ok=True)
    m.save(out)
    return np.array(m)


def refine(rgb, cm, pm):
    h, w = cm.shape
    k = max(3, w // 300)
    base = cm > 100
    dil = cv2.dilate(base.astype(np.uint8), np.ones((k, k), np.uint8)) > 0
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    s, v = hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    # garment is white/light gray; folds can get fairly dark but stay unsaturated
    whiteish = (s < 40) & (v > 95)
    m = dil & whiteish
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((k * 3, k * 3), np.uint8))
    m = m > 0
    # shaded fabric at the sides (between arm and torso) picks up warm light from the skin, so
    # it is no longer neutral: trust the cloth model there while it is only mildly saturated
    hue0 = hsv[..., 0].astype(int)
    shade = (cm > 128) & (s < 95) & (v > 45) & ~((hue0 > 90) & (hue0 < 135))
    m |= shade
    # grow into nearby near-neutral white fabric the cloth model missed (sleeves behind
    # hair, side seams). Background here is warm gray (S>=24), fabric is neutral (S<16).
    near = cv2.dilate(base.astype(np.uint8), np.ones((k * 15, k * 15), np.uint8)) > 0
    hue = hsv[..., 0].astype(int)
    jeans = (hue > 90) & (hue < 135) & (s > 18)
    cand = near & (pm > 128) & (s < 30) & (v > 100) & ~jeans
    lab, n = ndi.label(cand)
    if n:
        sizes = ndi.sum(cand, lab, range(1, n + 1))
        keep = [i + 1 for i, sz in enumerate(sizes) if sz > 0.0015 * h * w]
        m |= np.isin(lab, keep)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((k * 2, k * 2), np.uint8)) > 0
    m = ndi.binary_fill_holes(m)
    lab, n = ndi.label(m)
    if n:
        sizes = ndi.sum(m, lab, range(1, n + 1))
        keep = [i + 1 for i, sz in enumerate(sizes) if sz > 0.0015 * h * w]
        m = np.isin(lab, keep)
    # never extend into strongly saturated pixels (skin, jeans) even after closing
    m &= ~((s > 45) & (v < 245) & ~shade)
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), max(1.0, w / 1200))
    return m, a


def hex2rgb(hx):
    hx = hx.lstrip("#")
    return np.array([int(hx[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def sample_color(path):
    im = np.array(Image.open(path).convert("RGBA"))
    h, w = im.shape[:2]
    reg = im[int(h * .45):int(h * .7), int(w * .38):int(w * .62)]
    px = reg[reg[..., 3] > 200][:, :3]
    return np.median(px, axis=0).astype(np.float32)


def to_lab(rgb):
    return cv2.cvtColor((rgb / 255.0).astype(np.float32), cv2.COLOR_RGB2LAB)


def tint(rgb, m, a, target):
    lab = to_lab(rgb.astype(np.float32))
    L = lab[..., 0]
    tl = to_lab(target.reshape(1, 1, 3))[0, 0]
    Lt = float(tl[0])
    Lref = float(np.percentile(L[m], 70))
    k = 0.62 + 0.38 * (Lt / 100.0)
    Lo = Lt + k * (L - Lref)
    Lo = np.clip(Lo, max(1.5, Lt * 0.3), 99)
    scale = np.clip(Lo / max(Lt, 1), 0.6, 1.25)
    out = np.dstack([Lo, tl[1] * scale, tl[2] * scale]).astype(np.float32)
    trgb = cv2.cvtColor(out, cv2.COLOR_LAB2RGB) * 255.0
    a3 = a[..., None]
    return np.clip(rgb * (1 - a3) + trgb * a3, 0, 255).astype(np.uint8)


def chest_box(m, prenda):
    h, w = m.shape
    ys, xs = np.nonzero(m)
    top, bot = ys.min(), ys.max()
    gh = bot - top
    r = int(top + gh * 0.55)
    row = np.nonzero(m[r])[0]
    # torso run containing the median column
    cxr = int(np.median(row))
    l = cxr
    while l > 0 and m[r, l - 1]:
        l -= 1
    rr = cxr
    while rr < w - 1 and m[r, rr + 1]:
        rr += 1
    tw = rr - l
    cx = (l + rr) / 2
    bw = tw * (0.62 if prenda == "franela" else 0.56)
    cy = top + gh * (0.36 if prenda == "franela" else 0.40)
    return {"cx": round(cx / w * 100, 1), "cy": round(cy / h * 100, 1),
            "w": round(bw / w * 100, 1), "h": round(bw / h * 100, 1)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("config")
    ap.add_argument("--only", default="")
    ap.add_argument("--debug", default="")
    ap.add_argument("--sheet", default="")
    ap.add_argument("--boxes", action="store_true")
    ap.add_argument("--no-write", action="store_true")
    o = ap.parse_args()
    cfg = json.loads(Path(o.config).read_text(encoding="utf-8"))
    photos, cache = Path(cfg["photos"]), Path(cfg["cache"])
    W, Q = cfg.get("width", 900), cfg.get("quality", 80)
    colors = {}
    for g, lst in cfg["garments"].items():
        for c in lst:
            if c.get("original"):
                c["rgb"] = None
            else:
                c["rgb"] = hex2rgb(c["hex"]) if "hex" in c else sample_color(c["sample"])
                print(g, c["id"], "#%02X%02X%02X" % tuple(int(x) for x in c["rgb"]))
    dbg, sheet, boxes, total, count = [], [], {}, 0, 0
    for mod in cfg["models"]:
        if o.only and o.only != mod:
            continue
        for g, lst in cfg["garments"].items():
            for ang in cfg["angles"]:
                p = photos / mod / f"{g}-{ang}.jpeg"
                rgb = np.array(Image.open(p).convert("RGB"))
                m, a = refine(rgb, cloth_mask(p, cache), person_mask(p, cache))
                if ang in cfg.get("print_angles", ["frente", "espalda"]):
                    boxes[f"{mod}/{g}/{ang}"] = chest_box(m, g)
                if o.debug:
                    ov = rgb.copy()
                    ov[m] = (ov[m] * 0.4 + np.array([255, 0, 0]) * 0.6).astype(np.uint8)
                    dbg.append((f"{mod} {g}-{ang}", Image.fromarray(ov)))
                for c in lst:
                    res = rgb if c["rgb"] is None else tint(rgb, m, a, c["rgb"])
                    im = Image.fromarray(res)
                    im = im.resize((W, round(W * im.height / im.width)), Image.LANCZOS)
                    if o.sheet:
                        sheet.append((f"{mod[0]} {g[0]}-{ang[:2]} {c['id']}", im))
                    if not o.no_write:
                        dst = Path(cfg["out"].format(modelo=mod, prenda=g, angulo=ang, color=c["id"]))
                        dst.parent.mkdir(parents=True, exist_ok=True)
                        im.save(dst, "WEBP", quality=Q, method=6)
                        total += dst.stat().st_size
                        count += 1
    if o.boxes:
        print(json.dumps(boxes, indent=1))
    for path, items, cols, tw in ((o.debug, dbg, 6, 220), (o.sheet, sheet, 11, 150)):
        if not path or not items:
            continue
        th = int(tw * 4 / 3)
        rows = (len(items) + cols - 1) // cols
        from PIL import ImageDraw
        S = Image.new("RGB", (cols * tw, rows * (th + 14)), "white")
        d = ImageDraw.Draw(S)
        for i, (lbl, im) in enumerate(items):
            x, y = (i % cols) * tw, (i // cols) * (th + 14)
            S.paste(im.resize((tw, th)), (x, y))
            d.text((x + 2, y + th), lbl, fill="black")
        S.save(path, quality=85)
    if count:
        print(f"wrote {count} files, {total / 1024:.0f} KB")


if __name__ == "__main__":
    main()
