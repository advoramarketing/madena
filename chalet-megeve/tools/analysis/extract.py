"""Plananalyse: haalt uit de vector-pdf per verdieping
- muurlichamen per soort (dragend, isolatievoorzetwand, scheidingswand, bardage)
- openingen (uit raamdagkanten in de dragende muurlaag en uit deurzwaaibogen)
- alle tekstlabels (ramen Fe-xx, deuren PU/PP, ruimtenamen met m2, peilen, annotaties)
- trap-, meubel-, sanitair-, keuken-, haard-, balkon-, dak- en vloerplaatlijnen (als segmenten)
Alles in modelmeters (x naar rechts, z naar beneden op het plan, oorsprong = ORIGIN_PT).

Gebruik: python3 tools/analysis/extract.py   -> schrijft data/extract.json
"""
import sys, json, math, re, collections
sys.path.insert(0, 'tools/analysis')
from planlib import *
from shapely.geometry import Point, Polygon, LineString, box
from shapely.strtree import STRtree
from shapely.ops import unary_union
from shapely import affinity
import numpy as np

L_STRUCT = 'Murs extérieurs / refend'
L_CLOIS = 'Murs intérieurs cloisons'
L_ISOL = 'Murs intérieurs isolant'
L_BARD = 'Murs extérieur bardage'

M = PT_TO_M


def to_m_geom(g):
    return affinity.affine_transform(g, [M, 0, 0, M, -ORIGIN_PT[0] * M, -ORIGIN_PT[1] * M])


def rings(g, nd=3):
    """shapely (multi)polygon -> lijst van {outer, holes} in afgeronde meters."""
    out = []
    geoms = g.geoms if hasattr(g, 'geoms') else [g]
    for p in geoms:
        if p.geom_type != 'Polygon' or p.area < 1e-4:
            continue
        out.append({'outer': [[round(x, nd), round(y, nd)] for x, y in p.exterior.coords[:-1]],
                    'holes': [[[round(x, nd), round(y, nd)] for x, y in r.coords[:-1]] for r in p.interiors]})
    return out


def collect(page_key):
    dr = drawings(page_key)
    struct_fills, clois, clois_white, isol, bard = [], [], [], [], []
    hatch_mid = []
    lines = collections.defaultdict(list)
    for x in dr:
        L = layer_of(x)
        if x['type'] == 'f':
            p = fill_polygon(x)
            if p is None:
                continue
            if L_STRUCT in L:
                struct_fills.append((p, is_gray(x)))
            elif L_CLOIS in L:
                (clois if is_gray(x) else clois_white).append(p)
            elif L_ISOL in L:
                isol.append(p)
            elif L_BARD in L:
                bard.append(p)
        else:
            segs = segments(x['items'])
            if L_STRUCT in L or L_BARD in L:
                for a, b in segs:
                    ang = seg_angle(a, b)
                    if (35 < ang < 55) or (125 < ang < 145):
                        hatch_mid.append(Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2))
            short = L.replace('LVB', '').replace('-', ' ').strip()
            for a, b in segs:
                lines[short].append([*map(lambda v: round(v, 3), to_m(*a)), *map(lambda v: round(v, 3), to_m(*b))])
    tree = STRtree(hatch_mid) if hatch_mid else None
    struct, reveals = [], []
    for p, g in struct_fills:
        n = len(tree.query(p, predicate='contains')) if tree is not None else 0
        if g or n >= max(2, p.area / 400):
            struct.append(p)
        else:
            reveals.append(p)
    return dict(struct=struct, reveals=reveals, clois=clois, clois_white=clois_white, isol=isol, bard=bard, lines=lines)


SUP = str.maketrans('', '')


def texts(page_key):
    """Tekstspans samengevoegd tot logische labels."""
    p = doc()[PAGES[page_key]]
    spans = []
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                t = s['text'].strip()
                if t:
                    spans.append(dict(t=t, bbox=s['bbox'], size=s['size'], dir=l['dir']))
    return spans


def parse_labels(page_key):
    spans = texts(page_key)
    out = dict(windows=[], doors=[], rooms=[], levels=[], notes=[])
    # Fe-labels: "Fe-xx" gevolgd door Dim-regel en All-regel in dezelfde kolom
    used = set()
    for i, s in enumerate(spans):
        if re.match(r'^Fe-?0?\d+$', s['t']):
            x0, y0 = s['bbox'][0], s['bbox'][1]
            d = s['dir']
            # verzamel spans in een venster onder het label (lokaal assenstelsel van de tekst)
            def local(sp):
                dx, dy = sp['bbox'][0] - x0, sp['bbox'][1] - y0
                return dx * d[0] + dy * d[1], -dx * d[1] + dy * d[0]
            near = []
            for j, t in enumerate(spans):
                u, v = local(t)
                if -2 < u < 80 and -2 < v < 20 and j != i:
                    near.append((v, u, j, t))
            near.sort()
            rows = collections.defaultdict(list)
            for v, u, j, t in near:
                rows[round(v / 2.5)].append((u, t))
            txt = ' | '.join(' '.join(tt['t'] for uu, tt in sorted(r)) for k, r in sorted(rows.items()))
            cx, cy = to_m(x0, y0)
            out['windows'].append(dict(code=s['t'], raw=txt, anchor=[round(cx, 3), round(cy, 3)]))
        m = re.match(r'^(PU|PP):\s*(\d+)\s*x\s*(\d+)$', s['t'])
        if m:
            b = s['bbox']
            cx, cy = to_m((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
            out['doors'].append(dict(kind=m.group(1), w=int(m.group(2)), h=int(m.group(3)), at=[round(cx, 3), round(cy, 3)], dir=[round(v, 3) for v in s['dir']]))
        m = re.match(r'^([+\-±])(\d+),(\d+)$', s['t'])
        if m and s['size'] < 4.5:
            val = float(m.group(2) + '.' + m.group(3)) * (-1 if m.group(1) == '-' else 1)
            b = s['bbox']
            # het symbool (kruis) staat links van het label
            cx, cy = to_m(b[0] - 4.0, (b[1] + b[3]) / 2 + 2.0)
            out['levels'].append(dict(value=val, at=[round(cx, 3), round(cy, 3)]))
    # ruimtelabels: naam gevolgd door "xx,xx m" (+ superscript 2)
    for i, s in enumerate(spans):
        m = re.match(r'^(\d+,\d+) m$', s['t'])
        if m:
            b = s['bbox']
            # naam = span erboven binnen 8 pt
            cand = [t for t in spans if abs(t['bbox'][1] - (b[1] - 6.7)) < 1.5 and abs((t['bbox'][0] + t['bbox'][2]) / 2 - (b[0] + b[2]) / 2) < 25]
            name = cand[0]['t'] if cand else '?'
            cx, cy = to_m((b[0] + b[2]) / 2, b[1] - 1)
            out['rooms'].append(dict(name=name, area=float(m.group(1).replace(',', '.')), at=[round(cx, 3), round(cy, 3)]))
    room_names = {r['name'] for r in out['rooms']}
    skip = re.compile(r'^(Fe-|Dim|All|PU:|PP:|\d|cm|[+\-±]\d|AA|BB|CC|FF|GG|NE|NO|SO|Docusign|Les cotes|Plans|ST PAUL|m$|supprim|condamn)')
    for s in spans:
        if s['t'] in room_names or skip.match(s['t']):
            continue
        if s['size'] > 6:
            continue
        b = s['bbox']
        cx, cy = to_m((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
        out['notes'].append(dict(t=s['t'], at=[round(cx, 3), round(cy, 3)], dir=[round(v, 3) for v in s['dir']]))
    # "supprimée" en "condamnée" expliciet
    for s in spans:
        if 'supprim' in s['t'] or 'condamn' in s['t']:
            b = s['bbox']
            cx, cy = to_m(b[0], b[1])
            out['notes'].append(dict(t=s['t'], at=[round(cx, 3), round(cy, 3)], dir=[1, 0]))
    return out


def fit_circle(pts):
    A = np.array([[2 * x, 2 * y, 1] for x, y in pts]); b = np.array([x * x + y * y for x, y in pts])
    c = np.linalg.lstsq(A, b, rcond=None)[0]; cx, cy = c[0], c[1]; r = math.sqrt(c[2] + cx * cx + cy * cy)
    return cx, cy, r, max(abs(math.hypot(x - cx, y - cy) - r) for x, y in pts)


def door_arcs(page_key):
    arcs = []
    for x in drawings(page_key):
        L = layer_of(x)
        if x['type'] != 's' or not (L_STRUCT in L or L_CLOIS in L or L_ISOL in L or L_BARD in L):
            continue
        cs = [it for it in x['items'] if it[0] == 'c']
        if not cs:
            continue
        pts = path_points(cs)
        if len(pts) < 5:
            continue
        cx, cy, r, err = fit_circle(pts)
        if err > 0.3 or not (0.35 < r * M < 1.7):
            continue
        a0 = math.atan2(pts[0][1] - cy, pts[0][0] - cx); a1 = math.atan2(pts[-1][1] - cy, pts[-1][0] - cx)
        sw = abs(math.degrees((a1 - a0 + math.pi) % (2 * math.pi) - math.pi))
        if not (80 < sw < 100):
            continue
        arcs.append(dict(c=to_m(cx, cy), r=r * M, p0=to_m(*pts[0]), p1=to_m(*pts[-1])))
    return arcs


def probe_extent(W, c, n, d0=-1.2, d1=1.2, step=0.01):
    """Langs richting n vanuit c: geef intervallen (d) waar W aanwezig is."""
    ds = np.arange(d0, d1, step)
    inside = [W.contains(Point(c[0] + n[0] * d, c[1] + n[1] * d)) for d in ds]
    ivs, start = [], None
    for d, v in zip(ds, inside):
        if v and start is None:
            start = d
        if not v and start is not None:
            ivs.append((start, d)); start = None
    if start is not None:
        ivs.append((start, ds[-1]))
    return ivs


def opening_from(W, c, u, hw, dref=0.0):
    """Bepaal de diepte-uitbreiding van een opening (rechthoek over de volle muurdikte)."""
    n = (-u[1], u[0])
    exts = []
    for s in (-1, 1):
        q = (c[0] + u[0] * s * (hw + 0.04), c[1] + u[1] * s * (hw + 0.04))
        ivs = probe_extent(W, q, n)
        # interval dat dref het dichtst benadert
        best = None
        for a, b in ivs:
            dist = 0 if a <= dref <= b else min(abs(a - dref), abs(b - dref))
            if best is None or dist < best[0]:
                best = (dist, a, b)
        if best and best[0] < 0.25:
            exts.append((best[1], best[2]))
    if not exts:
        return None
    a = max(e[0] for e in exts); b = min(e[1] for e in exts)
    if len(exts) == 1 or b - a < 0.03:
        a, b = exts[0]
    return a, b


def main():
    result = {'meta': {'pt_to_m': M, 'origin_pt': ORIGIN_PT, 'source': PDF}, 'floors': {}}
    for key in ['RDC', 'R1', 'R2']:
        c = collect(key)
        S = to_m_geom
        struct = unary_union([S(p) for p in c['struct']]).buffer(0)
        isol = unary_union([S(p) for p in c['isol']]).buffer(0)
        clois = unary_union([S(p) for p in c['clois']]).buffer(0)
        bard = unary_union([S(p) for p in c['bard']]).buffer(0) if c['bard'] else Polygon()
        W = unary_union([struct, isol, clois, bard]).buffer(0.002).buffer(-0.002)
        reveals = unary_union([S(p) for p in c['reveals']]).buffer(0.003).buffer(-0.003)
        rev_list = [g for g in (reveals.geoms if hasattr(reveals, 'geoms') else [reveals]) if g.area > 0.02]
        openings = []
        for g in rev_list:
            rr = g.minimum_rotated_rectangle
            pts = list(rr.exterior.coords)[:4]
            e1 = (pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); e2 = (pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
            l1, l2 = math.hypot(*e1), math.hypot(*e2)
            if l1 < l2:
                e1, e2, l1, l2 = e2, e1, l2, l1
            u = (e1[0] / l1, e1[1] / l1)
            if u[0] < -0.3 or (abs(u[0]) <= 0.3 and u[1] < 0):
                u = (-u[0], -u[1])
            cen = (rr.centroid.x, rr.centroid.y)
            ext = opening_from(W, cen, u, l1 / 2)
            openings.append(dict(src='reveal', c=[round(cen[0], 3), round(cen[1], 3)], u=[round(u[0], 4), round(u[1], 4)],
                                 width=round(l1, 3), rev_depth=round(l2, 3), depth=[round(ext[0], 3), round(ext[1], 3)] if ext else None))
        for a in door_arcs(key):
            h = a['c']
            # sluitpunt = boog-eindpunt dat het dichtst bij een muur ligt maar niet het blad
            cands = [a['p0'], a['p1']]
            # het blad staat open (haaks op de muur): het eindpunt van het blad ligt in vrije ruimte,
            # het sluitpunt ligt in de muurlijn -> dichter bij W
            dists = [W.distance(Point(*p)) for p in cands]
            strike = cands[int(np.argmin(dists))]
            leaf_tip = cands[1 - int(np.argmin(dists))]
            u = (strike[0] - h[0], strike[1] - h[1]); L = math.hypot(*u); u = (u[0] / L, u[1] / L)
            cen = ((h[0] + strike[0]) / 2, (h[1] + strike[1]) / 2)
            ext = opening_from(W, cen, u, L / 2)
            swing = (leaf_tip[0] - h[0], leaf_tip[1] - h[1])
            openings.append(dict(src='arc', c=[round(cen[0], 3), round(cen[1], 3)], u=[round(u[0], 4), round(u[1], 4)], width=round(L, 3),
                                 hinge=[round(h[0], 3), round(h[1], 3)], swing=[round(swing[0], 3), round(swing[1], 3)],
                                 depth=[round(ext[0], 3), round(ext[1], 3)] if ext else None))
        labels = parse_labels(key)
        result['floors'][key] = dict(
            walls=dict(struct=rings(struct), lining=rings(isol), partition=rings(clois), cladding=rings(bard)),
            wall_union=rings(W),
            reveals=rings(reveals),
            door_leaves=rings(unary_union([S(p) for p in c['clois_white']]).buffer(0)),
            openings=openings, labels=labels,
            lines={k: v for k, v in c['lines'].items() if not k.startswith('Murs')})
        print(key, 'openings', len(openings), 'labels', {k: len(v) for k, v in labels.items()},
              'W area %.1f' % W.area)
    json.dump(result, open('data/extract.json', 'w'))
    print('-> data/extract.json')


if __name__ == '__main__':
    main()
