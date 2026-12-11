"""Validatie: teken de bovenaanzichten uit data/chalet.json halftransparant over de originele planpagina's.
Uitvoer: NOTES/validatie/overlay_<plan>.png (en een uitsnede per volume).
"""
import sys, json, math
sys.path.insert(0, 'tools/analysis')
import pymupdf
from PIL import Image, ImageDraw, ImageFont
from planlib import doc, PAGES, PT_TO_M, ORIGIN_PT

D = json.load(open('data/chalet.json'))
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
FONT_S = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 10)


def render(key, x0=-12.8, z0=-7.6, x1=12.8, z1=6.2, ppm=60, out=None):
    page = doc()[PAGES[key]]
    cx0 = x0 / PT_TO_M + ORIGIN_PT[0]; cz0 = z0 / PT_TO_M + ORIGIN_PT[1]
    cx1 = x1 / PT_TO_M + ORIGIN_PT[0]; cz1 = z1 / PT_TO_M + ORIGIN_PT[1]
    zz = ppm * PT_TO_M
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zz, zz), clip=pymupdf.Rect(cx0, cz0, cx1, cz1))
    im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples).convert('RGBA')
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    T = lambda p: ((p[0] - x0) * ppm, (p[1] - z0) * ppm)
    F = next(f for f in D['floors'] if f['id'] == key)
    for z in F['zones']:
        col = (40, 160, 90, 45) if z['type'] not in ('trap', 'vide') else ((60, 120, 255, 55) if z['type'] == 'trap' else (120, 120, 120, 60))
        d.polygon([T(p) for p in z['poly']], fill=col, outline=(20, 120, 60, 200))
    for w in F['walls']:
        col = {'struct': (220, 40, 40, 110), 'lining': (240, 150, 30, 110), 'partition': (200, 40, 200, 110), 'cladding': (150, 90, 30, 110)}[w['kind']]
        d.polygon([T(p) for p in w['outer']], fill=col)
        for h in w['holes']:
            d.polygon([T(p) for p in h], fill=(0, 0, 0, 0))
    for o in F['openings']:
        c, u, wd = o['c'], o['u'], o['width']; n = (-u[1], u[0]); a, b = o['depth']
        pts = [(c[0] + u[0] * s * wd / 2 + n[0] * t, c[1] + u[1] * s * wd / 2 + n[1] * t) for s, t in [(-1, a), (1, a), (1, b), (-1, b)]]
        col = (30, 90, 255, 150) if o['type'] in ('fenetre', 'porte-fenetre', 'baie-coulissante', 'vitrage-fixe') else (0, 170, 220, 150)
        d.polygon([T(p) for p in pts], fill=col, outline=(0, 0, 120, 255))
        ft = o['frame_t']
        d.line([T((c[0] - u[0] * wd / 2 + n[0] * ft, c[1] - u[1] * wd / 2 + n[1] * ft)), T((c[0] + u[0] * wd / 2 + n[0] * ft, c[1] + u[1] * wd / 2 + n[1] * ft))], fill=(0, 0, 80, 255), width=2)
        if o.get('hinge'):
            h = o['hinge']; sw = o['swing']
            d.line([T(h), T((h[0] + sw[0], h[1] + sw[1]))], fill=(0, 0, 80, 200), width=2)
        lab = o.get('code') or ''
        d.text(T((c[0] + n[0] * 0.25, c[1] + n[1] * 0.25)), lab, fill=(0, 0, 120, 255), font=FONT_S)
    for st in D['stairs']:
        if key not in st['floors']:
            continue
        p = st['path']
        d.line([T(q) for q in p], fill=(0, 90, 255, 255), width=3)
        a = p[-1]; b = p[-2]; ang = math.atan2(a[1] - b[1], a[0] - b[0])
        for s in (2.6, -2.6):
            d.line([T(a), T((a[0] - 0.25 * math.cos(ang + s), a[1] - 0.25 * math.sin(ang + s)))], fill=(0, 90, 255, 255), width=3)
    L = D['lift']
    d.polygon([T(p) for p in L['car']], outline=(255, 0, 120, 255), fill=(255, 0, 120, 50))
    for bl in D['balconies']:
        lvl = bl['level']
        on = {'RDC': lvl < 2, 'R1': 2 <= lvl < 4.5, 'R2': lvl >= 4.5}[key]
        if on:
            d.polygon([T(p) for p in bl['poly']], outline=(120, 60, 0, 255), fill=(200, 140, 60, 70))
    if key == 'RDC':
        d.polygon([T(p) for p in D['pool']['poly']], outline=(0, 140, 200, 255), fill=(0, 170, 230, 90))
    if key == 'R2':
        for r in D['roofs']:
            d.line([T(p) for p in r['outline'] + [r['outline'][0]]], fill=(130, 0, 0, 255), width=2)
            d.line([T(p) for p in r['ridge']], fill=(130, 0, 0, 255), width=1)
    for z in F['zones']:
        if z['type'] in ('vide',):
            continue
        xs = [p[0] for p in z['poly']]; zs = [p[1] for p in z['poly']]
        cx, cz = sum(xs) / len(xs), sum(zs) / len(zs)
        txt = z['name'] if z['type'] != 'trap' else ''
        if z.get('area_plan'):
            txt += f"\n{z['area_calc']:.2f} / {z['area_plan']:.2f} m2"
        if txt:
            d.multiline_text(T((cx - 0.6, cz)), txt, fill=(0, 90, 30, 255), font=FONT_S)
    im = Image.alpha_composite(im, ov).convert('RGB')
    dd = ImageDraw.Draw(im)
    dd.text((10, 8), f'{key}: plan (zwart) met chalet.json erover. Rood muren, blauw ramen/deuren, groen zones, blauwe lijn trap', fill=(0, 0, 0), font=FONT)
    im.save(out or f'NOTES/validatie/overlay_{key}.png')
    print(out or f'NOTES/validatie/overlay_{key}.png', im.size)


if __name__ == '__main__':
    for k in ('RDC', 'R1', 'R2'):
        render(k)
