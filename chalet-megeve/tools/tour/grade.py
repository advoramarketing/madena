#!/usr/bin/env python3
"""Neutraliseert de warme zweem van de schemeropname, zodat hout grijs leest en marmer wit (de band is enkel referentie voor vorm en plaats)."""
import sys
import numpy as np
from PIL import Image

def grade(im, sat=0.42, wb=(0.90, 1.0, 1.16), lift=0.82):
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    a = a ** 2.2
    a = a * np.array(wb, np.float32)
    l = (a * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(-1, keepdims=True)
    a = l + (a - l) * sat
    a = np.clip(a, 0, 1) ** (1 / 2.2)
    a = a ** lift
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))

if __name__ == '__main__':
    grade(Image.open(sys.argv[1])).save(sys.argv[2], quality=88)
