"""Stap 2: openingen vervolledigen (porte poche via labels, handmatige correcties),
ruimtes berekenen als samenhangende vrije zones en vergelijken met de opgegeven m2.

Gebruik: python3 tools/analysis/rooms.py  -> data/rooms.json + debugbeelden in NOTES/validatie
"""
import sys, os, json, math
sys.path.insert(0, 'tools/analysis')
from shapely.geometry import Polygon, Point, LineString, MultiPolygon, box
from shapely.ops import unary_union
from shapely import affinity
import numpy as np

EX = json.load(open('data/extract.json'))


def geom(rlist):
    ps = []
    for r in rlist:
        ps.append(Polygon(r['outer'], r['holes']))
    return unary_union(ps).buffer(0)


def orect(c, u, w, a, b):
    n = (-u[1], u[0])
    pts = [(c[0] + u[0] * s * w / 2 + n[0] * t, c[1] + u[1] * s * w / 2 + n[1] * t) for s, t in [(-1, a), (1, a), (1, b), (-1, b)]]
    return Polygon(pts)


def free_runs(W, p0, d, L0, L1, step=0.01):
    ts = np.arange(L0, L1, step)
    occ = [W.contains(Point(p0[0] + d[0] * t, p0[1] + d[1] * t)) for t in ts]
    runs, s = [], None
    for t, o in zip(ts, occ):
        if not o and s is None:
            s = t
        if o and s is not None:
            runs.append((s, t)); s = None
    return runs


def find_pocket(W, lab):
    """Zoek naast een PP/PU-label een vrije opening van ongeveer de labelbreedte langs de tekstrichting."""
    d = lab['dir']
    w = lab['w'] / 100.0
    n = (-d[1], d[0])
    best = None
    for off in np.arange(-0.45, 0.46, 0.03):
        p0 = (lab['at'][0] + n[0] * off, lab['at'][1] + n[1] * off)
        # alleen punten op een muurlijn: aan weerszijden van de opening moet muur zijn
        for s, e in free_runs(W, p0, d, -1.6, 1.6):
            if s <= -1.59 or e >= 1.59:
                continue
            L = e - s
            if abs(L - w) < 0.16:
                mid = (s + e) / 2
                score = abs(L - w) + abs(mid) * 0.3 + abs(off) * 0.2
                if best is None or score < best[0]:
                    best = (score, (p0[0] + d[0] * mid, p0[1] + d[1] * mid), L)
    if best is None:
        return None
    c = best[1]
    return dict(src='label', c=[round(c[0], 3), round(c[1], 3)], u=[d[0], d[1]], width=round(best[2], 3))


def interval_at(W, q, n, t0=0.0, lo=-1.0, hi=1.0, tol=0.2):
    """W-interval langs n door punt q dat t0 bevat of er het dichtst bij ligt (binnen tol)."""
    ts = np.arange(lo, hi, 0.01)
    occ = [W.contains(Point(q[0] + n[0] * t, q[1] + n[1] * t)) for t in ts]
    idx = [i for i, o in enumerate(occ) if o]
    if not idx:
        return None
    i0 = min(idx, key=lambda i: abs(ts[i] - t0))
    if abs(ts[i0] - t0) > tol:
        return None
    a = i0
    while a > 0 and occ[a - 1]:
        a -= 1
    b = i0
    while b < len(ts) - 1 and occ[b + 1]:
        b += 1
    return (float(ts[a]), float(ts[b]))


def normalize(W, o):
    """Zet u/n/breedte/diepte van een opening goed. Diepte in n-coordinaat t.o.v. o['c']."""
    c = o['c']
    if o['src'] == 'reveal':
        u = o['u']; n = (-u[1], u[0])
        hw, hd = o['width'] / 2, o['rev_depth'] / 2
        def flank(ax, h):
            return sum(W.distance(Point(c[0] + ax[0] * s * (h + 0.06), c[1] + ax[1] * s * (h + 0.06))) < 0.02 for s in (-1, 1))
        if flank(n, hd) > flank(u, hw):
            u, n, hw, hd = n, (-n[1], n[0]), hd, hw
            # u in positieve x-richting
            if u[0] < -0.3 or (abs(u[0]) <= 0.3 and u[1] < 0):
                u = (-u[0], -u[1]); n = (-u[1], u[0])
        lo, hi = -hd, hd
        # door de voorzetwand heen verlengen
        for s in (-1, 1):
            q = (c[0] + u[0] * s * (hw + 0.04), c[1] + u[1] * s * (hw + 0.04))
            iv = interval_at(W, q, n, 0.0)
            if iv and iv[1] - iv[0] < 1.4:
                lo = min(lo, max(iv[0], -hd - 0.35)); hi = max(hi, min(iv[1], hd + 0.35))
        o.update(u=[round(u[0], 4), round(u[1], 4)], width=round(2 * hw, 3), depth=[round(lo, 3), round(hi, 3)])
        return o
    u = o['u']; n = (-u[1], u[0]); hw = o['width'] / 2
    if o['src'] == 'arc':
        lab = o.get('_label')
        if lab:
            d = lab['dir']; sw = o['swing']; L = math.hypot(*sw)
            if abs(sw[0] * d[0] + sw[1] * d[1]) / L > abs(u[0] * d[0] + u[1] * d[1]):
                h = o['hinge']; strike = (2 * c[0] - h[0], 2 * c[1] - h[1])
                u = (sw[0] / L, sw[1] / L)
                o['swing'] = [round(strike[0] - h[0], 3), round(strike[1] - h[1], 3)]
                c = o['c'] = [round(h[0] + sw[0] / 2, 3), round(h[1] + sw[1] / 2, 3)]
                n = (-u[1], u[0])
        sw = o['swing']
        if n[0] * sw[0] + n[1] * sw[1] < 0:
            u = (-u[0], -u[1]); n = (-u[1], u[0])
        ts = []
        for s in (-1, 1):
            q = (c[0] + u[0] * s * (hw + 0.04), c[1] + u[1] * s * (hw + 0.04))
            iv = interval_at(W, q, n, -0.02, -1.2, 0.3, 0.1)
            if iv and iv[1] - iv[0] < 0.8:
                ts.append(-iv[0])
        t = min(ts) if ts else 0.1
        o.update(u=[round(u[0], 4), round(u[1], 4)], depth=[round(-t, 3), 0.0])
        return o
    if o.get('depth'):
        return o
    ivs = []
    for s in (-1, 1):
        q = (c[0] + u[0] * s * (hw + 0.04), c[1] + u[1] * s * (hw + 0.04))
        iv = interval_at(W, q, n, 0.0, -1.0, 1.0, 0.2)
        if iv and iv[1] - iv[0] < 0.8:
            ivs.append(iv)
    if ivs:
        o['depth'] = [round(max(i[0] for i in ivs), 3), round(min(i[1] for i in ivs), 3)]
        if o['depth'][1] - o['depth'][0] < 0.03:
            o['depth'] = [round(ivs[0][0], 3), round(ivs[0][1], 3)]
    else:
        o['depth'] = [-0.06, 0.06]
    return o


def stair_poly(st):
    if st.get('well'):
        return Polygon(st['well'])
    return LineString(st['path']).buffer(st['width'] / 2, cap_style=2, join_style=2)


def area_split(rooms, a, b, line_dir=None):
    """Verdeel de unie van zones a en b met een rechte lijn (loodrecht op de lange as) zodat a zijn planoppervlakte krijgt."""
    ra = next(r for r in rooms if r['labels'] == [a]); rb = next(r for r in rooms if r['labels'] == [b])
    U = unary_union([Polygon(ra['poly'], ra['holes']), Polygon(rb['poly'], rb['holes'])]).buffer(0.03, join_style=2).buffer(-0.03, join_style=2)
    U = max(U.geoms, key=lambda q: q.area) if hasattr(U, 'geoms') else U
    if line_dir is not None:
        ax = np.array([-line_dir[1], line_dir[0]], float); ax /= np.hypot(*ax)
    else:
        mrr = U.minimum_rotated_rectangle
        pts = list(mrr.exterior.coords)[:4]
        e1 = np.subtract(pts[1], pts[0]); e2 = np.subtract(pts[2], pts[1])
        long_ = e1 if np.hypot(*e1) > np.hypot(*e2) else e2
        ax = long_ / np.hypot(*long_)
    # a ligt aan de kant van zijn label
    ca = np.array(ra['poly']).mean(axis=0); cb = np.array(rb['poly']).mean(axis=0)
    if np.dot(ca - cb, ax) < 0:
        ax = -ax
    proj = [np.dot(p, ax) for p in U.exterior.coords]
    hi, lo = max(proj), min(proj)
    target = ra['area_plan'][0]
    n = np.array([-ax[1], ax[0]]); BIG = 50
    def part(t):
        c = ax * t
        half = Polygon([c + n * BIG, c + n * BIG + ax * BIG, c - n * BIG + ax * BIG, c - n * BIG])
        return U.intersection(half)
    a_, b_ = lo, hi
    for _ in range(60):
        m = (a_ + b_) / 2
        if part(m).area > target:
            a_ = m
        else:
            b_ = m
    t = (a_ + b_) / 2
    pa = part(t); pb = U.difference(pa)
    for r, g in ((ra, pa), (rb, pb)):
        g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g
        r['poly'] = [[round(x, 3), round(y, 3)] for x, y in g.exterior.coords[:-1]]
        r['holes'] = [[[round(x, 3), round(y, 3)] for x, y in q.coords[:-1]] for q in g.interiors]
        r['area_calc'] = round(g.area, 3)
        r['split'] = 'oppervlakte'


def partition(comps, labels, ppm=50, blockers=()):
    """Verdeel vrije zones met meerdere labels via watershed op de afstandstransformatie:
    de grenzen vallen op de smalste doorgangen (deuropeningen, open overgangen)."""
    from PIL import Image, ImageDraw
    from scipy import ndimage as ndi
    from skimage.segmentation import watershed
    import cv2
    rooms = []
    for g in comps:
        inside = [l for l in labels if g.buffer(0.15).contains(Point(*l['at']))]
        if len(inside) <= 1:
            rooms.append(dict(labels=[l['name'] for l in inside], area_plan=[l['area'] for l in inside],
                              area_calc=round(g.area, 3),
                              poly=[[round(x, 3), round(y, 3)] for x, y in g.exterior.coords[:-1]],
                              holes=[[[round(x, 3), round(y, 3)] for x, y in r.coords[:-1]] for r in g.interiors]))
            continue
        x0, z0, x1, z1 = g.bounds
        Wd, Hd = int((x1 - x0) * ppm) + 3, int((z1 - z0) * ppm) + 3
        T = lambda x, z: ((x - x0) * ppm + 1, (z - z0) * ppm + 1)
        im = Image.new('L', (Wd, Hd), 0); d = ImageDraw.Draw(im)
        d.polygon([T(*p) for p in g.exterior.coords], fill=1)
        for r in g.interiors:
            d.polygon([T(*p) for p in r.coords], fill=0)
        for bl in blockers:  # dunne scheidingslijnen expliciet tekenen (vallen anders weg bij het rasteren)
            d.line([T(*p) for p in bl.coords], fill=0, width=3)
        mask = np.array(im).astype(bool)
        dist = ndi.distance_transform_edt(mask)
        markers = np.zeros(mask.shape, np.int32)
        ys, xs = np.nonzero(mask)
        import manual
        for i, l in enumerate(inside):
            # zaadpunt: het labelpunt, tenzij manual.SEEDS een beter punt geeft (label tegen een smalle doorgang)
            px, pz = T(*manual.SEEDS.get(l['name'], l['at']))
            j = np.argmin((xs - px) ** 2 + (ys - pz) ** 2)
            cv2.circle(markers, (int(xs[j]), int(ys[j])), 2, i + 1, -1)
        markers[~mask] = 0
        lab = watershed(-dist, markers, mask=mask)
        if os.environ.get('DEBUG_PATH'):
            from skimage.graph import route_through_array
            names = [l['name'] for l in inside]
            for a_, b_ in [x.split('|') for x in os.environ['DEBUG_PATH'].split(';')]:
                if a_ in names and b_ in names:
                    pa = T(*manual.SEEDS.get(a_, inside[names.index(a_)]['at'])); pb = T(*manual.SEEDS.get(b_, inside[names.index(b_)]['at']))
                    cost = np.where(mask, 1.0 / (dist + 0.5), 1e6)
                    path, _ = route_through_array(cost, (int(pa[1]), int(pa[0])), (int(pb[1]), int(pb[0])), fully_connected=True)
                    k = min(path, key=lambda q: dist[q])
                    pts_ = [((q[1] - 1) / ppm + x0, (q[0] - 1) / ppm + z0) for q in path]
                    print('   [route]', [(round(p[0], 2), round(p[1], 2)) for p in pts_[::25]])
                    print('   [path]', a_, b_, 'bottleneck at', round((k[1] - 1) / ppm + x0, 2), round((k[0] - 1) / ppm + z0, 2), 'dist', dist[k] / ppm)
        if os.environ.get('DEBUG_ZONES'):
            print('   [ws]', [l['name'] for l in inside], [round((lab == i + 1).sum() / ppm ** 2, 2) for i in range(len(inside))], 'comp', round(g.area, 2))
        for i, l in enumerate(inside):
            m = (lab == i + 1).astype(np.uint8)
            cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
            ps = []
            for k, c in enumerate(cs):
                if hier[0][k][3] != -1 or len(c) < 3:
                    continue
                pts = [((p[0][0] - 1) / ppm + x0, (p[0][1] - 1) / ppm + z0) for p in c]
                ps.append(Polygon(pts).buffer(0.5 / ppm, join_style=2))
            if not ps:
                continue
            sub = unary_union(ps).intersection(g).buffer(0)
            sub = max(sub.geoms, key=lambda q: q.area) if hasattr(sub, 'geoms') else sub
            sub = sub.simplify(0.01)
            rooms.append(dict(labels=[l['name']], area_plan=[l['area']], area_calc=round(m.sum() / ppm ** 2, 3),
                              poly=[[round(x, 3), round(y, 3)] for x, y in sub.exterior.coords[:-1]],
                              holes=[[[round(x, 3), round(y, 3)] for x, y in r.coords[:-1]] for r in sub.interiors]))
    return rooms


def debug_draw(key, P, rects, comps, F):
    from PIL import Image, ImageDraw, ImageFont
    X0, Z0, X1, Z1, S = -12.5, -8, 12.5, 6.5, 70
    im = Image.new('RGB', (int((X1 - X0) * S), int((Z1 - Z0) * S)), 'white'); dd = ImageDraw.Draw(im, 'RGBA')
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
    T = lambda x, z: ((x - X0) * S, (z - Z0) * S)
    import random
    random.seed(3)
    for g in (P.geoms if hasattr(P, 'geoms') else [P]):
        dd.polygon([T(*p) for p in g.exterior.coords], fill=(60, 60, 60, 255))
        for r in g.interiors:
            dd.polygon([T(*p) for p in r.coords], fill=(255, 255, 255, 255))
    for g in comps:
        col = (random.randint(80, 255), random.randint(80, 255), random.randint(80, 255), 255)
        dd.polygon([T(*p) for p in g.exterior.coords], fill=col)
        for r in g.interiors:
            dd.polygon([T(*p) for p in r.coords], fill=(60, 60, 60, 255))
    for r in rects:
        dd.polygon([T(*p) for p in r.exterior.coords], fill=(255, 140, 0, 255))
    for l in F['labels']['rooms']:
        dd.text(T(*l['at']), l['name'], fill=(0, 0, 0), font=f)
    for i, g in enumerate(comps):
        c = g.representative_point()
        dd.text(T(c.x, c.y + 0.25), f'#{i} {g.area:.1f}', fill=(120, 0, 0), font=f)
    im.save(f'NOTES/validatie/zones_{key}.png')


if __name__ == '__main__':
    import manual
    out = {}
    for key, F in EX['floors'].items():
        W = geom(F['wall_union']).buffer(0.04, join_style=2).buffer(-0.04, join_style=2)
        ops = []
        drop = manual.DROP_OPENINGS.get(key, [])
        for i, o in enumerate(F['openings']):
            if i in drop:
                continue
            ops.append(dict(o, id=f'{key}-auto{i}'))
        # porte poche en andere deuren zonder boog
        # deurlabels koppelen aan boogdeuren (zelfde breedte, dichtbij)
        for lab in F['labels']['doors']:
            best = None
            for o in ops:
                if lab['kind'] != 'PU' or o['src'] != 'arc' or o.get('_label'):
                    continue
                dd = math.dist(o['hinge'], lab['at'])
                if abs(o['width'] - (lab['w'] + 4) / 100) < 0.08 and dd < 1.3 and (best is None or dd < best[0]):
                    best = (dd, o)
            if best:
                best[1]['_label'] = lab
                lab['_used'] = True
        for lab in F['labels']['doors']:
            c = lab['at']
            if lab.get('_used'):
                continue
            f = find_pocket(W, lab)
            if f:
                f['id'] = f'{key}-lab{lab["kind"]}{lab["w"]}@{c[0]:.1f},{c[1]:.1f}'
                f['_label'] = lab
                ops.append(f)
            else:
                print('  !! geen opening gevonden voor', key, lab)
        for m in manual.EXTRA_OPENINGS.get(key, []):
            ops.append(dict(m, src='manual'))
        # diepte bepalen
        rects = []
        for o in ops:
            normalize(W, o)
            rects.append(orect(o['c'], o['u'], o['width'] + 0.04, o['depth'][0] - 0.03, o['depth'][1] + 0.03))
        seps = [LineString(l).buffer(0.015, cap_style=2) for l in manual.SEPARATORS.get(key, [])]
        stairs_here = [(st, stair_poly(st)) for st in manual.STAIRS if key in st['floors']]
        seps += [sp.exterior.buffer(0.015, join_style=2) for st, sp in stairs_here]
        closers = unary_union(rects + seps + [Polygon(manual.LIFT['shaft'])])
        P = unary_union([W, closers]).buffer(0.004).buffer(-0.004)
        # buitencontour: gaten vullen
        Pc = P.buffer(0.6, resolution=4).buffer(-0.6, resolution=4)
        polys = Pc.geoms if hasattr(Pc, 'geoms') else [Pc]
        filled = unary_union([Polygon(p.exterior) for p in polys if p.area > 1])
        free = filled.difference(P).buffer(-0.003).buffer(0.003)
        comps = [g for g in (free.geoms if hasattr(free, 'geoms') else [free]) if g.area > 0.15]
        if os.environ.get('DEBUG_PT'):
            for pt in os.environ['DEBUG_PT'].split(';'):
                q = Point(*map(float, pt.split(',')))
                print('   [pt]', key, pt, 'W', W.contains(q), 'P', P.contains(q), 'filled', filled.contains(q), 'free', free.contains(q), [round(g.area, 2) for g in comps if g.contains(q)])
        labels = [l for l in F['labels']['rooms'] if l['name'] not in manual.SUBAREAS]
        rooms = partition(comps, labels, blockers=[LineString(l) for l in manual.SEPARATORS.get(key, [])] + [LineString(sp.exterior.coords) for st, sp in stairs_here])
        for r in rooms:
            if r['labels']:
                continue
            rp = Polygon(r['poly'], r['holes']).representative_point()
            for st, sp in stairs_here:
                if sp.contains(rp):
                    r['stair'] = st['id']
        for sp_ in manual.AREA_SPLITS.get(key, []):
            area_split(rooms, sp_['a'], sp_['b'], sp_.get('line_dir'))
        # ramen koppelen
        fe_here = {k: v for k, v in manual.FE.items() if v['floor'] == key and 'w' in v}
        anchors = {w['code']: w['anchor'] for w in F['labels']['windows']}
        cand = [o for o in ops if o['src'] in ('reveal', 'manual') and not o.get('_label')]
        pairs = []
        for code, v in fe_here.items():
            a = anchors.get(v.get('label', code))
            if a is None:
                print('   label ontbreekt', code); continue
            for o in cand:
                dw = abs(o['width'] - v['w'] / 100)
                dist = math.dist(a, o['c'])
                pairs.append((dist + dw * 4, code, o))
        pairs.sort(key=lambda t: t[0])
        usedc, usedo = set(), set()
        for sc, code, o in pairs:
            if code in usedc or id(o) in usedo:
                continue
            usedc.add(code); usedo.add(id(o))
            o['code'] = code; o['fe'] = manual.FE[code]
        for o in ops:
            lab = o.pop('_label', None)
            if lab:
                o['code'] = f"{lab['kind']} {lab['w']}x{lab['h']}"; o['door'] = dict(kind=lab['kind'], w=lab['w'], h=lab['h'])
        for o in ops:
            print(f"   {o['id']:<28} {o.get('code','?'):<14} w={o['width']:.2f} d={o['depth']}")
        out[key] = dict(openings=ops, rooms=rooms)
        debug_draw(key, P, rects, [Polygon(r['poly'], r['holes']) for r in rooms], F)
        print('==', key, len(ops), 'openingen', len(rooms), 'zones')
        for r in sorted(rooms, key=lambda r: -r['area_calc']):
            ap = sum(r['area_plan']) if r['area_plan'] else None
            dev = f"{(r['area_calc'] - ap) / ap * 100:+.1f}%" if ap else ''
            print(f"   {r['area_calc']:7.2f}  plan {ap!s:>6}  {dev:>7}  {r['labels']}")
    json.dump(out, open('data/rooms.json', 'w'))
