#!/usr/bin/env python3
"""Zet een kubusstrook (6 x S pixels: px, nx, py, ny, pz, nz) om naar een rondkijkband.

De band is een equirectangulaire projectie van 360 graden breed en 360 / 21 * 9 = 154,3 graden hoog (21:9).
Kolom 0 kijkt naar -z (boven op het plan, NE) en de hoek loopt met de klok mee naar +x, van boven gezien.

Gebruik: python3 tools/tour/equirect.py <strook.jpg> <uit.jpg> [breedte]
"""
import sys
import numpy as np
from PIL import Image

VFOV = 360.0 * 9 / 21

FACES = [((1, 0, 0), (0, 1, 0)), ((-1, 0, 0), (0, 1, 0)), ((0, 1, 0), (0, 0, 1)), ((0, -1, 0), (0, 0, -1)), ((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0))]


def dirs(W, H):
    yaw = (np.arange(W) + 0.5) / W * 2 * np.pi
    pitch = (0.5 - (np.arange(H) + 0.5) / H) * np.radians(VFOV)
    yy, pp = np.meshgrid(yaw, pitch)
    return np.stack([np.sin(yy) * np.cos(pp), np.sin(pp), -np.cos(yy) * np.cos(pp)], -1)


def convert(src, dst, W=3360):
    strip = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    S = strip.shape[0]
    H = int(round(W * 9 / 21 / 2) * 2)
    d = dirs(W, H)
    out = np.zeros((H, W, 3), np.float32)
    ax = np.abs(d)
    for i, (f, u) in enumerate(FACES):
        f = np.array(f, np.float32); u = np.array(u, np.float32)
        r = np.cross(f, u)
        df = d @ f
        m = (df > 0) & (df >= ax.max(-1) - 1e-6)
        x = (d @ r) / np.where(df > 0, df, 1)
        y = (d @ u) / np.where(df > 0, df, 1)
        px = (x + 1) / 2 * S - 0.5
        py = (1 - y) / 2 * S - 0.5
        x0 = np.clip(np.floor(px).astype(int), 0, S - 1); x1 = np.clip(x0 + 1, 0, S - 1)
        y0 = np.clip(np.floor(py).astype(int), 0, S - 1); y1 = np.clip(y0 + 1, 0, S - 1)
        fx = np.clip(px - x0, 0, 1)[..., None]; fy = np.clip(py - y0, 0, 1)[..., None]
        face = strip[:, i * S:(i + 1) * S]
        v = (face[y0, x0] * (1 - fx) + face[y0, x1] * fx) * (1 - fy) + (face[y1, x0] * (1 - fx) + face[y1, x1] * fx) * fy
        out[m] = v[m]
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(dst, quality=92)
    return W, H


if __name__ == '__main__':
    print(convert(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 3360))
