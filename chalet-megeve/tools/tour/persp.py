#!/usr/bin/env python3
"""Rechtlijnig beeld uit een rondkijkband (controle). Gebruik: persp.py band.jpg uit.jpg yaw pitch hfov [w h]"""
import sys, numpy as np
from PIL import Image
BAND = 360.0 * 9 / 21

def persp(im, yaw, pitch, hfov, w=960, h=540):
    a = np.asarray(im).astype(np.float32)
    H, W = a.shape[:2]
    f = (w / 2) / np.tan(np.radians(hfov) / 2)
    xs = (np.arange(w) + 0.5 - w / 2) / f
    ys = (h / 2 - np.arange(h) - 0.5) / f
    xx, yy = np.meshgrid(xs, ys)
    y0, p0 = np.radians(yaw), np.radians(pitch)
    fw = np.array([np.sin(y0) * np.cos(p0), np.sin(p0), -np.cos(y0) * np.cos(p0)])
    rt = np.array([np.cos(y0), 0, np.sin(y0)])
    up = np.cross(rt, fw)
    d = fw[None, None] + xx[..., None] * rt + yy[..., None] * up
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    u = (np.arctan2(d[..., 0], -d[..., 2]) / (2 * np.pi)) % 1.0
    v = np.clip(0.5 - np.arcsin(d[..., 1]) / np.radians(BAND), 0, 1)
    px = np.clip((u * W).astype(int), 0, W - 1); py = np.clip((v * H).astype(int), 0, H - 1)
    return Image.fromarray(a[py, px].astype(np.uint8))

if __name__ == '__main__':
    im = Image.open(sys.argv[1]).convert('RGB')
    w, h = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (960, 540)
    persp(im, float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), w, h).save(sys.argv[2], quality=85)
