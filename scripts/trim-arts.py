#!/usr/bin/env python3
"""
trim-arts.py - crop print arts to their visible content (alpha, and near-white
backgrounds) so object-contain centers the DESIGN, not the file's empty margins.
  py scripts/trim-arts.py public/mockups/artes public/mockups/artes/trim [--max 700] [--quality 85]
Writes <name>.webp. Reusable for any store.
"""
import sys, argparse
from pathlib import Path
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("dst")
ap.add_argument("--max", type=int, default=700); ap.add_argument("--quality", type=int, default=85)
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
