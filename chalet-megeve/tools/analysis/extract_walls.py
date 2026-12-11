"""Stap 1 van de plananalyse: muurlichamen per verdieping uit de vectorlagen halen.

Uitvoer: /tmp-scratch json + debugbeeld. Gebruik: python3 tools/analysis/extract_walls.py OUTDIR
"""
import sys, json, math
from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree
from shapely.ops import unary_union
from PIL import Image, ImageDraw
sys.path.insert(0, 'tools/analysis')
from planlib import *

OUT = sys.argv[1]

L_STRUCT = 'Murs extérieurs / refend'
L_CLOIS = 'Murs intérieurs cloisons'
L_ISOL = 'Murs intérieurs isolant'
L_BARD = 'Murs extérieur bardage'


def classify(page_key):
    dr = drawings(page_key)
    struct_fills, clois_gray, clois_white, isol, bard, bard_white = [], [], [], [], [], []
    hatch_mid = []
    for x in dr:
        L = layer_of(x)
        if x['type'] == 'f':
            p = fill_polygon(x)
            if p is None:
                continue
            if L_STRUCT in L:
                struct_fills.append((p, is_gray(x)))
            elif L_CLOIS in L:
                (clois_gray if is_gray(x) else clois_white).append(p)
            elif L_ISOL in L:
                isol.append(p)
            elif L_BARD in L:
                bard.append(p)
        elif x['type'] == 's' and (L_STRUCT in L or L_BARD in L):
            for a, b in segments(x['items']):
                ang = seg_angle(a, b)
                if (35 < ang < 55) or (125 < ang < 145):
                    hatch_mid.append(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))
    tree = STRtree(hatch_mid) if hatch_mid else None
    struct, reveals = [], []
    for p, g in struct_fills:
        n = 0
        if tree is not None:
            idx = tree.query(p, predicate='contains')
            n = len(idx)
        # dichtheid: arcering ~ 1 lijnmidden per 4 pt2 in dik metselwerk
        if g or n >= max(2, p.area / 400):
            struct.append(p)
        else:
            reveals.append(p)
    bard_h = []
    for p in bard:
        n = len(tree.query(p, predicate='contains')) if tree is not None else 0
        bard_h.append((p, n))
    return dict(struct=struct, reveals=reveals, clois=clois_gray, clois_white=clois_white, isol=isol, bard=bard_h)


def main():
    res = {}
    for key in ['RDC', 'R1', 'R2']:
        c = classify(key)
        S = 2.5
        page = doc()[PAGES[key]]
        im = Image.new('RGB', (int(page.rect.width * S), int(page.rect.height * S)), 'white')
        dd = ImageDraw.Draw(im, 'RGBA')

        def draw(p, col):
            if p.geom_type == 'MultiPolygon':
                for g in p.geoms:
                    draw(g, col)
                return
            dd.polygon([(u * S, v * S) for u, v in p.exterior.coords], fill=col, outline=(0, 0, 0, 200))
        for p in c['struct']:
            draw(p, (220, 60, 60, 160))
        for p in c['reveals']:
            draw(p, (255, 200, 0, 200))
        for p in c['isol']:
            draw(p, (60, 60, 230, 140))
        for p in c['clois']:
            draw(p, (80, 160, 80, 200))
        for p in c['clois_white']:
            draw(p, (0, 220, 220, 120))
        for p, n in c['bard']:
            draw(p, (200, 0, 200, 140) if n else (255, 120, 255, 90))
        im.save(f'{OUT}/walls_{key}.png')
        print(key, {k: len(v) for k, v in c.items()})
        res[key] = c
    return res


if __name__ == '__main__':
    main()
