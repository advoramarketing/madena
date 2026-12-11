"""Stap 3: bouw data/chalet.json uit data/extract.json, data/rooms.json en manual.py.

Alle maten in meter. Assen: x = rechts op het plan (richting zuidoost, SE), z = omlaag op het plan
(richting zuidwest, SO), y = hoogte. Peilen zijn de peilen van het plan (m t.o.v. +-0.00).

Gebruik: python3 tools/analysis/build_json.py
"""
import sys, json, math
sys.path.insert(0, 'tools/analysis')
import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union, polygonize
import manual
from planlib import PT_TO_M, ORIGIN_PT

EX = json.load(open('data/extract.json'))
RJ = json.load(open('data/rooms.json'))

R = lambda v: round(float(v), 3)
def ring(coords):
    return [[R(x), R(z)] for x, z in coords]


# ---------------------------------------------------------------- ruimtes
# naam op plan -> (Nederlandse naam, type, peil, plafond, deel)
# plafond: hoogte van de afgewerkte plafondzijde, of 'dak' (zichtbaar dakgebinte)
LEVELS = {
    'G0': -1.00,   # linkerdeel RDC (NO-volume): Dgt 1, buanderie, massage, skiroom
    'SKI': 0.00,   # bordes skideur
    'D0': 1.05,    # rechterdeel RDC: entree, wellness, technische ruimte
    'GYM': 0.11,   # fitness
    'G1': 2.30,    # linkerdeel R+1
    'D1': 3.66,    # rechterdeel R+1
    'G2': 4.86,    # linkerdeel R+2 (salon, eetkamer)
    'D2': 6.31,    # rechterdeel R+2 (keuken, bibliotheek, loggia)
}
SLAB = 0.30          # vloerpakket (vloer + plafond), aangenomen
CEIL = lambda upper: round(upper - SLAB, 2)

ROOMS = {
    # RDC
    'Buanderie': ('Wasruimte', 'buanderie', 'G0', CEIL(LEVELS['G1']), 'G'),
    'WC invités rdc': ('Gastentoilet', 'wc', 'G0', CEIL(LEVELS['G1']), 'G'),
    'Massage': ('Massageruimte', 'massage', 'G0', CEIL(LEVELS['G1']), 'G'),
    'Ski room': ('Skiroom', 'skiroom', 'G0', CEIL(LEVELS['G1']), 'G'),
    'Dgt 1': ('Gang benedenverdieping', 'gang', 'G0', CEIL(LEVELS['G1']), 'G'),
    'Entrée': ('Inkomhal', 'entree', 'D0', CEIL(LEVELS['D1']), 'D'),
    'Salle de sport': ('Fitness', 'gym', 'GYM', CEIL(LEVELS['D1']), 'D'),
    'Local Technique': ('Technische ruimte', 'technique', 'D0', CEIL(LEVELS['D1']), 'D'),
    'Espace wellness': ('Wellness met zwembad', 'wellness', 'D0', CEIL(LEVELS['D1']), 'D'),
    # R+1
    'Chambre 1': ('Slaapkamer 1', 'chambre', 'G1', CEIL(LEVELS['G2']), 'G'),
    'Sdb 1': ('Badkamer 1', 'sdb', 'G1', CEIL(LEVELS['G2']), 'G'),
    'WC 1': ('Toilet 1', 'wc', 'G1', CEIL(LEVELS['G2']), 'G'),
    'Chambre 2': ('Slaapkamer 2', 'chambre', 'G1', CEIL(LEVELS['G2']), 'G'),
    'Sdb 2': ('Badkamer 2', 'sdb', 'G1', CEIL(LEVELS['G2']), 'G'),
    'WC 2': ('Toilet 2', 'wc', 'G1', CEIL(LEVELS['G2']), 'G'),
    'Dgt 2': ('Gang slaapverdieping links', 'gang', 'G1', CEIL(LEVELS['G2']), 'G'),
    'Chambre 3': ('Slaapkamer 3', 'chambre', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Sdb 3': ('Badkamer 3', 'sdb', 'D1', CEIL(LEVELS['D2']), 'D'),
    'WC 3': ('Toilet 3', 'wc', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Chambre 4': ('Slaapkamer 4', 'chambre', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Sdb 4': ('Badkamer 4', 'sdb', 'D1', CEIL(LEVELS['D2']), 'D'),
    'WC 4': ('Toilet 4', 'wc', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Chambre 5 (master)': ('Masterslaapkamer', 'master', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Sdb 5': ('Masterbadkamer', 'sdb_master', 'D1', CEIL(LEVELS['D2']), 'D'),
    'WC 5': ('Toilet 5', 'wc', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Dgt 3': ('Gang slaapverdieping rechts', 'gang', 'D1', CEIL(LEVELS['D2']), 'D'),
    'Rgt': ('Bergruimte', 'rangement', 'D1', CEIL(LEVELS['D2']), 'D'),
    # R+2 (open dak)
    'Salon réception': ('Salon', 'salon', 'G2', 'dak', 'G'),
    'Salle à manger': ('Eetkamer', 'salle_a_manger', 'G2', 'dak', 'G'),
    'Circulation': ('Circulatie', 'circulation', 'D2', 'dak', 'D'),
    'Cuisine': ('Keuken', 'cuisine', 'D2', 'dak', 'D'),
    'Arrière cuisine': ('Bijkeuken (semi-pro)', 'arriere_cuisine', 'D2', 'dak', 'D'),
    'Ch +': ('Koelcel', 'chambre_froide', 'D2', 8.70, 'D'),
    'Ch -': ('Diepvriescel', 'chambre_froide', 'D2', 8.70, 'D'),
    'Wc invités étage': ('Gastentoilet boven', 'wc', 'D2', 'dak', 'D'),
    'Coin biblio': ('Bibliotheekhoek', 'biblio', 'D2', 'dak', 'D'),
}

# zones zonder label (volgnummer kan wijzigen; daarom op een referentiepunt)
UNLABELED = [
    # (plan, punt, id, Nederlandse naam, type, peil, plafond)
    ('RDC', (-6.0, 2.5), 'palier-ski', 'Bordes skideur', 'palier', 'SKI', CEIL(LEVELS['G1'])),
    ('RDC', (2.22, -4.41), 'porche', 'Overdekte inkom (portiek)', 'porche', 'D0', CEIL(LEVELS['D1'])),
    ('RDC', (1.5, -5.2), 'porche', 'Overdekte inkom (portiek)', 'porche', 'D0', CEIL(LEVELS['D1'])),
    ('RDC', (-0.83, -4.52), 'vide-technique', 'Technische schacht (gesloten)', 'vide', None, None),
    ('RDC', (-1.3, -1.05), 'vide-trap', 'Ruimte onder de buitentrap (gesloten)', 'vide', None, None),
    ('R1', (-2.31, -0.73), 'palier-buiten', 'Bordes buitentrap', 'palier', 'D1', CEIL(LEVELS['D2'])),
    ('R2', (-1.68, 2.45), 'vide-buitentrap', 'Vide boven de buitentrap', 'vide', None, None),
    ('R2', (-2.09, -4.26), 'gaine-lift', 'Technische schacht naast de lift', 'vide', None, None),
    ('R2', (4.4, 1.08), 'gaine-logia', 'Technische schacht', 'vide', None, None),
]


def zones_for(key):
    out = []
    rooms = RJ[key]['rooms']
    for r in rooms:
        g = Polygon(r['poly'], r['holes'])
        base = dict(poly=ring(r['poly']), holes=[ring(h) for h in r['holes']], area_calc=R(r['area_calc']))
        if r['labels']:
            nm = r['labels'][0]
            nl, typ, lev, ceil, part = ROOMS[nm]
            base.update(id=f"{key}-{nm}".replace(' ', '_').replace('(', '').replace(')', ''), name=nm, name_nl=nl, type=typ,
                        level=LEVELS[lev], level_id=lev, ceiling=ceil, part=part, area_plan=r['area_plan'][0],
                        split=r.get('split'))
            out.append(base)
            continue
        if r.get('stair'):
            st = next(s for s in manual.STAIRS if s['id'] == r['stair'])
            base.update(id=f"{key}-{st['id']}", name=st['name'], name_nl=st['name'], type='trap', stair=st['id'],
                        level=st['frm'], ceiling=None, part=None)
            out.append(base)
            continue
        hit = None
        for fk, pt, zid, nl, typ, lev, ceil in UNLABELED:
            if fk == key and g.buffer(0.05).contains(Point(pt)):
                hit = (zid, nl, typ, lev, ceil)
        if hit:
            zid, nl, typ, lev, ceil = hit
            base.update(id=f'{key}-{zid}', name=nl, name_nl=nl, type=typ, level=LEVELS[lev] if lev else None,
                        level_id=lev, ceiling=ceil, part=None)
            out.append(base)
        elif r['area_calc'] >= 0.25:
            print('   !! onbenoemde zone', key, r['area_calc'], g.representative_point())
    if key == 'R2':
        # loggia: open naar het zuidwesten, dus buiten de gesloten buitencontour; zone = kader tussen de muren
        F = EX['floors'][key]
        W = unary_union([Polygon(r['outer'], r['holes']) for r in F['wall_union']]).buffer(0)
        cand = Polygon([(-0.75, 0.9), (4.5, 0.9), (4.5, 4.47), (-0.75, 4.47)]).difference(W)
        cand = [g for g in (cand.geoms if hasattr(cand, 'geoms') else [cand]) if g.contains(Point(1.66, 2.6))][0]
        cand = cand.simplify(0.005)
        out.append(dict(id='R2-Logia', name='Logia', name_nl='Loggia (overdekt terras)', type='logia', level=LEVELS['D2'], level_id='D2',
                        ceiling='dak', part='D', area_plan=17.88, area_calc=R(cand.area), poly=ring(cand.exterior.coords[:-1]),
                        holes=[ring(h.coords[:-1]) for h in cand.interiors], exterior=True))
    # kleine restzones (dagkanten, spleten) worden genegeerd: de vloerplaat loopt eronder door
    return out


# ---------------------------------------------------------------- openingen
def classify(o, key):
    fe = o.get('fe')
    d = dict(id=o['id'], code=o.get('code'), c=[R(v) for v in o['c']], u=[round(float(v), 4) for v in o['u']],
             width=R(o['width']), depth=[R(v) for v in o['depth']])
    if fe:
        h = fe['h'] / 100; sill = max(fe['sill'], 0) / 100
        d.update(height=R(h), sill=R(sill), facade=fe.get('facade'))
        if fe['sill'] <= 15 and fe['h'] >= 190:
            d['type'] = 'porte-fenetre'
        else:
            d['type'] = 'fenetre'
        if o.get('code') in ('Fe-05', 'Fe-21'):
            d['type'] = 'porte-exterieure'
        if o.get('code') == 'Fe-19':
            d['type'] = 'porte-entree'
        if o.get('code') == 'Fe-35':
            d['type'] = 'vitrage-fixe'
        if o.get('code') in ('Fe-20', 'Fe-42'):
            d['type'] = 'baie-coulissante'
        d['fe'] = dict(w=fe['w'], h=fe['h'], sill=fe['sill'])
    elif o.get('door'):
        dr = o['door']
        d.update(height=R(dr['h'] / 100), sill=0.0, type='porte-poche' if dr['kind'] == 'PP' else 'porte',
                 door=dict(kind=dr['kind'], w=dr['w'], h=dr['h']))
        if dr['kind'] == 'PU' and dr['w'] == 50:
            d['type'] = 'porte-placard'
    else:
        d.update(height=2.10, sill=0.0, type='porte')
    if o.get('src') == 'arc':
        d['hinge'] = [R(v) for v in o['hinge']]
        d['swing'] = [R(v) for v in o['swing']]
    return d


OPENING_FIX = {
    # Fe-19: voordeur in de diepe doorgang bovenaan de portiektrap. Kader op de lijn van de deurboog (z = -3.89),
    # deurblad 89 cm met scharnier aan de oostkant, zijlicht 40 cm.
    'RDC-auto4': dict(frame_point=[1.815, -3.89], hinge=[2.46, -3.88], swing=[-0.03, 0.88]),
    # deur bovenaan de buitentrap (geen code op het plan): 91 x 210, buitendeur
    'R1-auto7': dict(type='porte-exterieure', code='porte buitentrap'),
}
DROP_FINAL = {'RDC-auto17'}  # zwaaiboog van Fe-19, zelfde opening als RDC-auto4


# ---------------------------------------------------------------- buitencontour en buitenzijde
def footprint(key):
    F = EX['floors'][key]
    W = unary_union([Polygon(r['outer'], r['holes']) for r in F['wall_union']]).buffer(0)
    # openingen dichten (de muur is in het plan bij elke opening onderbroken)
    rects = []
    for o in RJ[key]['openings']:
        if o.get('c') and o.get('u') and o.get('width') and o.get('depth'):
            c, u, w = o['c'], o['u'], o['width']
            n = (-u[1], u[0]); a, b = o['depth']
            rects.append(Polygon([(c[0] + u[0] * sx * w / 2 + n[0] * t, c[1] + u[1] * sx * w / 2 + n[1] * t) for sx, t in [(-1, a), (1, a), (1, b), (-1, b)]]))
    W = unary_union([W] + rects).buffer(0)
    Wc = W.buffer(0.6, resolution=4).buffer(-0.6, resolution=4)
    polys = Wc.geoms if hasattr(Wc, 'geoms') else [Wc]
    fp = unary_union([Polygon(p.exterior) for p in polys if p.area > 5])
    if fp.geom_type != 'Polygon':
        print('   !! voetafdruk', key, 'bestaat uit', len(fp.geoms), 'delen; grootste genomen')
        fp = max(fp.geoms, key=lambda q: q.area)
    return fp


def outside_side(fp, o):
    """+1 als de buitenzijde aan de +n kant ligt, -1 aan de -n kant, 0 binnen."""
    c = o['c']; u = o['u']; n = (-u[1], u[0])
    a, b = o['depth']
    pp = Point(c[0] + n[0] * (b + 0.35), c[1] + n[1] * (b + 0.35))
    pm = Point(c[0] + n[0] * (a - 0.35), c[1] + n[1] * (a - 0.35))
    ip, im = fp.contains(pp), fp.contains(pm)
    if ip and not im:
        return -1
    if im and not ip:
        return 1
    return 0


def walls_for(key):
    F = EX['floors'][key]
    out = []
    for kind, rings in F['walls'].items():
        for r in rings:
            p = Polygon(r['outer'], r['holes'])
            if p.area < 0.003:
                continue
            out.append(dict(kind=kind, outer=ring(r['outer']), holes=[ring(h) for h in r['holes']]))
    return out


# ---------------------------------------------------------------- balkons, zwembad, plaatranden
def polys_from_layer(key, layer, min_area=0.5):
    L = EX['floors'][key]['lines'].get(layer, [])
    ls = [LineString([(s[0], s[1]), (s[2], s[3])]) for s in L if math.hypot(s[2] - s[0], s[3] - s[1]) > 0.01]
    return [p for p in polygonize(unary_union(ls)) if p.area > min_area]


def pick(polys, bounds_hint, tol=0.3):
    x0, z0, x1, z1 = bounds_hint
    best = None
    for p in polys:
        b = p.bounds
        d = abs(b[0] - x0) + abs(b[1] - z0) + abs(b[2] - x1) + abs(b[3] - z1)
        if best is None or d < best[0]:
            best = (d, p)
    return best[1] if best and best[0] < tol * 4 else None


def balconies():
    out = []
    r1 = polys_from_layer('R1', 'Balcons')
    r2 = polys_from_layer('R2', 'Balcons')
    a1 = pick(r1, (-6.96, 3.63, -2.76, 4.89))
    out.append(dict(id='balcon-r1-a', name='Balcon R+1-A', name_nl='Balkon slaapkamer 2', level=LEVELS['G1'], area_plan=4.68,
                    poly=ring(a1.exterior.coords[:-1]), area_calc=R(a1.area)))
    b1 = unary_union([p for p in r1 if p.bounds[0] > -0.3 and p.bounds[1] > 4.2]).buffer(0.01).buffer(-0.01)
    b1 = max(b1.geoms, key=lambda q: q.area) if hasattr(b1, 'geoms') else b1
    out.append(dict(id='balcon-r1-b', name='Balcon R+1-B', name_nl='Balkon slaapkamers 3 tot 5', level=LEVELS['D1'], area_plan=12.52,
                    poly=ring(b1.exterior.coords[:-1]), area_calc=R(b1.area)))
    a2 = pick(r2, (-11.35, 3.49, -2.7, 5.01))
    out.append(dict(id='balcon-r2-a', name='Balcon R+2-A', name_nl='Balkon salon', level=LEVELS['G2'], area_plan=9.44,
                    poly=ring(a2.exterior.coords[:-1]), area_calc=R(a2.area)))
    b2 = unary_union([p for p in r2 if p.bounds[0] > -0.3 and p.bounds[1] > 4.2]).buffer(0.01).buffer(-0.01)
    b2 = max(b2.geoms, key=lambda q: q.area) if hasattr(b2, 'geoms') else b2
    out.append(dict(id='balcon-r2-b', name='Balcon filant R+2-B', name_nl='Doorlopend balkon bibliotheek en loggia', level=LEVELS['D2'],
                    area_plan=11.35, poly=ring(b2.exterior.coords[:-1]), area_calc=R(b2.area)))
    # bordes onderaan de buitentrap (zelfde tekening op R+1 en R+2): op terraspeil
    land = unary_union([p for p in r1 if p.bounds[2] < -0.2 and p.bounds[1] > 3.9 and p.bounds[0] > -2.7]).buffer(0.01).buffer(-0.01)
    land = max(land.geoms, key=lambda q: q.area) if hasattr(land, 'geoms') else land
    out.append(dict(id='bordes-buitentrap', name='Bordes buitentrap', name_nl='Bordes onderaan de buitentrap', level=LEVELS['D0'],
                    poly=ring(land.exterior.coords[:-1]), area_calc=R(land.area), kind='terras'))
    return out


def pool():
    ps = polys_from_layer('RDC', 'Dalles')
    p = pick(ps, (-0.32, 1.22, 7.68, 3.8))
    return dict(id='bassin', name='Surface bassin', name_nl='Zwembad', area_plan=17.81, area_calc=R(p.area),
                poly=ring(p.exterior.coords[:-1]), water_level=LEVELS['D0'] - 0.12, depth=1.40,
                note='Kuip uit de laag Dalles van het plan; diepte 1,40 m aangenomen.')


def roofs():
    # uit de laag 'Toitures' (R+2): twee aparte zadeldaken met de nok evenwijdig aan de lange gevels
    left = [[-10.73, -7.01], [-2.10, -6.66], [-2.33, 5.26], [-12.17, 4.81]]
    right = [[-3.16, -6.66], [12.34, -6.62], [11.57, 5.49], [-3.16, 5.49]]
    pitch = 0.50
    knee = 2.50  # muurplaat boven de afgewerkte vloer R+2, aan de binnenzijde van de NO-gevel (NE)
    ridge_z = -0.63
    # binnenzijde NE-gevel R+2 ongeveer op z = -5.75
    rl = LEVELS['G2'] + knee + pitch * (ridge_z - (-5.75))
    rr = LEVELS['D2'] + knee + pitch * (ridge_z - (-5.62))
    skylights = [dict(c=[0.53, 0.2], w=0.78, h=1.09), dict(c=[5.6, 0.3], w=0.78, h=1.09), dict(c=[9.45, 0.2], w=0.78, h=1.09),
                 dict(c=[-4.38, 0.4], w=0.78, h=0.97)]
    return [
        dict(id='dak-links', name='Dak volume NO (salon)', outline=left, ridge=[[-12.4, ridge_z], [-2.0, ridge_z]], ridge_height=R(rl),
             pitch=pitch, covering='lauze', skylights=[s for s in skylights if s['c'][0] < -2.5]),
        dict(id='dak-rechts', name='Dak volume SE (keuken, bibliotheek)', outline=right, ridge=[[-3.3, ridge_z], [12.5, ridge_z]],
             ridge_height=R(rr), pitch=pitch, covering='lauze', skylights=[s for s in skylights if s['c'][0] > -2.5]),
    ]


def fixtures(key):
    F = EX['floors'][key]['lines']
    keep = ['Intérieur   Mobilier', 'Sanitaire', 'Elements menuiser', 'Intérieur   Cuisine', 'Cheminée',
            'Intérieur   Equipement Technique']
    out = {}
    for k in keep:
        if k in F:
            out[k.replace('Intérieur   ', '').strip()] = [[R(v) for v in s] for s in F[k] if math.hypot(s[2] - s[0], s[3] - s[1]) > 0.02]
    return out


# ---------------------------------------------------------------- muurstukken met eigen onder- en bovenhoogte
import shapely
from shapely.geometry import MultiPoint

def zone_cells(zones, env):
    """Voronoi-cellen per zone (op basis van punten om de 5 cm op de zonerand)."""
    pts, owner = [], []
    for i, z in enumerate(zones):
        g = Polygon(z['poly'], z['holes'])
        b = g.exterior; L = b.length; n = max(12, int(L / 0.05))
        for k in range(n):
            p = b.interpolate(k * L / n); pts.append((p.x, p.y)); owner.append(i)
    vd = shapely.voronoi_polygons(MultiPoint(pts), extend_to=env, ordered=True)
    cells = [[] for _ in zones]
    for c, i in zip(vd.geoms, owner):
        cells[i].append(c)
    return [unary_union(c).buffer(0) for c in cells]


def zone_level_for_stack(z):
    if z.get('level') is not None:
        return z['level']
    return None


def roof_of(z):
    if z.get('part') == 'G':
        return 'dak-links'
    if z.get('part') == 'D':
        return 'dak-rechts'
    xs = [p[0] for p in z['poly']]
    return 'dak-links' if sum(xs) / len(xs) < -1.9 else 'dak-rechts'



def _orect(c, u, w, a, b):
    n = (-u[1], u[0])
    pts = [(c[0] + u[0] * s * w / 2 + n[0] * t, c[1] + u[1] * s * w / 2 + n[1] * t) for s, t in [(-1, a), (1, a), (1, b), (-1, b)]]
    return Polygon(pts)


def fill_openings(W, openings):
    """In het plan is de muur bij elke opening onderbroken. Vul de opening terug met de muurdikte van de
    aangrenzende muurstukken (projectie op de normaal), begrensd tot de diepte van het openingssymbool."""
    fills = []
    for o in openings:
        c, u, w = o['c'], o['u'], o['width']
        d0, d1 = o['depth']
        n = (-u[1], u[0])
        ts = []
        for side in (-1, 1):
            s0, s1 = (w / 2, w / 2 + 0.16)
            pts = [(c[0] + u[0] * side * s * 1 + n[0] * t, c[1] + u[1] * side * s + n[1] * t) for s, t in [(s0, d0 - 0.3), (s1, d0 - 0.3), (s1, d1 + 0.3), (s0, d1 + 0.3)]]
            stub = W.intersection(Polygon(pts))
            if stub.is_empty or stub.area < 1e-4:
                continue
            for g in (stub.geoms if hasattr(stub, 'geoms') else [stub]):
                if g.geom_type != 'Polygon':
                    continue
                for x, y in g.exterior.coords:
                    ts.append((x - c[0]) * n[0] + (y - c[1]) * n[1])
        if ts:
            a, b = max(min(ts), d0 - 0.05), min(max(ts), d1 + 0.05)
        else:
            a, b = d0, d1
        if b - a < 0.03:
            a, b = d0, d1
        o['wall_t'] = [R(a), R(b)]
        fills.append(_orect(c, u, w + 0.004, a, b))
    if not fills:
        return W
    return unary_union([W] + fills).buffer(0)


def wall_pieces(floors_out):
    env = box(-16, -12, 16, 12)
    keys = ['RDC', 'R1', 'R2']
    cells = {}
    usable = {}
    for f in floors_out:
        zs = [z for z in f['zones'] if z['type'] != 'vide' and z.get('level') is not None]
        usable[f['id']] = zs
        cells[f['id']] = zone_cells(zs, env)
    out = {}
    for k, key in enumerate(keys):
        F = EX['floors'][key]
        W = unary_union([Polygon(r['outer'], r['holes']) for r in F['wall_union']]).buffer(0)
        fo = next(f for f in floors_out if f['id'] == key)
        W = fill_openings(W, fo['openings'])
        zs = usable[key]; cs = cells[key]
        # R+2: muren tussen volume links en volume rechts horen bij het hoge volume (rechts)
        assign = list(range(len(zs)))
        pieces = []
        for i, (z, c) in enumerate(zip(zs, cs)):
            p = W.intersection(c)
            if p.is_empty:
                continue
            owner = z
            if key == 'R2' and roof_of(z) == 'dak-links':
                # muurdelen binnen 0,35 m van een zone van het hoge volume gaan naar die zone (zij lopen door tot het hoge dak)
                Dz = [q for q in zs if roof_of(q) == 'dak-rechts']
                Dbuf = unary_union([Polygon(q['poly'], q['holes']).buffer(0.35) for q in Dz]).buffer(0)
                near_p, far_p = p.intersection(Dbuf), p.difference(Dbuf)
                for g in (far_p.geoms if hasattr(far_p, 'geoms') else [far_p]):
                    if g.geom_type == 'Polygon' and g.area > 1e-4:
                        pieces.append((g, z))
                for g in (near_p.geoms if hasattr(near_p, 'geoms') else [near_p]):
                    if g.geom_type == 'Polygon' and g.area > 1e-4:
                        q0 = min(Dz, key=lambda q: Polygon(q['poly'], q['holes']).distance(g))
                        pieces.append((g, q0))
                continue
            for g in (p.geoms if hasattr(p, 'geoms') else [p]):
                pieces.append((g, owner))
        res = []
        for g, z in pieces:
            base = -1.30 if key == 'RDC' else z['level']
            if key == 'R2':
                top = roof_of(z)
                # opdelen langs de nok zodat de kopgevels hun driehoek krijgen
                parts = [g.intersection(box(-20, -20, 20, -0.63)), g.intersection(box(-20, -0.63, 20, 20))]
                for q in parts:
                    for h in (q.geoms if hasattr(q, 'geoms') else [q]):
                        if h.geom_type == 'Polygon' and h.area > 1e-4:
                            res.append(dict(zone=z['id'], base=R(base), top=top, g=h))
                continue
            nxt = keys[k + 1]
            for z2, c2 in zip(usable[nxt], cells[nxt]):
                q = g.intersection(c2)
                for h in (q.geoms if hasattr(q, 'geoms') else [q]):
                    if h.geom_type == 'Polygon' and h.area > 1e-4:
                        top = z2['level']
                        if top <= base + 0.01:
                            continue
                        res.append(dict(zone=z['id'], base=R(base), top=R(top), g=h))
        # samenvoegen van stukken met dezelfde zone, onder- en bovenkant
        groups = {}
        for r in res:
            groups.setdefault((r['zone'], r['base'], r['top']), []).append(r['g'])
        merged = []
        for (zid, b, t), ps in groups.items():
            u = unary_union([q.buffer(0) for q in ps]).buffer(0)
            u = shapely.set_precision(u, 0.001)
            for h in (u.geoms if hasattr(u, 'geoms') else [u]):
                if h.geom_type == 'Polygon' and h.area > 1e-4:
                    merged.append(dict(zone=zid, base=b, top=t, poly=ring(h.exterior.coords[:-1]),
                                       holes=[ring(r.coords[:-1]) for r in h.interiors]))
        out[key] = merged
        print('  muurstukken', key, len(merged))
    return out


def opening_levels(f):
    zs = [z for z in f['zones'] if z.get('level') is not None]
    polys = [(Polygon(z['poly'], z['holes']), z) for z in zs]
    for o in f['openings']:
        c = o['c']; u = o['u']; n = (-u[1], u[0]); a, b = o['depth']
        found = []
        for t in (b + 0.25, a - 0.25, b + 0.5, a - 0.5):
            p = Point(c[0] + n[0] * t, c[1] + n[1] * t)
            best = None
            for g, z in polys:
                d = g.distance(p)
                if d < 0.3 and (best is None or d < best[0]):
                    best = (d, z)
            if best:
                z = best[1]
                lv = z['level']
                if z['type'] == 'trap':
                    st = next(s for s in manual.STAIRS if s['id'] == z['stair'])
                    # bovenaan of onderaan de trap?
                    p0 = st['path'][0]; p1 = st['path'][-1]
                    lv = st['frm'] if math.dist(p0, (p.x, p.y)) < math.dist(p1, (p.x, p.y)) else st['to']
                found.append((lv, z['id']))
        if found:
            o['level'] = max(l for l, _ in found)
            o['zones'] = sorted(set(zid for _, zid in found))
        else:
            o['level'] = None
            print('   !! geen peil voor opening', o['id'])


def main():
    floors = []
    FIX = {}
    names = {'RDC': 'Rez-de-chaussee (benedenverdieping)', 'R1': 'R+1 (slaapverdieping)', 'R2': 'R+2 (leefverdieping)'}
    for key in ('RDC', 'R1', 'R2'):
        fp = footprint(key)
        ops = []
        for o in RJ[key]['openings']:
            if o['id'] in DROP_FINAL:
                continue
            d = classify(o, key)
            fx = OPENING_FIX.get(o['id'], {})
            d.update({k: v for k, v in fx.items() if k not in ('frame_point',)})
            side = outside_side(fp, d)
            d['exterior'] = side != 0
            if side:
                d['out'] = side  # buitenzijde langs +n (1) of -n (-1)
            # positie van het kader in n-richting
            a, b = d['depth']
            if fx.get('frame_point'):
                fpnt = fx['frame_point']; n = (-d['u'][1], d['u'][0])
                d['frame_t'] = R((fpnt[0] - d['c'][0]) * n[0] + (fpnt[1] - d['c'][1]) * n[1])
            elif side:
                # buitenschrijnwerk op ongeveer een derde van de muurdikte vanaf de buitenzijde
                d['frame_t'] = R(b - (b - a) * 0.33 if side > 0 else a + (b - a) * 0.33)
            else:
                d['frame_t'] = R((a + b) / 2)
            ops.append(d)
        floors.append(dict(id=key, name=names[key], page=manual.__dict__.get('PAGES', {}).get(key, None),
                           walls=walls_for(key), openings=ops, zones=zones_for(key),
                           footprint=ring(fp.exterior.coords[:-1]) if fp.geom_type == 'Polygon' else None))
        FIX[key] = fixtures(key)
    for f in floors:
        opening_levels(f)
        for o in f['openings']:
            if o['id'] == 'R2-auto7':   # Fe-14 voor de liftkoker: peil van de salon
                o['level'] = LEVELS['G2']
    for f in floors:
        # vloerplaat per zone: zone 12 cm onder de muren doorgetrokken, binnen de buitencontour (loggia: tot de gevellijn)
        fp = Polygon(f['footprint']) if f.get('footprint') else None
        F = EX['floors'][f['id']]
        W = unary_union([Polygon(r['outer'], r['holes']) for r in F['wall_union']]).buffer(0)
        for z in f['zones']:
            if z['type'] in ('vide', 'trap'):
                continue
            g = Polygon(z['poly'], z['holes']).buffer(0)
            e = g.buffer(0.14, join_style=2, mitre_limit=2.5)
            lim = W.union(g)
            if fp is not None and not z.get('exterior'):
                lim = lim.intersection(fp.buffer(0.02, join_style=2))
            e = e.intersection(lim).buffer(0)
            e = max(e.geoms, key=lambda q: q.area) if hasattr(e, 'geoms') else e
            e = shapely.set_precision(e.simplify(0.003), 0.001)
            e = max(e.geoms, key=lambda q: q.area) if hasattr(e, 'geoms') else e
            z['floor_poly'] = ring(e.exterior.coords[:-1])
            z['floor_holes'] = [ring(h.coords[:-1]) for h in e.interiors]
    pieces = wall_pieces(floors)
    for f in floors:
        f['wall_pieces'] = pieces[f['id']]
    stairs = []
    for s in manual.STAIRS:
        L = 0
        for p, q in zip(s['path'][:-1], s['path'][1:]):
            L += math.dist(p, q)
        stairs.append(dict(s, length=R(L), rise=R((s['to'] - s['frm']) / s['risers']), going=R(L / max(s['risers'] - 1, 1))))
    data = dict(
        meta=dict(
            name='Chalet Megeve', project='ST PAUL, APD plans de principe (26-09-24)', source='plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf',
            scale='1:75 op A3', units='m', pt_to_m=PT_TO_M, origin_pt=list(ORIGIN_PT),
            axes='x = rechts op het plan (SE), z = omlaag op het plan (SO), y = hoogte (peil, m)',
            plan_up_azimuth_deg=45, orientation={'plan_boven': 'NE', 'plan_onder': 'SO', 'plan_links': 'NO', 'plan_rechts': 'SE'},
            note='Plans de principe: dit model is een ontwerpvisualisatie. Gevels, dak en terrein zijn interpretaties (zie NOTES/assumpties.md).',
            slab=SLAB),
        levels=LEVELS,
        floors=floors,
        stairs=stairs,
        stair_landings=manual.STAIR_LANDINGS,
        lift=dict(manual.LIFT, stops=[dict(floor='RDC', level=LEVELS['G0'], label='Asc. RDC'),
                                      dict(floor='R1', level=LEVELS['G1'], label='Asc. R+1'),
                                      dict(floor='R2', level=LEVELS['G2'], label='Asc. R+2')]),
        balconies=balconies(),
        pool=pool(),
        roofs=roofs(),
        site=dict(terrain_ne=0.0, terrain_so_left=0.0, terrace_so_right=LEVELS['D0'], note='Terreinpeilen afgeleid uit de deur- en raampeilen; zie assumpties.'),
    )
    json.dump(data, open('data/chalet.json', 'w'), ensure_ascii=False, indent=1)
    # vast meubilair van LVB (lijnen per laag): referentie voor de inrichting, apart bestand
    json.dump(FIX, open('data/plan-fixtures.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('chalet.json', round(len(json.dumps(data)) / 1024), 'kB')
    for f in floors:
        print(f['id'], 'muren', len(f['walls']), 'openingen', len(f['openings']), 'zones', len(f['zones']))


if __name__ == '__main__':
    main()
