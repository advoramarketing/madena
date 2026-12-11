# Tekent per verdieping een werkplan met raster (1 m), zones, muren, openingen en trappen, voor het ontwerpen van de inrichting.
import json, sys
from PIL import Image, ImageDraw, ImageFont
import math
S = json.load(open('data/chalet.json'))
out = sys.argv[1]
part = sys.argv[2] if len(sys.argv) > 2 else 'all'
TH = math.radians(4.6)  # gebouwhoek: lokale assen a (langs de gevels) en b
K = 120
X0, X1, Z0, Z1 = {'G': (-12.0, 0.5, -6.8, 4.8), 'D': (-1.5, 11.8, -6.8, 4.8)}.get(part, (-12.5, 12.5, -7.0, 5.5))
W, H = int((X1 - X0) * K), int((Z1 - Z0) * K)
def L(p): return (p[0] * math.cos(TH) + p[1] * math.sin(TH), -p[0] * math.sin(TH) + p[1] * math.cos(TH))
def P(p):
    q = L(p)
    return ((q[0] - X0) * K, (q[1] - Z0) * K)
def PL(q): return ((q[0] - X0) * K, (q[1] - Z0) * K)
try:
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except Exception:
    F = FB = ImageFont.load_default()
cols = {'G': (235, 225, 205), 'D': (215, 228, 235), None: (230, 230, 230)}
for fl in S['floors']:
    im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
    for zz in range(int(Z0), int(Z1) + 1):
        for xx in range(int(X0), int(X1) + 1):
            pass
    for z in fl['zones']:
        c = cols.get(z['part'], (230, 230, 230))
        if z['type'] == 'vide': c = (200, 200, 200)
        if z['type'] == 'trap': c = (225, 240, 220)
        d.polygon([P(p) for p in z['poly']], fill=c, outline=(150, 150, 150))
        for h in z.get('holes', []): d.polygon([P(p) for p in h], fill='white')
    for i in range(int(X0 * 2) - 1, int(X1 * 2) + 2):
        x = i / 2
        d.line([PL((x, Z0)), PL((x, Z1))], fill=(120, 120, 255) if i % 2 == 0 else (205, 205, 255), width=1)
        if i % 2 == 0:
            d.text((PL((x, Z0))[0] + 2, 2), str(int(x)), fill=(60, 60, 200), font=FB)
            d.text((PL((x, Z0))[0] + 2, H - 18), str(int(x)), fill=(60, 60, 200), font=FB)
    for i in range(int(Z0 * 2) - 1, int(Z1 * 2) + 2):
        zq = i / 2
        d.line([PL((X0, zq)), PL((X1, zq))], fill=(120, 120, 255) if i % 2 == 0 else (205, 205, 255), width=1)
        if i % 2 == 0:
            d.text((2, PL((X0, zq))[1] + 2), str(int(zq)), fill=(60, 60, 200), font=FB)
            d.text((W - 24, PL((X0, zq))[1] + 2), str(int(zq)), fill=(60, 60, 200), font=FB)
    for w in fl['walls']:
        d.polygon([P(p) for p in w['outer']], fill=(70, 70, 70))
        for h in w['holes']: d.polygon([P(p) for p in h], fill='white')
    for o in fl['openings']:
        c, u, wd = o['c'], o['u'], o['width']
        a = (c[0] - u[0] * wd / 2, c[1] - u[1] * wd / 2); b = (c[0] + u[0] * wd / 2, c[1] + u[1] * wd / 2)
        t = o['type']
        col = (40, 110, 255) if t in ('fenetre', 'vitrage-fixe') else (170, 60, 200) if t in ('porte-fenetre', 'baie-coulissante') else (230, 40, 40)
        d.line([P(a), P(b)], fill=col, width=7)
        lab = (o['code'] or '') + ('' if t in ('fenetre',) else ' ' + t.replace('porte-', 'p-')) + (' s%.2f' % o['sill'] if o['sill'] > 0.05 else '')
        d.text((P(c)[0] + 4, P(c)[1] + 4), lab.strip(), fill=col, font=F)
        if o.get('hinge') and o.get('swing'):
            h, sw = o['hinge'], o['swing']
            d.line([P(h), P((h[0] + sw[0] * wd, h[1] + sw[1] * wd))], fill=(230, 40, 40), width=2)
    FX = json.load(open('data/plan-fixtures.json')).get(fl['id'], {})
    fcol = {'Mobilier': (200, 110, 0), 'Sanitaire': (0, 150, 150)}
    for lay, segs in FX.items():
        for sg in segs:
            d.line([P((sg[0], sg[1])), P((sg[2], sg[3]))], fill=fcol.get(lay, (150, 90, 150)), width=2)
    import os
    FURN = json.load(open(os.environ['FURN'])) if os.environ.get('FURN') else None
    if FURN:
        for c in FURN['colliders']:
            if not c['room'] or not c['room'].startswith(fl['id'] + '-'): continue
            d.polygon([P(p) for p in c['poly']], outline=(220, 90, 0), fill=(255, 220, 170), width=2)
            pc = P((sum(p[0] for p in c['poly']) / 4, sum(p[1] for p in c['poly']) / 4))
            d.text((pc[0] - 10, pc[1] - 6), c['label'][:10], fill=(150, 60, 0), font=F)
        for l in FURN['lights']:
            if not l['room'] or not l['room'].startswith(fl['id'] + '-'): continue
            q = P((l['p'][0], l['p'][2]))
            d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], fill=(255, 190, 0))
    for st in S['stairs']:
        if fl['id'] in st['floors']:
            d.line([P(p) for p in st['path']], fill=(0, 140, 0), width=3)
            d.text(P(st['path'][0]), '%s %.2f>%.2f' % (st['id'], st['frm'], st['to']), fill=(0, 110, 0), font=F)
    d.polygon([P(p) for p in S['lift']['shaft']], outline=(200, 0, 120), width=3)
    if fl['id'] == 'RDC': d.polygon([P(p) for p in S['pool']['poly']], outline=(0, 160, 200), width=3)
    for z in fl['zones']:
        xs = [L(p)[0] for p in z['poly']]; zs = [L(p)[1] for p in z['poly']]
        cx, cz = sum(xs) / len(xs), sum(zs) / len(zs)
        if z['type'] in ('vide',): continue
        lab = '%s\n%s %s %.1fm2' % (z['id'].split('-', 1)[1], z['type'], z['level'], z['area_calc'])
        d.multiline_text((PL((cx, cz))[0] - 40, PL((cx, cz))[1] - 10), lab, fill=(0, 0, 0), font=FB if z['area_calc'] > 5 else F)
    im.save('%s/plan_%s_%s.png' % (out, fl['id'], part))
print('ok')
