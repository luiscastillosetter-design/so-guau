#!/usr/bin/env python3
"""
cutout-garments.py - remove backgrounds from garment mockups and normalize them
onto one shared transparent canvas (same scale, hook aligned top-center).

Usage (needs: pip install "rembg[cpu]" pillow numpy):
  python scripts/cutout-garments.py INPUT_DIR OUTPUT_DIR \
      [--model birefnet-general] [--width 600] [--height 930] \
      [--margin 24] [--wire 64] [--quality 85] [--matting]

- Reads *.webp/*.png/*.jpg from INPUT_DIR, writes <same name>.webp to OUTPUT_DIR.
- Files are grouped by name without the last "-view" token
  (e.g. hoodie-verde-lado / -frente / -espalda -> group "hoodie-verde").
- ONE global scale is used for every image, so a piece never changes size when it
  turns and all pieces share the same rail scale. Each image is aligned so the
  top of the hook sits at the canvas top-center (x = hook x).
- The photographed hanging wire is erased (it is inconsistent between shots) and a
  clean one is drawn from the canvas top down to the hook arc, so the hook always
  meets the rail. --wire = y of the top of the hook arc on the canvas (px).
- Raw cut-outs (PNG, full size) are cached in OUTPUT_DIR/_raw to re-run fast.
Reusable for any store: only the folder, model and canvas size change.
"""
import argparse, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

EXT = {".webp", ".png", ".jpg", ".jpeg"}


def cut(src, model, matting, raw_dir):
    out = raw_dir / (src.stem + ".png")
    if out.exists():
        return Image.open(out).convert("RGBA")
    from rembg import remove, new_session
    global _sess
    try:
        _sess
    except NameError:
        _sess = new_session(model)
    img = Image.open(src).convert("RGB")
    kw = dict(session=_sess)
    if matting:
        kw.update(alpha_matting=True, alpha_matting_foreground_threshold=240,
                  alpha_matting_background_threshold=10, alpha_matting_erode_size=6)
    res = remove(img, **kw).convert("RGBA")
    res.save(out)
    return res


def clean_alpha(im, lo=12):
    a = np.array(im)
    # kill faint haze, keep soft edges
    al = a[..., 3].astype(np.int32)
    al = np.where(al < lo, 0, al)
    a[..., 3] = al.astype(np.uint8)
    return Image.fromarray(a)


def strip_wire(im, min_w=10):
    """Remove the thin hanging wire above the hook: erase every row above the
    first row whose opaque width is >= min_w px (the top of the hook arc)."""
    a = np.array(im)
    op = a[..., 3] > 128
    widths = op.sum(axis=1)
    rows = np.where(widths >= min_w)[0]
    y0 = int(rows[0]) if len(rows) else 0
    a[: max(0, y0 - 1), :, 3] = 0
    return Image.fromarray(a)


def hook_x(im):
    """Hook apex: opaque pixels of the first rows (the top of the hook arc)."""
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 128)
    top = ys.min()
    sel = xs[ys <= top + 4]
    return int(round(sel.mean())), int(top)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input"); ap.add_argument("output")
    ap.add_argument("--model", default="birefnet-general")
    ap.add_argument("--width", type=int, default=600)
    ap.add_argument("--height", type=int, default=930)
    ap.add_argument("--margin", type=int, default=24)
    ap.add_argument("--wire", type=int, default=64)
    ap.add_argument("--quality", type=int, default=85)
    ap.add_argument("--matting", action="store_true")
    a = ap.parse_args()
    inp, outp = Path(a.input), Path(a.output)
    raw = outp / "_raw"; raw.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in inp.iterdir() if p.suffix.lower() in EXT)
    if not files:
        sys.exit("no images in " + str(inp))

    cuts = {}
    for f in files:
        im = strip_wire(clean_alpha(cut(f, a.model, a.matting, raw)))
        bb = im.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox()
        if not bb:
            print("EMPTY cutout:", f.name); continue
        hx, top = hook_x(im)
        cuts[f.stem] = (im, bb, hx, top)
        print(f.name, "bbox", bb, "hook", hx, top)

    # global extents relative to the hook (left/right of hook x, down from top)
    L = max(hx - bb[0] for _, bb, hx, _ in cuts.values())
    R = max(bb[2] - hx for _, bb, hx, _ in cuts.values())
    H = max(bb[3] - top for _, bb, _, top in cuts.values())
    half = max(L, R)
    s = min((a.width / 2 - a.margin) / half, (a.height - a.wire - a.margin) / H)
    print("global scale", round(s, 3), "half", half, "H", H)

    for name, (im, bb, hx, top) in cuts.items():
        crop = im.crop((bb[0], top, bb[2], bb[3]))
        w, h = max(1, round(crop.width * s)), max(1, round(crop.height * s))
        crop = crop.resize((w, h), Image.LANCZOS)
        canvas = Image.new("RGBA", (a.width, a.height), (0, 0, 0, 0))
        cx = a.width // 2
        ww = max(2, round(a.width / 200))
        ImageDraw.Draw(canvas).rectangle([cx - ww // 2, 0, cx - ww // 2 + ww - 1, a.wire + 6], fill=(138, 144, 150, 255))
        x = round(a.width / 2 - (hx - bb[0]) * s)
        canvas.alpha_composite(crop, (x, a.wire))
        canvas.save(outp / (name + ".webp"), "WEBP", quality=a.quality, method=6)
    print("done", len(cuts))


if __name__ == "__main__":
    main()
