#!/usr/bin/env python3
"""Bouwt de fotorealistische wandeling in tour/.

Leest de renders (PNG, 16:9) uit een map, zet ze om naar JPG en miniaturen,
en schrijft tour/data.js met ruimtes, teksten, doorklikpunten, plattegronden en rondleiding.

Gebruik: python3 tools/tour/build.py <map met renders> [--debug <map>]
"""
import json, os, re, sys, math
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'tour')
REN = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'export', 'renders', 'tour')
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None

spec = json.load(open(os.path.join(ROOT, 'data', 'chalet.json'), encoding='utf-8'))
meta = json.load(open(os.path.join(HERE, 'meta.json'), encoding='utf-8'))

def safe(s):
    return re.sub(r'[^\w-]', '_', s, flags=re.ASCII)

# ------------------------------------------------------------------ standpunten per ruimte
VIEWS = {
    'RDC-Entrée': ['a', 'b'], 'RDC-Espace_wellness': ['a', 'b'], 'RDC-Salle_de_sport': ['a', 'b'],
    'RDC-Ski_room': ['b', 'a'], 'RDC-Massage': ['a'], 'RDC-Buanderie': ['b'], 'RDC-Dgt_1': ['a'],
    'RDC-WC_invités_rdc': ['a'], 'RDC-Local_Technique': ['a'],
    'R1-Chambre_1': ['a', 'b'], 'R1-Chambre_2': ['a'], 'R1-Chambre_3': ['a', 'b'], 'R1-Chambre_4': ['a'],
    'R1-Chambre_5_master': ['a', 'b'], 'R1-Sdb_1': ['a'], 'R1-Sdb_2': ['a'], 'R1-Sdb_3': ['a'], 'R1-Sdb_4': ['a'],
    'R1-Sdb_5': ['a', 'b'], 'R1-WC_1': ['a'], 'R1-WC_2': ['a'], 'R1-WC_3': ['a'], 'R1-WC_4': ['a'], 'R1-WC_5': ['a'],
    'R1-Dgt_2': ['b'], 'R1-Dgt_3': ['b'], 'R1-Rgt': ['a'],
    'R2-Salon_réception': ['a', 'b'], 'R2-Salle_à_manger': ['a', 'b'], 'R2-Cuisine': ['a', 'b'],
    'R2-Arrière_cuisine': ['a'], 'R2-Coin_biblio': ['a', 'b'], 'R2-Logia': ['a'], 'R2-Circulation': ['a'],
    'R2-Ch_-': ['b'], 'R2-Ch_+': ['a'], 'R2-Wc_invités_étage': ['a'],
}

# buitenruimtes: (id, naam, [(bestand, label)])
OUTSIDE = [
    ('X-chalet', 'Het chalet', [('buiten-5', 'Avond'), ('buiten-1', 'Zuidwest'), ('buiten-2', 'Zuidoost'), ('buiten-3', 'Noordoost')]),
    ('X-voordeur', 'Voordeur', [('buiten-10', None)]),
    ('X-terras', 'Terras', [('buiten-9', None)]),
]

NAMES = {'R1-Dgt_2': 'Overloop links', 'R1-Dgt_3': 'Overloop hoofdtrap', 'RDC-Dgt_1': 'Gang beneden',
         'R2-Circulation': 'Overloop leefverdieping', 'R2-Arrière_cuisine': 'Bijkeuken', 'R2-Logia': 'Loggia',
         'R1-Rgt': 'Linnenkamer', 'R2-Wc_invités_étage': 'Gastentoilet boven', 'RDC-Espace_wellness': 'Wellness en zwembad'}

TEXT = {
    'X-chalet': 'Twee volumes in oud lariks op een sokkel van natuursteen, onder daken van lauze. Het chalet ligt tussen de sparren, met de bergen op de achtergrond.',
    'X-voordeur': 'De aankomst. Een voordeur in oud eiken in een gevel van natuursteen, met licht dat van binnen naar buiten valt.',
    'X-terras': 'Het terras bij valavond: een lange tafel, zetels rond de vuurschaal en een warme jacuzzi, met het verlichte huis erachter.',
    'RDC-Entrée': 'Een warme ontvangst na de sneeuw. Wanden in oud lariks, een bank in cognac leer en zacht licht over kalkpleister. Van hier vertrekt de trap naar de slaapverdieping.',
    'RDC-Espace_wellness': 'Water, steen en hout in gedempt licht. Het binnenzwembad ligt als een stille spiegel onder een plafond van oud hout, met de sauna en de ligbedden ernaast.',
    'RDC-Salle_de_sport': 'Trainen met zicht op de sneeuw. Loopband, fiets en roeitoestel tegen een wand van eiken latten, met een schuifraam naar het terras.',
    'RDC-Ski_room': 'Van de piste meteen naar binnen. Maatkasten in eik met verwarmde schoenendrogers, een bank in cognac leer en een vloer in leisteen.',
    'RDC-Massage': 'Een gedempte behandelkamer met massagetafels, een stenen waskom en kaarslicht. Het raam kijkt uit op de bergen.',
    'RDC-Buanderie': 'De wasruimte, strak en praktisch: hoge kasten in eik, wasmachine en droogkast in een nis en een diepe spoelbak.',
    'RDC-Dgt_1': 'De gang van de benedenverdieping. De trap met verlichte treden leidt naar de inkom, de deuren naar skiroom, massage en wasruimte.',
    'RDC-WC_invités_rdc': 'Het gastentoilet: een stenen waskom op een plank van oud eiken, bronzen kraanwerk en een ronde spiegel met zacht licht.',
    'RDC-Local_Technique': 'De technische ruimte naast het zwembad, met warmtepomp, boiler en filtering. Netjes afgewerkt en goed bereikbaar voor onderhoud.',
    'R1-Chambre_1': 'Een ruime gastenkamer in gebroken wit en bosgroen, met een plafond van oud hout, een schrijftafel aan het raam en een eigen badkamer.',
    'R1-Chambre_2': 'Wijnrode wol tegen een wand van oud lariks. Een maatkast in eik, een leesfauteuil en een eigen badkamer.',
    'R1-Chambre_3': 'Een kamer met een eigen balkon en zicht op het dal. Mosgroene accenten, een console in notelaar en een hoofdbord in bouclé.',
    'R1-Chambre_4': 'Rustige tinten van taupe en linnen, een wand in oud hout achter het bed en een raam op de sparren.',
    'R1-Chambre_5_master': 'De mastersuite: een groot bed met hoofdbord in bouclé, een bank in cognac leer en een schuifraam naar het balkon met zicht op het dorp.',
    'R1-Sdb_1': 'Een badkamer in warme natuursteen, met een wastafel uit travertijn, bronzen kraanwerk en een inloopdouche.',
    'R1-Sdb_2': 'Een dubbele wastafel in wit marmer, twee ronde spiegels met zacht licht en een inloopdouche.',
    'R1-Sdb_3': 'Een dubbele wastafel uit travertijn tegen een wand van oud hout, met een inloopdouche achter glas.',
    'R1-Sdb_4': 'Wit marmer, zwart kraanwerk en twee ronde spiegels, met een ruime inloopdouche.',
    'R1-Sdb_5': 'De masterbadkamer. Een vrijstaand bad uit één blok kalksteen bij het raam, een dubbele wastafel in travertijn en een olijfboom in het licht.',
    'R1-Dgt_2': 'De overloop van het linkervolume, met de trap in eik en staal en de deuren naar slaapkamer 1 en 2.',
    'R1-Dgt_3': 'De overloop bij de hoofdtrap. Een raam op de sparren, een bankje met schapenvacht en de deuren naar slaapkamer 3, 4 en de mastersuite.',
    'R1-Rgt': 'De linnenkamer: open rekken voor handdoeken, plaids en manden, binnen handbereik van alle slaapkamers.',
    'R2-Salon_réception': 'De leefruimte onder de nok. Oude balken, een haard in ruwe steen en diepe zetels in bouclé rond een salontafel van oud eiken.',
    'R2-Salle_à_manger': 'Een lange tafel in oud eiken onder een wolk van geblazen glas. De eetkamer ligt in het verlengde van de salon.',
    'R2-Cuisine': 'Een maatkeuken in donker eiken en wit marmer, met een eiland onder een stalen dampkap. De bijkeuken ligt erachter, de bibliotheek ernaast.',
    'R2-Arrière_cuisine': 'De bijkeuken voor het zware werk: een professioneel fornuis, een diepe spoelbak en veel werkblad in marmer.',
    'R2-Coin_biblio': 'De bibliotheekhoek naast de keuken. Een diepe zetel, cognac leer en een boekenwand in eik, met de barkrukken aan het eiland vlakbij.',
    'R2-Logia': 'Het overdekte terras onder het dak. Zetels met schapenvachten, een lantaarn en het zicht op de besneeuwde sparren bij valavond.',
    'R2-Circulation': 'De overloop van de leefverdieping, tussen keuken, bibliotheek en loggia. Een fauteuil in cognac leer nodigt uit om even te blijven.',
    'R2-Ch_-': 'De diepvriescel achter de keuken, met inox rekken en ruimte voor een volledig seizoen.',
    'R2-Ch_+': 'De koelcel met voorraadkast, achter een deur van oud eiken: kaas, confituren en verse groenten vlak bij de keuken.',
    'R2-Wc_invités_étage': 'Het gastentoilet van de leefverdieping, met een verlichte wand in onyx en een stenen waskom.',
}
for n in '12345':
    TEXT['R1-WC_' + n] = ('Een apart toilet bij de mastersuite' if n == '5' else 'Een apart toilet bij slaapkamer ' + n) + ', afgewerkt in warme natuursteen met een bronzen bedieningsplaat.'

LINKS = {
    'X-chalet': ['X-voordeur', 'X-terras'],
    'X-voordeur': ['RDC-Entrée', 'X-terras', 'X-chalet'],
    'X-terras': ['RDC-Salle_de_sport', 'RDC-Espace_wellness', 'X-chalet'],
    'RDC-Entrée': ['RDC-Espace_wellness', 'RDC-Salle_de_sport', 'RDC-Dgt_1', 'R1-Dgt_3', 'X-voordeur'],
    'RDC-Espace_wellness': ['RDC-Entrée', 'RDC-Local_Technique', 'X-terras'],
    'RDC-Local_Technique': ['RDC-Espace_wellness'],
    'RDC-Salle_de_sport': ['RDC-Entrée', 'X-terras'],
    'RDC-Dgt_1': ['RDC-Ski_room', 'RDC-Massage', 'RDC-Buanderie', 'RDC-WC_invités_rdc', 'RDC-Entrée'],
    'RDC-Ski_room': ['RDC-Dgt_1'], 'RDC-Massage': ['RDC-Dgt_1'], 'RDC-Buanderie': ['RDC-Dgt_1'], 'RDC-WC_invités_rdc': ['RDC-Dgt_1'],
    'R1-Dgt_3': ['R1-Chambre_5_master', 'R1-Chambre_4', 'R1-Chambre_3', 'R1-Rgt', 'R1-Dgt_2', 'R2-Salon_réception', 'RDC-Entrée'],
    'R1-Dgt_2': ['R1-Chambre_1', 'R1-Chambre_2', 'R1-Dgt_3'],
    'R1-Rgt': ['R1-Dgt_3'],
    'R2-Salon_réception': ['R2-Salle_à_manger', 'R2-Circulation', 'R1-Dgt_3'],
    'R2-Salle_à_manger': ['R2-Salon_réception', 'R2-Circulation'],
    'R2-Circulation': ['R2-Cuisine', 'R2-Coin_biblio', 'R2-Logia', 'R2-Wc_invités_étage', 'R2-Salon_réception'],
    'R2-Cuisine': ['R2-Arrière_cuisine', 'R2-Coin_biblio', 'R2-Ch_+', 'R2-Ch_-', 'R2-Circulation'],
    'R2-Arrière_cuisine': ['R2-Cuisine'],
    'R2-Coin_biblio': ['R2-Cuisine', 'R2-Circulation', 'R2-Logia'],
    'R2-Logia': ['R2-Circulation', 'R2-Coin_biblio'],
    'R2-Ch_+': ['R2-Cuisine'], 'R2-Ch_-': ['R2-Cuisine'], 'R2-Wc_invités_étage': ['R2-Circulation'],
}
for n, dgt in (('1', 'R1-Dgt_2'), ('2', 'R1-Dgt_2'), ('3', 'R1-Dgt_3'), ('4', 'R1-Dgt_3'), ('5', 'R1-Dgt_3')):
    ch = 'R1-Chambre_5_master' if n == '5' else 'R1-Chambre_' + n
    LINKS[ch] = ['R1-Sdb_' + n, 'R1-WC_' + n, dgt]
    LINKS['R1-Sdb_' + n] = [ch]
    LINKS['R1-WC_' + n] = [ch]

ORDER = ['X-chalet', 'X-voordeur', 'T-RDC', 'RDC-Entrée', 'RDC-Espace_wellness', 'RDC-Local_Technique', 'RDC-Salle_de_sport', 'RDC-Dgt_1',
         'RDC-Ski_room', 'RDC-Massage', 'RDC-Buanderie', 'RDC-WC_invités_rdc',
         'T-R1', 'R1-Dgt_3', 'R1-Chambre_5_master', 'R1-Sdb_5', 'R1-WC_5', 'R1-Chambre_4', 'R1-Sdb_4', 'R1-WC_4', 'R1-Chambre_3', 'R1-Sdb_3', 'R1-WC_3', 'R1-Rgt',
         'R1-Dgt_2', 'R1-Chambre_1', 'R1-Sdb_1', 'R1-WC_1', 'R1-Chambre_2', 'R1-Sdb_2', 'R1-WC_2',
         'T-R2', 'R2-Salon_réception', 'R2-Salle_à_manger', 'R2-Circulation', 'R2-Cuisine', 'R2-Arrière_cuisine', 'R2-Ch_+', 'R2-Ch_-',
         'R2-Coin_biblio', 'R2-Logia', 'R2-Wc_invités_étage', 'X-terras']

ROUTE = [
    ('X-chalet', 0, 'Welkom in Megève. Twee volumes in oud hout en natuursteen, verlicht in de sneeuw.'),
    ('X-voordeur', 0, 'We komen aan bij de voordeur, in een gevel van natuursteen onder oud lariks.'),
    ('T-RDC', 0, 'Eerst het overzicht van de benedenverdieping: de inkom, de fitness en de wellness met het zwembad, met skiroom, massage en wasruimte in het andere volume.'),
    ('RDC-Entrée', 0, 'De inkom: oud hout, cognac leer en zacht licht. Het sas tussen de sneeuw en de warmte van het huis.'),
    ('RDC-Espace_wellness', 0, 'Naast de inkom ligt de wellness, met een binnenzwembad in natuursteen en de sauna aan het water.'),
    ('RDC-Espace_wellness', 1, 'Aan de andere kant van het bad staan de ligbedden, met kaarslicht en zicht naar buiten.'),
    ('RDC-Salle_de_sport', 0, 'Een paar treden lager de fitness, met een schuifraam naar het terras.'),
    ('RDC-Ski_room', 0, 'De skiroom: maatkasten in eik, verwarmde schoenendrogers en een eigen deur naar buiten.'),
    ('RDC-Massage', 0, 'Op hetzelfde peil de massageruimte, gedempt en warm, voor na een lange dag op de latten.'),
    ('R1-Dgt_3', 0, 'De trap in eik en staal brengt ons naar de slaapverdieping.'),
    ('T-R1', 0, 'De slaapverdieping van boven: vijf slaapkamers, elk met een eigen badkamer en toilet.'),
    ('R1-Chambre_5_master', 0, 'De mastersuite, met een eigen balkon en zicht op het dorp in de vallei.'),
    ('R1-Sdb_5', 0, 'In de masterbadkamer staat een vrijstaand bad uit één blok steen bij het raam.'),
    ('R1-Chambre_3', 0, 'De gastenkamers zijn gelijkwaardig ingericht. Deze heeft een eigen balkon.'),
    ('R1-Chambre_1', 0, 'Elke kamer heeft een eigen badkamer en een eigen kleuraccent in wol.'),
    ('T-R2', 0, 'Helemaal boven ligt de leefverdieping: salon en eetkamer onder de nok, met de keuken, de bibliotheek en de loggia ernaast.'),
    ('R2-Salon_réception', 0, 'Bovenaan het huis de salon, tot onder de nok, rond een haard in ruwe steen.'),
    ('R2-Salon_réception', 1, 'Diepe zetels in bouclé, poefs in cognac leer en een salontafel van oud eiken.'),
    ('R2-Salle_à_manger', 0, 'De eetkamer: een lange tafel in oud eiken onder een wolk van geblazen glas.'),
    ('R2-Cuisine', 0, 'Een halve verdieping hoger de keuken, in donker eiken en wit marmer, met de bijkeuken erachter.'),
    ('R2-Coin_biblio', 1, 'De bibliotheekhoek, de stilste plek van het huis.'),
    ('R2-Logia', 0, 'De loggia onder het dak, met zicht op de besneeuwde sparren.'),
    ('X-terras', 0, 'We eindigen buiten op het terras, bij het vuur. Bedankt voor het bezoek.'),
]

# bovenaanzicht per verdieping: (id, verdieping, naam, tekst). Het beeld heet boven-<verdieping>.png,
# de punten per ruimte komen uit top-meta.json (tools/shots/top.mjs) en zijn bij te sturen in hotspots.json
TOPS = [
    ('T-RDC', 'RDC', 'Benedenverdieping', 'Klik op een ruimte om binnen te gaan.'),
    ('T-R1', 'R1', 'Slaapverdieping', 'Klik op een ruimte om binnen te gaan.'),
    ('T-R2', 'R2', 'Leefverdieping', 'Klik op een ruimte om binnen te gaan.'),
]
SHORT = {'R1-Dgt_2': 'Overloop', 'R1-Dgt_3': 'Overloop', 'RDC-Dgt_1': 'Gang', 'R2-Circulation': 'Overloop', 'RDC-Espace_wellness': 'Wellness en zwembad',
         'R1-Chambre_5_master': 'Mastersuite', 'R1-Sdb_5': 'Masterbad', 'R2-Coin_biblio': 'Bibliotheek', 'RDC-Local_Technique': 'Techniek',
         'R2-Ch_-': 'Diepvries', 'R2-Ch_+': 'Koelcel', 'R1-Rgt': 'Linnen'}
for n in '1234':
    SHORT['R1-Chambre_' + n] = 'Kamer ' + n
    SHORT['R1-Sdb_' + n] = 'Bad ' + n

# doorklikpunten: automatisch uit de deurposities, hier per beeld bij te sturen (None = geen punt)
VIA = {('RDC-Entrée', 'RDC-Salle_de_sport'): 'RDC-esc-sport', ('RDC-Entrée', 'X-voordeur'): 'RDC-porche'}
OPEN = {('R2-Salon_réception', 'R2-Salle_à_manger'), ('R2-Salle_à_manger', 'R2-Salon_réception'), ('R2-Cuisine', 'R2-Coin_biblio'),
        ('R2-Coin_biblio', 'R2-Cuisine'), ('R2-Circulation', 'R2-Coin_biblio'), ('R2-Circulation', 'R2-Cuisine')}
OVERRIDE = json.load(open(os.path.join(HERE, 'hotspots.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'hotspots.json')) else {}

def in_frame(p):
    return p['front'] and 0.06 < p['x'] < 0.94 and 0.14 < p['y'] < 0.86

def auto_hot(key, room, target):
    m = meta.get(key)
    if not m:
        return None
    want = {room, VIA.get((room, target), target)}
    best = None
    for p in m['pts']:
        if p['id'].startswith('kamer:') or not in_frame(p):
            continue
        if want <= set(p['zones']) and (best is None or p['dist'] < best['dist']):
            best = p
    if best is None and (room, target) in OPEN:
        for p in m['pts']:
            if p['id'] == 'kamer:' + target and in_frame(p) and p['dist'] < 14:
                best = p
    return [round(best['x'], 3), round(best['y'], 3)] if best else None

def hots(key, room):
    out = []
    ov = OVERRIDE.get(key, {})
    for t in LINKS.get(room, []):
        xy = ov[t] if t in ov else auto_hot(key, room, t)
        if xy:
            out.append({'to': t, 'x': xy[0], 'y': xy[1]})
    return out

# ------------------------------------------------------------------ beelden omzetten
os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'thumb'), exist_ok=True)

def convert(key):
    src = os.path.join(REN, key + '.png')
    big = os.path.join(OUT, 'img', key + '.jpg')
    small = os.path.join(OUT, 'thumb', key + '.jpg')
    if not os.path.exists(src):
        if os.path.exists(big):
            return True
        print('ONTBREEKT', key)
        return False
    if not os.path.exists(big) or os.path.getmtime(big) < os.path.getmtime(src):
        im = Image.open(src).convert('RGB')
        im.resize((2048, 1152), Image.LANCZOS).save(big, quality=82, optimize=True, progressive=True)
        im.resize((400, 225), Image.LANCZOS).save(small, quality=76, optimize=True)
    return True

zones = {}
for f in spec['floors']:
    for z in f['zones']:
        zones.setdefault(z['id'], z)

rooms = []
for rid, name, views in OUTSIDE:
    vs = [{'img': f'./img/{k}.jpg', 'thumb': f'./thumb/{k}.jpg', 'label': lab, 'hot': hots(k, rid), 'key': k} for k, lab in views if convert(k)]
    rooms.append({'id': rid, 'floor': 'buiten', 'name': name, 'area': None, 'text': TEXT[rid], 'links': LINKS[rid], 'views': vs})
for rid, letters in VIEWS.items():
    z = zones[rid]
    vs = []
    for l in letters:
        k = safe(rid) + '_' + l
        if convert(k):
            vs.append({'img': f'./img/{k}.jpg', 'thumb': f'./thumb/{k}.jpg', 'hot': hots(k, rid), 'key': k})
    if not vs:
        continue
    rooms.append({'id': rid, 'floor': rid.split('-')[0], 'name': NAMES.get(rid, z['name_nl']), 'area': z.get('area_plan'),
                  'text': TEXT[rid], 'links': LINKS[rid], 'views': vs})
# bovenaanzichten: een punt per ruimte van die verdieping
TOPMETA = json.load(open(os.path.join(HERE, 'top-meta.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'top-meta.json')) else {}
tops = []
for tid, fl, name, text in TOPS:
    k = 'boven-' + fl
    if not convert(k):
        continue
    ov = OVERRIDE.get(k, {})
    pts = {q['id']: q for q in TOPMETA.get(k, {}).get('pts', [])}
    hot = []
    for r in rooms:
        if r['floor'] != fl:
            continue
        xy = ov[r['id']] if r['id'] in ov else ([pts[r['id']]['x'], pts[r['id']]['y']] if r['id'] in pts else None)
        if xy:
            label = 'WC' if zones[r['id']].get('type') == 'wc' else SHORT.get(r['id'], r['name'])
            hot.append({'to': r['id'], 'x': round(xy[0], 3), 'y': round(xy[1], 3), 'label': label})
    tops.append({'id': tid, 'floor': fl, 'name': name, 'kicker': 'Bovenaanzicht', 'top': True, 'area': None, 'text': text, 'links': [],
                 'views': [{'img': f'./img/{k}.jpg', 'thumb': f'./thumb/{k}.jpg', 'hot': hot, 'key': k, 'top': True}]})
for t in tops:
    t['links'] = [o['id'] for o in tops if o is not t] + ['X-chalet']
    for r in rooms:
        if r['floor'] == t['floor']:
            r['links'] = r['links'] + [t['id']]
# per verdieping eerst het bovenaanzicht, dan de ruimtes
rooms = [r for r in rooms if r['floor'] == 'buiten'] + [x for fl in ('RDC', 'R1', 'R2') for x in [t for t in tops if t['floor'] == fl] + [r for r in rooms if r['floor'] == fl]]
top_ids = {t['id'] for t in tops}

have = {r['id'] for r in rooms}
for r in rooms:
    r['links'] = [t for t in r['links'] if t in have]
    for v in r['views']:
        v['hot'] = [h for h in v['hot'] if h['to'] in have]

# ------------------------------------------------------------------ plattegronden
def path(poly):
    return 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in poly) + 'Z'

plans = {}
for f in spec['floors']:
    fp = f['footprint']
    xs = [p[0] for p in fp]; ys = [p[1] for p in fp]
    m = 0.5
    seen = set(); rs = []
    for z in f['zones']:
        if z.get('type') == 'vide' or z['id'] in seen or not z.get('poly'):
            continue
        seen.add(z['id'])
        rs.append({'id': z['id'], 'd': path(z['poly'])})
    rs.sort(key=lambda r: r['id'] in have)  # klikbare ruimtes bovenop
    plans[f['id']] = {'vb': [round(min(xs) - m, 2), round(min(ys) - m, 2), round(max(xs) - min(xs) + 2 * m, 2), round(max(ys) - min(ys) + 2 * m, 2)],
                      'outline': path(fp), 'rooms': rs}

data = {
    'aspect': 16 / 9,
    'floors': [{'id': 'buiten', 'name': 'Buiten'}, {'id': 'RDC', 'name': 'Benedenverdieping'}, {'id': 'R1', 'name': 'Slaapverdieping'}, {'id': 'R2', 'name': 'Leefverdieping'}],
    'rooms': [{**r, 'views': [{k: v for k, v in vw.items() if k != 'key' and v is not None} for vw in r['views']]} for r in rooms],
    'order': [o for o in ORDER if o in have],
    'plans': plans,
    'route': [{'room': r, 'view': v, 'text': t} for r, v, t in ROUTE if r in have],
    'start': 'X-chalet',
}
txt = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
assert '\u2014' not in txt and '\u2013' not in txt, 'lange streepjes in de teksten'
open(os.path.join(OUT, 'data.js'), 'w', encoding='utf-8').write('window.TOUR=' + txt + ';\n')
missing = [o for o in have if o not in ORDER]
print('ruimtes', len(rooms), 'beelden', sum(len(r['views']) for r in rooms), 'punten', sum(len(v['hot']) for r in rooms for v in r['views']), 'niet in volgorde', missing)
for r in rooms:
    for v in r['views']:
        miss = [t for t in r['links'] if t not in [h['to'] for h in v['hot']] and t not in top_ids]
        print(f"  {v['key']:28s} punten: {[h['to'].split('-', 1)[1] for h in v['hot']]}  zonder: {[t.split('-', 1)[1] for t in miss]}")

# ------------------------------------------------------------------ controlebladen met de doorklikpunten
if DEBUG:
    os.makedirs(DEBUG, exist_ok=True)
    W, H, cols = 768, 432, 2
    allv = [(r, v) for r in rooms for v in r['views']]
    per = 8
    for s in range(0, len(allv), per):
        chunk = allv[s:s + per]
        sh = Image.new('RGB', (W * cols, H * math.ceil(len(chunk) / cols)), 'black')
        for j, (r, v) in enumerate(chunk):
            im = Image.open(os.path.join(OUT, 'img', v['key'] + '.jpg')).resize((W, H))
            d = ImageDraw.Draw(im)
            for g in range(1, 10):
                d.line([(g * W / 10, 0), (g * W / 10, H)], fill=(255, 255, 255), width=1)
                d.line([(0, g * H / 10), (W, g * H / 10)], fill=(255, 255, 255), width=1)
                d.text((g * W / 10 + 2, H - 12), str(g), fill='yellow')
                d.text((2, g * H / 10 + 1), str(g), fill='yellow')
            for h in v['hot']:
                x, y = h['x'] * W, h['y'] * H
                d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(255, 60, 60), outline='white', width=2)
                d.rectangle([x + 12, y - 8, x + 12 + 7 * len(h['to']), y + 8], fill='black')
                d.text((x + 15, y - 6), h['to'], fill='white')
            d.rectangle([0, 0, 300, 16], fill='black'); d.text((4, 2), v['key'], fill='yellow')
            sh.paste(im, ((j % cols) * W, (j // cols) * H))
        sh.save(os.path.join(DEBUG, f'hot_{s // per:02d}.jpg'), quality=80)
