#!/usr/bin/env python3
"""Werkt een klein vlak weg in een rondkijkband (merkletters op toestellen).
Gebruik: retouch.py <band.png> <yaw> <pitch> <hfov> <w> <h> x0,y0,x1,y1 [x0,y0,x1,y1 ...]
De rechthoeken zijn pixels in het rechtlijnige controlebeeld van persp.py met dezelfde yaw, pitch, hfov, w, h."""
import sys, numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
BAND = 360.0 * 9 / 21

def to_uv(x, y, yaw, pitch, hfov, w, h):
    f = (w / 2) / np.tan(np.radians(hfov) / 2)
    xx, yy = (x + 0.5 - w / 2) / f, (h / 2 - y - 0.5) / f
    y0, p0 = np.radians(yaw), np.radians(pitch)
    fw = np.array([np.sin(y0) * np.cos(p0), np.sin(p0), -np.cos(y0) * np.cos(p0)])
    rt = np.array([np.cos(y0), 0, np.sin(y0)]); up = np.cross(rt, fw)
    d = fw + xx * rt + yy * up; d /= np.linalg.norm(d)
    return (np.arctan2(d[0], -d[2]) / (2 * np.pi)) % 1.0, 0.5 - np.arcsin(d[1]) / np.radians(BAND)

def fill(a, x0, y0, x1, y1):
    """Vult het vlak met een vloeiende overgang tussen de vier randen (geen inhoud, enkel de omliggende tint)."""
    h, w = y1 - y0, x1 - x0
    top, bot = a[y0 - 2, x0:x1].astype(np.float32), a[y1 + 1, x0:x1].astype(np.float32)
    lef, rig = a[y0:y1, x0 - 2].astype(np.float32), a[y0:y1, x1 + 1].astype(np.float32)
    ty = (np.arange(h, dtype=np.float32) + 0.5)[:, None, None] / h
    tx = (np.arange(w, dtype=np.float32) + 0.5)[None, :, None] / w
    vert = top[None] * (1 - ty) + bot[None] * ty
    hori = lef[:, None] * (1 - tx) + rig[:, None] * tx
    wv = np.minimum(tx, 1 - tx); wh = np.minimum(ty, 1 - ty)
    out = (vert * wv + hori * wh) / np.maximum(wv + wh, 1e-6)
    a[y0:y1, x0:x1] = np.clip(out, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    path = sys.argv[1]; yaw, pitch, hfov = map(float, sys.argv[2:5]); w, h = int(sys.argv[5]), int(sys.argv[6])
    im = Image.open(path).convert('RGB'); a = np.asarray(im).copy(); H, W = a.shape[:2]
    for r in sys.argv[7:]:
        x0, y0, x1, y1 = map(float, r.split(','))
        pts = [to_uv(x, y, yaw, pitch, hfov, w, h) for x in (x0, (x0 + x1) / 2, x1) for y in (y0, (y0 + y1) / 2, y1)]
        us = [p[0] * W for p in pts]; vs = [p[1] * H for p in pts]
        bx0, bx1, by0, by1 = int(min(us)) - 2, int(max(us)) + 3, int(min(vs)) - 2, int(max(vs)) + 3
        fill(a, bx0, by0, bx1, by1); print('vlak', bx0, by0, bx1, by1)
    Image.fromarray(a).save(path)
