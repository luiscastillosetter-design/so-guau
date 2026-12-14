#!/usr/bin/env python3
"""
trim-arts.py - crop print arts to their visible content (alpha, and near-white
backgrounds) so object-contain centers the DESIGN, not the file's empty margins.
  py scripts/trim-arts.py public/mockups/artes public/mockups/artes/trim [--max 700] [--quality 85]
Writes <name>.webp. Reusable for any store.
Optional light variants for DARK garments, written as <name>-claro.webp:
  --invert Arte-1        pure one-color ink art: RGB inverted to white (alpha kept)
  --outline Arte-2       art with photos/colors: a white sticker-like border is added around it
Arts not listed need no variant (they print normally on every color).
"""
import sys, argparse
from pathlib import Path
import numpy as np
import cv2
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("dst")
ap.add_argument("--max", type=int, default=700); ap.add_argument("--quality", type=int, default=85)
ap.add_argument("--invert", nargs="*", default=[]); ap.add_argument("--outline", nargs="*", default=[])
ap.add_argument("--border", type=float, default=0.012, help="outline width as a fraction of the art's longest side")
o = ap.parse_args()
dst = Path(o.dst); dst.mkdir(parents=True, exist_ok=True)
for p in sorted(Path(o.src).glob("*.png")):
    im = Image.open(p).convert("RGBA"); a = np.array(im)
    content = (a[..., 3] > 20) & ~((a[..., 0] > 245) & (a[..., 1] > 245) & (a[..., 2] > 245))
    ys, xs = np.nonzero(content)
    pad = int(0.01 * max(im.size))
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 1), min(im.height, ys.max() + pad + 1))
    c = im.crop(box); c.thumbnail((o.max, o.max), Image.LANCZOS)
    out = dst / (p.stem + ".webp"); c.save(out, "WEBP", quality=o.quality, method=6)
    print(out.name, c.size, out.stat().st_size // 1024, "KB")
    if p.stem in o.invert or p.stem in o.outline:
        v = np.array(c)
        if p.stem in o.invert:
            v[..., :3] = 255 - v[..., :3]
            lv = Image.fromarray(v)
        else:
            r = max(2, int(o.border * max(c.size)))
            a = (v[..., 3] > 20).astype(np.uint8)
            pad = r * 2
            a = np.pad(a, pad)
            k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
            halo = cv2.GaussianBlur(cv2.dilate(a, k).astype(np.float32), (0, 0), max(1, r / 3))
            base = np.zeros(a.shape + (4,), np.uint8); base[..., :3] = 255; base[..., 3] = (halo * 255).astype(np.uint8)
            top = Image.fromarray(np.pad(v, ((pad, pad), (pad, pad), (0, 0))))
            lv = Image.alpha_composite(Image.fromarray(base), top)
        lout = dst / (p.stem + "-claro.webp"); lv.save(lout, "WEBP", quality=o.quality, method=6)
        print(lout.name, lv.size, lout.stat().st_size // 1024, "KB")
