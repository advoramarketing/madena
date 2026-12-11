"""Gedeelde hulpfuncties om de LVB-plannen (vector-pdf uit ArchiCAD) uit te lezen.

Coordinaten: PDF-punten (pt). 1 pt = 25.4/72 mm op papier, schaal 1:75,
dus 1 pt = 0.0264583 m in werkelijkheid (gekalibreerd in NOTES/kalibratie.md).
"""
import math
import pymupdf
from shapely.geometry import Polygon, LineString, Point, MultiPolygon
from shapely.ops import unary_union
from shapely.validation import make_valid

PDF = 'plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf'
PT_TO_M = 25.4 / 72 / 1000 * 75  # 0.02645833...

# Oorsprong van het modelassenstelsel (in pt). x naar rechts, z naar beneden op het plan.
ORIGIN_PT = (600.0, 400.0)

PAGES = {'RDC': 1, 'R1': 2, 'R2': 3}

_doc = None


def doc():
    global _doc
    if _doc is None:
        _doc = pymupdf.open(PDF)
    return _doc


def to_m(x, y):
    return ((x - ORIGIN_PT[0]) * PT_TO_M, (y - ORIGIN_PT[1]) * PT_TO_M)


def bez(a, b, c, e, n=8):
    out = []
    for i in range(n + 1):
        s = i / n
        out.append(((1 - s) ** 3 * a.x + 3 * (1 - s) ** 2 * s * b.x + 3 * (1 - s) * s * s * c.x + s ** 3 * e.x,
                    (1 - s) ** 3 * a.y + 3 * (1 - s) ** 2 * s * b.y + 3 * (1 - s) * s * s * c.y + s ** 3 * e.y))
    return out


def path_points(items):
    """Platte puntenlijst van een pad (bezier afgevlakt)."""
    pts = []
    for it in items:
        t = it[0]
        if t == 'l':
            pts += [(it[1].x, it[1].y), (it[2].x, it[2].y)]
        elif t == 'c':
            pts += bez(it[1], it[2], it[3], it[4])
        elif t == 're':
            r = it[1]
            pts += [(r.x0, r.y0), (r.x1, r.y0), (r.x1, r.y1), (r.x0, r.y1)]
        elif t == 'qu':
            q = it[1]
            pts += [(q.ul.x, q.ul.y), (q.ur.x, q.ur.y), (q.lr.x, q.lr.y), (q.ll.x, q.ll.y)]
    # ontdubbel opeenvolgende punten
    out = []
    for p in pts:
        if not out or abs(out[-1][0] - p[0]) > 1e-4 or abs(out[-1][1] - p[1]) > 1e-4:
            out.append(p)
    return out


def segments(items):
    segs = []
    for it in items:
        t = it[0]
        if t == 'l':
            segs.append(((it[1].x, it[1].y), (it[2].x, it[2].y)))
        elif t == 'c':
            b = bez(it[1], it[2], it[3], it[4])
            segs += list(zip(b[:-1], b[1:]))
        elif t in ('re', 'qu'):
            pp = path_points([it])
            segs += list(zip(pp, pp[1:] + pp[:1]))
    return segs


def subpaths(items):
    """Splits padelementen in deelpaden (nieuw deelpad als het beginpunt niet aansluit)."""
    subs, cur, last = [], [], None
    for it in items:
        t = it[0]
        if t in ('re', 'qu'):
            if cur:
                subs.append(cur); cur = []
            subs.append([it]); last = None
            continue
        start = it[1]
        end = it[2] if t == 'l' else it[4]
        if last is not None and (abs(start.x - last.x) > 0.05 or abs(start.y - last.y) > 0.05):
            subs.append(cur); cur = []
        cur.append(it); last = end
    if cur:
        subs.append(cur)
    return subs


def fill_polygon(x):
    polys = []
    for sp in subpaths(x['items']):
        pts = path_points(sp)
        if len(pts) < 3:
            continue
        p = Polygon(pts)
        if not p.is_valid:
            p = make_valid(p)
            if p.geom_type == 'GeometryCollection':
                p = unary_union([g for g in p.geoms if g.geom_type in ('Polygon', 'MultiPolygon')])
        if p.is_empty or p.area < 1e-4:
            continue
        polys.append(p)
    if not polys:
        return None
    acc = polys[0]
    for p in polys[1:]:
        acc = acc.symmetric_difference(p) if x.get('even_odd', True) else acc.union(p)
    acc = acc.buffer(0)
    if acc.is_empty or acc.area < 1e-3:
        return None
    return acc


def drawings(page_key):
    return doc()[PAGES[page_key]].get_drawings()


def layer_of(x):
    return x.get('layer') or ''


def is_gray(x):
    f = x.get('fill')
    return f is not None and 0.5 < f[0] < 0.9


def is_white(x):
    f = x.get('fill')
    return f is not None and f[0] > 0.95


def seg_angle(a, b):
    return math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])) % 180


def poly_to_m(p):
    """shapely polygon in pt -> lijst van ringen in meter (exterior + holes)."""
    if p.geom_type == 'MultiPolygon':
        return [poly_to_m(g) for g in p.geoms]
    ext = [list(map(lambda v: round(v, 4), to_m(*c))) for c in p.exterior.coords[:-1]]
    holes = [[list(map(lambda v: round(v, 4), to_m(*c))) for c in r.coords[:-1]] for r in p.interiors]
    return {'outer': ext, 'holes': holes}
