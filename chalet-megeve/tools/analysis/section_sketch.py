"""Schematische langsdoorsnede (gezien vanuit het zuidwesten) met de peilen per zone. Uitvoer: NOTES/validatie/doorsnede_peilen.png"""
import json
from PIL import Image, ImageDraw, ImageFont
D = json.load(open('data/chalet.json'))
L = D['levels']; roofs = {r['id']: r for r in D['roofs']}
S = 55; X0, X1, Y0, Y1 = -13, 13.5, -2.2, 12.6
W, H = int((X1 - X0) * S), int((Y1 - Y0) * S)
im = Image.new('RGB', (W, H), (250, 247, 240)); d = ImageDraw.Draw(im)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
T = lambda x, y: ((x - X0) * S, (Y1 - y) * S)
def rect(x0, y0, x1, y1, fill, outline=(60, 50, 40)):
    d.rectangle([T(x0, y1), T(x1, y0)], fill=fill, outline=outline)
slab = D['meta']['slab']
# terrein
d.polygon([T(X0, -2.2), T(X0, 0.0), T(-11.6, 0.0), T(-11.6, -2.2)], fill=(190, 175, 150))
d.polygon([T(11.8, -2.2), T(11.8, 1.05), T(X1, 1.05), T(X1, -2.2)], fill=(190, 175, 150))
# volumes
GX = (-11.2, -1.6); DX = (-1.6, 11.6)
stone = (205, 198, 186); wood = (196, 160, 120); room = (255, 252, 246)
rect(GX[0], -1.3, GX[1], L['G0'], stone); rect(DX[0], -1.3, DX[1], L['D0'], stone)
rect(2.3, -1.3, 6.4, L['GYM'], stone)
zones = [
    (GX, 'G0', 'G1', 'RDC links -1,00: Dgt 1, wasruimte, massage, skiroom'),
    (GX, 'G1', 'G2', 'R+1 links +2,30: slaapkamers 1 en 2'),
    (DX, 'D0', 'D1', 'RDC rechts +1,05: inkom, wellness, techniek'),
    (DX, 'D1', 'D2', 'R+1 rechts +3,66: slaapkamers 3, 4, 5'),
]
for (xa, xb), a, b, txt in zones:
    rect(xa, L[a], xb, L[b] - slab, room)
    rect(xa, L[b] - slab, xb, L[b], (150, 140, 128))
    d.text(T(xa + 0.2, L[a] + 0.45), txt, fill=(40, 30, 20), font=f)
# fitness op +0,11
rect(2.3, L['GYM'], 6.4, L['D1'] - slab, (240, 236, 226))
d.text(T(2.45, L['GYM'] + 0.3), 'fitness +0,11', fill=(40, 30, 20), font=f)
# R+2 met dak
for (xa, xb), lev, rid, txt in [(GX, 'G2', 'dak-links', 'R+2 links +4,86: salon, eetkamer'), (DX, 'D2', 'dak-rechts', 'R+2 rechts +6,31: keuken, bibliotheek, loggia')]:
    r = roofs[rid]; top = r['ridge_height']
    knee = L[lev] + 2.5
    d.polygon([T(xa, L[lev]), T(xb, L[lev]), T(xb, top), T(xa, top)], fill=room, outline=(60, 50, 40))
    d.text(T(xa + 0.2, L[lev] + 0.45), txt, fill=(40, 30, 20), font=f)
    d.line([T(xa - 0.4, top), T(xb + 0.4, top)], fill=(120, 40, 30), width=4)
    d.text(T(xa + 0.2, top + 0.45), f'nok {top:.2f} (helling {int(r["pitch"]*100)}%)', fill=(120, 40, 30), font=f)
    d.line([T(xa, knee), T(xb, knee)], fill=(180, 120, 90), width=1)
    d.text(T(xb - 3.6, knee + 0.35), f'muurplaat {knee:.2f}', fill=(150, 90, 60), font=f)
# peillijnen
for k, v in L.items():
    d.line([T(X1 - 1.1, v), T(X1 - 0.2, v)], fill=(30, 70, 160), width=2)
    d.text(T(X1 - 1.05, v + 0.32), f'{v:+.2f}', fill=(30, 70, 160), font=f)
# trappen schematisch
d.line([T(-3.6, L['G0']), T(-0.7, L['D0'])], fill=(30, 110, 60), width=4)
d.text(T(-4.0, L['G0'] - 0.25), 'trap Dgt 1 > inkom (12 x 17,1 cm)', fill=(30, 110, 60), font=f)
d.line([T(-3.6, L['G1']), T(-1.7, L['D1'])], fill=(30, 110, 60), width=4)
d.line([T(-3.9, L['G2']), T(-1.75, L['D2'])], fill=(30, 110, 60), width=4)
d.line([T(0.3, L['D0']), T(1.5, L['D1'])], fill=(30, 110, 60), width=4)
d.line([T(0.3, L['D1']), T(1.5, L['D2'])], fill=(30, 110, 60), width=4)
d.text(T(0.6, L['D0'] + 1.6), 'hoofdtrap', fill=(30, 110, 60), font=f)
# lift
rect(-4.0, L['G0'], -2.2, L['G2'] + 2.6, None, outline=(200, 0, 110))
d.text(T(-3.95, L['G2'] + 2.4), 'lift', fill=(200, 0, 110), font=f)
d.text((12, 8), 'Schematische langsdoorsnede, gezien vanuit het zuidwesten (NO links, SE rechts). Peilen in m.', fill=(20, 20, 20), font=fb)
im.save('NOTES/validatie/doorsnede_peilen.png'); print('ok', im.size)
