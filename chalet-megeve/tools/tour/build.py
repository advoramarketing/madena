#!/usr/bin/env python3
"""Bouwt de wandeling met rondkijkbeelden in tour/.

Per standpunt (tools/tour/pano-points.json) is er een band van 360 x 154 graden (21:9). De looppunten
(deuren, trappen, open doorgangen) worden uit het plan berekend als kijkrichting vanaf het standpunt.

Gebruik: python3 tools/tour/build.py <map met banden (png of jpg)> [--debug <map>] [--geen-beelden]
"""
import json, os, re, sys, math
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('TOUR_OUT') or os.path.join(ROOT, 'tour')
REN = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else os.path.join(ROOT, 'export', 'renders', 'pano')
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None
NO_IMG = '--geen-beelden' in sys.argv
BAND = 360.0 * 9 / 21  # verticale hoek van de band in graden

spec = json.load(open(os.path.join(ROOT, 'data', 'chalet.json'), encoding='utf-8'))
POINTS = json.load(open(os.path.join(HERE, 'pano-points.json'), encoding='utf-8'))

def safe(s):
    return re.sub(r'[^\w-]', '_', s, flags=re.ASCII)

zones = {}
for f in spec['floors']:
    for z in f['zones']:
        zones.setdefault(z['id'], z)
stairs = {s['id']: s for s in spec['stairs']}
openings = [o for f in spec['floors'] for o in f['openings']]

# ------------------------------------------------------------------ ruimtes, namen en teksten
OUTSIDE = [('X-tuin', 'Tuinzijde'), ('X-kop', 'Kopgevel'), ('X-steeg', 'Chemin du Maz')]
EYE = {'X': 1.6}

NAMES = {'R1-Dgt_2': 'Overloop links', 'R1-Dgt_3': 'Overloop hoofdtrap', 'RDC-Dgt_1': 'Gang beneden',
         'R2-Circulation': 'Overloop leefverdieping', 'R2-Arrière_cuisine': 'Bijkeuken', 'R2-Logia': 'Dakterras',
         'R1-Rgt': 'Linnenkamer', 'R2-Wc_invités_étage': 'Gastentoilet boven', 'RDC-Espace_wellness': 'Wellness en zwembad',
         'R2-Coin_biblio': 'Bibliotheek'}
VIEW_LABEL = {'RDC-Espace_wellness_p': 'Ligbedden', 'RDC-Espace_wellness_q': 'Zwembad', 'R2-Logia_p': 'Loggia', 'R2-Logia_q': 'Terras'}

TEXT = {
    'X-steeg': 'Het chalet staat in het hart van het dorp, aan de smalle Chemin du Maz. Een sokkel in breuksteen, crèmekleurige kalkpleister en daarboven donker hout met luiken en gesneden balustrades. Aan de buitenkant blijft het huis zoals het is.',
    'X-kop': 'De vrije kopgevel aan de zuidoostkant. Van hier loop je de tuin in, met de daken van het dorp en de klokkentoren van de kerk van Megève verderop.',
    'X-tuin': 'De tuinzijde op het zuidwesten. De balkons kijken uit over de besneeuwde tuin, de daken van het dorp en de kerktoren, met bovenaan het overdekte dakterras.',
    'RDC-Entrée': 'Een rustige ontvangst na de sneeuw. Wanden in lichtgrijs eiken, een vloer in wit marmer met groene adering en licht dat uit verborgen lijnen langs plafond en plint komt. Van hier vertrekt de trap naar de slaapverdieping.',
    'RDC-Espace_wellness': 'Water, wit marmer met groene adering en lichtgrijs hout. Het binnenzwembad ligt onder een plafond met verborgen licht, met de sauna en de ligbedden ernaast.',
    'RDC-Salle_de_sport': 'Trainen met daglicht. Loopband, fiets en roeitoestel tegen een wand van lichtgrijze eiken latten, met indirect licht langs het plafond.',
    'RDC-Ski_room': 'Van de piste meteen naar binnen. Maatkasten in donkergrijs eiken met verwarmde schoenendrogers, een bank in lichtgrijs hout en een eigen deur naar buiten.',
    'RDC-Massage': 'Een gedempte behandelkamer met massagetafels, een waskom in groen geaderd wit marmer en licht dat alleen uit nissen en plinten komt.',
    'RDC-Buanderie': 'De wasruimte, strak en praktisch: hoge kasten in donkergrijs eiken, wasmachine en droogkast in een nis en een diepe spoelbak in wit marmer.',
    'RDC-Dgt_1': 'De gang van de benedenverdieping. De trap met verlichte treden leidt naar de inkom, de deuren naar skiroom, massage en wasruimte.',
    'RDC-WC_invités_rdc': 'Het gastentoilet: een waskom in wit Italiaans marmer met groene adering, kraanwerk in geborsteld brons en een ronde spiegel met een zachte lichtrand.',
    'RDC-Local_Technique': 'De technische ruimte naast het zwembad, met warmtepomp, boiler, filtering en de kast van de KNX-domotica. Netjes afgewerkt en goed bereikbaar voor onderhoud.',
    'R1-Chambre_1': 'Een ruime gastenkamer in gebroken wit en zandtinten, met een plafond in lichtgrijs hout, een schrijftafel aan het raam en een eigen badkamer.',
    'R1-Chambre_2': 'Warmgrijze wol tegen een wand in lichtgrijs eiken. Een maatkast in donkergrijs eiken, een leesfauteuil en een eigen badkamer in wit marmer.',
    'R1-Chambre_3': 'Een kamer met een eigen balkon op het zuidwesten, met zicht over de tuin en de daken van het dorp. Zachte zandtinten en een hoofdbord in bouclé.',
    'R1-Chambre_4': 'Rustige tinten van taupe en linnen, een wand in lichtgrijs hout achter het bed en licht dat uit een nis boven het hoofdbord komt.',
    'R1-Chambre_5_master': 'De mastersuite: een groot bed met hoofdbord in bouclé, maatkasten in donkergrijs eiken en een deur naar het balkon, met zicht op de kerktoren en de daken van Megève.',
    'R1-Sdb_1': 'Een badkamer in wit Italiaans marmer met groene adering, een wastafel uit één blok en een inloopdouche achter glas.',
    'R1-Sdb_2': 'Een dubbele wastafel in groen geaderd wit marmer, twee ronde spiegels met een lichtrand en een inloopdouche.',
    'R1-Sdb_3': 'Wit marmer met groene adering tegen een meubel in donkergrijs eiken, met een dubbele wastafel en een inloopdouche achter glas.',
    'R1-Sdb_4': 'Wit marmer met groene adering, kraanwerk in geborsteld brons en twee ronde spiegels, met een ruime inloopdouche.',
    'R1-Sdb_5': 'De masterbadkamer. Een vrijstaand bad uit één blok groen geaderd wit marmer bij het raam, een dubbele wastafel en een olijfboom in het licht.',
    'R1-Dgt_2': 'De overloop van het linkervolume, met een paar treden naar de hoofdtrap en de deuren naar slaapkamer 1 en 2.',
    'R1-Dgt_3': 'De overloop bij de hoofdtrap, met de deuren naar slaapkamer 3, 4 en de mastersuite. De trap loopt door naar de leefverdieping.',
    'R1-Rgt': 'De linnenkamer: open rekken voor handdoeken, plaids en manden, binnen handbereik van alle slaapkamers.',
    'R2-Salon_réception': 'De leefruimte onder de nok. Balken in lichtgrijs hout, een haard in wit Italiaans marmer met groene adering en diepe zetels in gebroken wit bouclé, met licht dat langs de dakvlakken strijkt.',
    'R2-Salle_à_manger': 'Een lange tafel in donkergrijs eiken onder een wolk van geblazen glas. De eetkamer ligt in het verlengde van de salon.',
    'R2-Cuisine': 'Een maatkeuken in donkergrijs eiken en wit Italiaans marmer met groene adering, met een eiland en licht onder elke kast. De bijkeuken ligt erachter, de bibliotheek ernaast.',
    'R2-Arrière_cuisine': 'De bijkeuken voor het zware werk: een professioneel fornuis, een diepe spoelbak en veel werkblad in wit marmer.',
    'R2-Coin_biblio': 'De bibliotheek. De gevel is hier naar binnen getrokken, zodat een groot schuifraam uitgeeft op het vergrote dakterras. Een zetel in bouclé, fauteuils in cognac leer en een boekenwand in donkergrijs eiken.',
    'R2-Logia': 'Het overdekte dakterras, groter gemaakt door de gevel van de bibliotheek naar binnen te trekken. Een lange tafel, zetels rond de vuurschaal en het zicht op de kerktoren en de daken van Megève.',
    'R2-Circulation': 'De overloop van de leefverdieping, tussen keuken, bibliotheek en dakterras. Een paar treden lager ligt de salon.',
    'R2-Ch_-': 'De diepvriescel achter de keuken, met inox rekken en ruimte voor een volledig seizoen.',
    'R2-Ch_+': 'De koelcel met voorraadkast: kaas, confituren en verse groenten vlak bij de keuken.',
    'R2-Wc_invités_étage': 'Het gastentoilet van de leefverdieping, met een verlichte wand in witte onyx met groene adering en een waskom in wit marmer.',
}
for n in '12345':
    TEXT['R1-WC_' + n] = ('Een apart toilet bij de mastersuite' if n == '5' else 'Een apart toilet bij slaapkamer ' + n) + ', afgewerkt in wit marmer met een bedieningsplaat in geborsteld metaal.'

LINKS = {
    'X-steeg': ['RDC-Entrée', 'RDC-Salle_de_sport', 'X-kop'],
    'X-kop': ['X-steeg', 'X-tuin'],
    'X-tuin': ['RDC-Espace_wellness', 'R1-Dgt_3', 'RDC-Ski_room', 'X-kop'],
    'RDC-Entrée': ['RDC-Espace_wellness', 'RDC-Salle_de_sport', 'RDC-Dgt_1', 'R1-Dgt_3', 'X-steeg'],
    'RDC-Espace_wellness': ['RDC-Entrée', 'RDC-Local_Technique', 'X-tuin'],
    'RDC-Local_Technique': ['RDC-Espace_wellness'],
    'RDC-Salle_de_sport': ['RDC-Entrée', 'X-steeg'],
    'RDC-Dgt_1': ['RDC-Ski_room', 'RDC-Massage', 'RDC-Buanderie', 'RDC-WC_invités_rdc', 'RDC-Entrée'],
    'RDC-Ski_room': ['RDC-Dgt_1', 'X-tuin'], 'RDC-Massage': ['RDC-Dgt_1'], 'RDC-Buanderie': ['RDC-Dgt_1'], 'RDC-WC_invités_rdc': ['RDC-Dgt_1'],
    'R1-Dgt_3': ['R1-Chambre_5_master', 'R1-Chambre_4', 'R1-Chambre_3', 'R1-Rgt', 'R1-Dgt_2', 'R2-Circulation', 'RDC-Entrée', 'X-tuin'],
    'R1-Dgt_2': ['R1-Chambre_1', 'R1-Chambre_2', 'R1-Dgt_3'],
    'R1-Rgt': ['R1-Dgt_3'],
    'R2-Salon_réception': ['R2-Salle_à_manger', 'R2-Circulation'],
    'R2-Salle_à_manger': ['R2-Salon_réception'],
    'R2-Circulation': ['R2-Cuisine', 'R2-Coin_biblio', 'R2-Logia', 'R2-Wc_invités_étage', 'R2-Salon_réception', 'R1-Dgt_3'],
    'R2-Cuisine': ['R2-Arrière_cuisine', 'R2-Coin_biblio', 'R2-Ch_+', 'R2-Ch_-', 'R2-Circulation'],
    'R2-Arrière_cuisine': ['R2-Cuisine'],
    'R2-Coin_biblio': ['R2-Logia', 'R2-Cuisine', 'R2-Circulation'],
    'R2-Logia': ['R2-Coin_biblio', 'R2-Circulation'],
    'R2-Ch_+': ['R2-Cuisine'], 'R2-Ch_-': ['R2-Cuisine'], 'R2-Wc_invités_étage': ['R2-Circulation'],
}
for n, dgt in (('1', 'R1-Dgt_2'), ('2', 'R1-Dgt_2'), ('3', 'R1-Dgt_3'), ('4', 'R1-Dgt_3'), ('5', 'R1-Dgt_3')):
    ch = 'R1-Chambre_5_master' if n == '5' else 'R1-Chambre_' + n
    LINKS[ch] = ['R1-Sdb_' + n, 'R1-WC_' + n, dgt]
    LINKS['R1-Sdb_' + n] = [ch]
    LINKS['R1-WC_' + n] = [ch]

ORDER = ['X-tuin', 'X-kop', 'X-steeg', 'T-RDC', 'RDC-Entrée', 'RDC-Espace_wellness', 'RDC-Local_Technique', 'RDC-Salle_de_sport', 'RDC-Dgt_1',
         'RDC-Ski_room', 'RDC-Massage', 'RDC-Buanderie', 'RDC-WC_invités_rdc',
         'T-R1', 'R1-Dgt_3', 'R1-Chambre_5_master', 'R1-Sdb_5', 'R1-WC_5', 'R1-Chambre_4', 'R1-Sdb_4', 'R1-WC_4', 'R1-Chambre_3', 'R1-Sdb_3', 'R1-WC_3', 'R1-Rgt',
         'R1-Dgt_2', 'R1-Chambre_1', 'R1-Sdb_1', 'R1-WC_1', 'R1-Chambre_2', 'R1-Sdb_2', 'R1-WC_2',
         'T-R2', 'R2-Circulation', 'R2-Salon_réception', 'R2-Salle_à_manger', 'R2-Cuisine', 'R2-Arrière_cuisine', 'R2-Ch_+', 'R2-Ch_-',
         'R2-Coin_biblio', 'R2-Logia', 'R2-Wc_invités_étage']

# rondleiding: (ruimte, standpunt, kijkrichting bij aankomst of None, tekst)
ROUTE = [
    ('X-tuin', 0, None, 'Welkom in Megève. Het chalet staat midden in het dorp en blijft aan de buitenkant zoals het is: breuksteen, kalkpleister en donker hout met gesneden balustrades.'),
    ('X-kop', 0, None, 'Om de hoek, aan de kopgevel, kijk je over de daken naar de klokkentoren van de kerk.'),
    ('X-steeg', 0, None, 'Aan de Chemin du Maz ligt de voordeur, een paar treden boven de steeg.'),
    ('T-RDC', 0, None, 'Eerst het overzicht van de benedenverdieping: de inkom, de fitness en de wellness met het zwembad, met skiroom, massage en wasruimte in het andere volume.'),
    ('RDC-Entrée', 0, None, 'De inkom: lichtgrijs eiken, wit marmer met groene adering en licht dat alleen uit verborgen lijnen komt.'),
    ('RDC-Espace_wellness', 1, None, 'Naast de inkom ligt de wellness, met een binnenzwembad in wit marmer met groene adering.'),
    ('RDC-Espace_wellness', 0, None, 'Aan de andere kant van het bad staan de ligbedden, naast de sauna.'),
    ('RDC-Salle_de_sport', 0, None, 'Een paar treden lager de fitness.'),
    ('RDC-Ski_room', 0, None, 'De skiroom: maatkasten met verwarmde schoenendrogers en een eigen deur naar buiten.'),
    ('R1-Dgt_3', 0, None, 'De trap brengt ons naar de slaapverdieping.'),
    ('T-R1', 0, None, 'De slaapverdieping van boven: vijf slaapkamers, elk met een eigen badkamer en toilet.'),
    ('R1-Chambre_5_master', 0, None, 'De mastersuite, met een eigen balkon en zicht op de kerktoren van Megève.'),
    ('R1-Sdb_5', 0, None, 'In de masterbadkamer staat een vrijstaand bad uit één blok wit Italiaans marmer met groene adering.'),
    ('R1-Chambre_3', 0, None, 'De gastenkamers zijn gelijkwaardig ingericht. Deze heeft een eigen balkon.'),
    ('R1-Chambre_1', 0, None, 'Elke kamer heeft een eigen badkamer, met wol en linnen in rustige zandtinten.'),
    ('T-R2', 0, None, 'Helemaal boven ligt de leefverdieping: salon en eetkamer onder de nok, met de keuken, de bibliotheek en het dakterras ernaast.'),
    ('R2-Salon_réception', 0, None, 'Bovenaan het huis de salon, tot onder de nok, rond een haard in wit marmer met groene adering.'),
    ('R2-Salle_à_manger', 0, None, 'De eetkamer: een lange tafel in donkergrijs eiken onder een wolk van geblazen glas.'),
    ('R2-Cuisine', 0, None, 'Een halve verdieping hoger de keuken, in donkergrijs eiken en wit marmer met groene adering, met de bijkeuken erachter.'),
    ('R2-Coin_biblio', 0, None, 'De bibliotheek. De gevel is hier naar binnen getrokken, met een schuifraam over de volle breedte.'),
    ('R2-Logia', 1, None, 'Zo wordt het dakterras een echte buitenkamer, zonder dat er iets wordt bijgebouwd.'),
    ('R2-Logia', 0, None, 'We eindigen onder het dak, met het zicht op de kerk van Megève. Bedankt voor het bezoek.'),
]

TOPS = [
    ('T-RDC', 'RDC', 'Benedenverdieping', 'Klik op een ruimte om binnen te gaan.'),
    ('T-R1', 'R1', 'Slaapverdieping', 'Klik op een ruimte om binnen te gaan.'),
    ('T-R2', 'R2', 'Leefverdieping', 'Klik op een ruimte om binnen te gaan.'),
]
SHORT = {'R1-Dgt_2': 'Overloop', 'R1-Dgt_3': 'Overloop', 'RDC-Dgt_1': 'Gang', 'R2-Circulation': 'Overloop', 'RDC-Espace_wellness': 'Wellness en zwembad',
         'R1-Chambre_5_master': 'Mastersuite', 'R1-Sdb_5': 'Masterbad', 'R2-Coin_biblio': 'Bibliotheek', 'RDC-Local_Technique': 'Techniek',
         'R2-Ch_-': 'Diepvries', 'R2-Ch_+': 'Koelcel', 'R1-Rgt': 'Linnen', 'R2-Logia': 'Dakterras'}
for n in '1234':
    SHORT['R1-Chambre_' + n] = 'Kamer ' + n
    SHORT['R1-Sdb_' + n] = 'Bad ' + n

# ------------------------------------------------------------------ standpunten
views = {}  # ruimte -> [standpunt]
for p in POINTS:
    views.setdefault(p['room'], []).append(p)

def eye(p):
    return EYE['X'] if p['room'].startswith('X-') else 1.5

def floor_y(p):
    return p['pos'][1] - eye(p)

def bearing(a, b):
    """kijkrichting in graden van (x, z) a naar b: 0 = -z (boven op het plan), met de klok mee naar +x"""
    return math.degrees(math.atan2(b[0] - a[0], -(b[1] - a[1]))) % 360

def look(p, target):
    """(yaw, pitch) vanaf standpunt p naar het punt (x, y, z)"""
    dx, dy, dz = target[0] - p['pos'][0], target[1] - p['pos'][1], target[2] - p['pos'][2]
    return bearing((0, 0), (dx, dz)), math.degrees(math.atan2(dy, math.hypot(dx, dz)))

def stair_pt(sid, end, t=0.3, lift=0.75):
    """punt op een trap, op fractie t van het uiteinde 'lo' of 'hi' (langs het pad), iets boven de treden"""
    s = stairs[sid]
    path = s['path']
    seg = [math.dist(path[i], path[i + 1]) for i in range(len(path) - 1)]
    L = sum(seg)
    d = t * L if end == 'lo' else (1 - t) * L
    y = s['frm'] + (s['to'] - s['frm']) * d / L
    for i, sl in enumerate(seg):
        if d <= sl or i == len(seg) - 1:
            k = d / sl if sl else 0
            return (path[i][0] + (path[i + 1][0] - path[i][0]) * k, y + lift, path[i][1] + (path[i + 1][1] - path[i][1]) * k)
        d -= sl

def door_between(a, b):
    for o in openings:
        zs = set(o.get('zones') or [])
        if {a, b} <= zs and o['type'] != 'vitrage-fixe':
            return (o['c'][0], o['level'] + 1.05, o['c'][1])
    return None

def door_id(oid):
    o = next(o for o in openings if o['id'] == oid)
    return (o['c'][0], o['level'] + 1.05, o['c'][1])

# vaste ankers per (van, naar): punt (x, y, z) in het model waar het looppunt staat; soort bepaalt het pictogram
ANCHOR = {
    ('RDC-Entrée', 'RDC-Dgt_1'): (stair_pt('esc-dgt1-entree', 'hi'), 'down'),
    ('RDC-Dgt_1', 'RDC-Entrée'): (stair_pt('esc-dgt1-entree', 'lo'), 'up'),
    ('RDC-Entrée', 'R1-Dgt_3'): ((1.1, 1.05 + 1.0, -2.9), 'up'),
    ('R1-Dgt_3', 'RDC-Entrée'): ((0.6, 3.66 - 0.55, -3.9), 'down'),
    ('R1-Dgt_3', 'R2-Circulation'): ((1.1, 3.66 + 1.0, -2.9), 'up'),
    ('R2-Circulation', 'R1-Dgt_3'): ((0.6, 6.31 - 0.55, -3.9), 'down'),
    ('R1-Dgt_3', 'R1-Dgt_2'): (stair_pt('esc-dgt2-dgt3', 'hi'), 'down'),
    ('R1-Dgt_2', 'R1-Dgt_3'): (stair_pt('esc-dgt2-dgt3', 'lo'), 'up'),
    ('R2-Circulation', 'R2-Salon_réception'): (stair_pt('esc-salon', 'hi'), 'down'),
    ('R2-Salon_réception', 'R2-Circulation'): (stair_pt('esc-salon', 'lo'), 'up'),
    ('RDC-Entrée', 'RDC-Salle_de_sport'): (door_between('RDC-Entrée', 'RDC-esc-sport'), 'door'),
    ('RDC-Salle_de_sport', 'RDC-Entrée'): (stair_pt('esc-sport', 'lo'), 'up'),
    ('RDC-Entrée', 'X-steeg'): (door_id('RDC-auto4'), 'out'),
    ('X-steeg', 'RDC-Entrée'): ((1.8, 1.5, -6.1), 'door'),
    ('X-steeg', 'RDC-Salle_de_sport'): (door_id('RDC-auto2'), 'door'),
    ('RDC-Salle_de_sport', 'X-steeg'): (door_id('RDC-auto2'), 'out'),
    ('X-tuin', 'RDC-Espace_wellness'): (door_id('RDC-auto1'), 'door'),
    ('RDC-Espace_wellness', 'X-tuin'): (door_id('RDC-auto1'), 'out'),
    ('X-tuin', 'RDC-Ski_room'): (door_id('RDC-auto8'), 'door'),
    ('RDC-Ski_room', 'X-tuin'): (stair_pt('esc-ski', 'lo', 0.5), 'out'),
    ('X-tuin', 'R1-Dgt_3'): (stair_pt('esc-buiten', 'lo', 0.2), 'up'),
    ('R1-Dgt_3', 'X-tuin'): (door_between('R1-Dgt_3', 'R1-esc-buiten'), 'out'),
}
OVERRIDE = json.load(open(os.path.join(HERE, 'hotspots.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'hotspots.json')) else {}
YAW0 = json.load(open(os.path.join(HERE, 'yaw0.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'yaw0.json')) else {}

def nearest_view(room, pt):
    vs = views[room]
    return min(range(len(vs)), key=lambda i: math.dist((vs[i]['pos'][0], vs[i]['pos'][2]), (pt[0], pt[2])))

def hots(p):
    room = p['room']
    out = []
    ov = OVERRIDE.get(p['key'], {})
    for t in LINKS.get(room, []):
        if t not in views:
            continue
        kind = 'door'
        anchor = None
        if (room, t) in ANCHOR:
            anchor, kind = ANCHOR[(room, t)]
        else:
            anchor = door_between(room, t)
        if anchor is None:  # open doorgang: punt op de vloer bij het standpunt van de buur
            q = min(views[t], key=lambda v: math.dist((v['pos'][0], v['pos'][2]), (p['pos'][0], p['pos'][2])))
            anchor = (q['pos'][0], floor_y(q) + 0.05, q['pos'][2])
            kind = 'walk'
        vi = nearest_view(t, anchor)
        q = views[t][vi]
        yaw, pitch = look(p, anchor)
        if t in ov:
            if ov[t] is None:
                continue
            yaw, pitch = ov[t]
        a2, q2 = (anchor[0], anchor[2]), (q['pos'][0], q['pos'][2])
        ayaw = arrive_yaw(q, bearing(a2, q2) if math.dist(a2, q2) > 0.7 else bearing((p['pos'][0], p['pos'][2]), q2))
        lo = -50 if kind == 'walk' else -24  # een deur vlakbij: het punt blijft op ooghoogte in de deuropening
        out.append({'to': t, 'view': vi, 'yaw': round(yaw, 1), 'pitch': round(max(lo, min(40, pitch)), 1), 'ayaw': round(ayaw, 1), 'kind': kind})
    # andere standpunten in dezelfde ruimte
    for i, q in enumerate(views[room]):
        if q is p:
            continue
        yaw, pitch = look(p, (q['pos'][0], floor_y(q) + 0.05, q['pos'][2]))
        key = '@' + str(i)
        if key in ov:
            if ov[key] is None:
                continue
            yaw, pitch = ov[key]
        out.append({'to': room, 'view': i, 'yaw': round(yaw, 1), 'pitch': round(max(-50, pitch), 1), 'ayaw': round(arrive_yaw(q, yaw), 1), 'kind': 'walk', 'label': VIEW_LABEL.get(q['key'])})
    return out

def inside(poly, x, z):
    c = False
    j = len(poly) - 1
    for i in range(len(poly)):
        xi, zi = poly[i]; xj, zj = poly[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi:
            c = not c
        j = i
    return c

def free_dist(p):
    """vrije afstand tot de omtrek van de ruimte, per 5 graden rond het standpunt (uitgevlakt)"""
    z = zones.get(p['room'])
    if not z or not z.get('poly'):
        return None
    poly = z['poly']
    x0, z0 = p['pos'][0], p['pos'][2]
    free = []
    for a in range(0, 360, 5):
        dx, dz = math.sin(math.radians(a)), -math.cos(math.radians(a))
        d = 0.0
        while d < 14 and inside(poly, x0 + dx * (d + 0.15), z0 + dz * (d + 0.15)):
            d += 0.15
        free.append(d)
    n = len(free)
    return [sum(free[(i + k) % n] * w for k, w in ((-3, 0.4), (-2, 0.7), (-1, 0.9), (0, 1), (1, 0.9), (2, 0.7), (3, 0.4))) / 5.0 for i in range(n)]

def auto_yaw(p):
    """kijkrichting met de meeste vrije ruimte binnen de omtrek van de ruimte"""
    sm = free_dist(p)
    if not sm:
        return 0.0
    return float(max(range(len(sm)), key=lambda i: sm[i]) * 5)

def yaw0_of(p):
    """startkijkrichting: uit yaw0.json (een getal, of [richting, hoogte]) of anders de open kant van de ruimte"""
    y = YAW0.get(p['key'])
    return auto_yaw(p) if y is None else float(y[0] if isinstance(y, list) else y)

def pitch0_of(p):
    y = YAW0.get(p['key'])
    return float(y[1]) if isinstance(y, list) else None

def arrive_yaw(q, walk):
    """kijkrichting bij aankomst in standpunt q als je in richting walk binnenloopt: de looprichting als daar ruimte is,
    anders de open kant van de kamer, zodat je nooit met je neus tegen een muur uitkomt"""
    sm = free_dist(q)
    if not sm or q['key'] in YAW0 and q['room'].startswith('X-'):
        return yaw0_of(q)
    best, bd = None, 0.0
    for off in range(-50, 55, 5):
        d = sm[int(round(((walk + off) % 360) / 5)) % len(sm)] - abs(off) * 0.012
        if d > bd:
            best, bd = (walk + off) % 360, d
    return best if best is not None and bd >= 2.4 else yaw0_of(q)

# ------------------------------------------------------------------ beelden
os.makedirs(os.path.join(OUT, 'pano'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'thumb'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'img'), exist_ok=True)

def find_src(key):
    for ext in ('.png', '.jpg'):
        s = os.path.join(REN, key + ext)
        if os.path.exists(s):
            return s
    return None

def heal_seam(a, n=48):
    """haalt een kleurverschil tussen de linker- en de rechterrand weg, zodat de band onzichtbaar rondloopt"""
    a = a.astype(np.float32)
    diff = a[:, :1] - a[:, -1:]
    # traag verloop over de hoogte, zodat alleen kleur en helderheid verschuiven en geen detail
    k = 31
    pad = np.pad(diff, ((k, k), (0, 0), (0, 0)), mode='edge')
    diff = np.stack([np.convolve(pad[:, 0, c], np.ones(2 * k + 1) / (2 * k + 1), mode='valid') for c in range(3)], -1)[:, None]
    w = (1 - np.arange(n) / n)[None, :, None] ** 2
    a[:, :n] -= 0.5 * diff * w
    a[:, -n:] += 0.5 * diff * w[:, ::-1]
    return np.clip(a + 0.5, 0, 255).astype(np.uint8)

def persp(a, yaw, pitch, hfov, w, h):
    H, W = a.shape[:2]
    f = (w / 2) / math.tan(math.radians(hfov) / 2)
    xx, yy = np.meshgrid((np.arange(w) + 0.5 - w / 2) / f, (h / 2 - np.arange(h) - 0.5) / f)
    y0, p0 = math.radians(yaw), math.radians(pitch)
    fw = np.array([math.sin(y0) * math.cos(p0), math.sin(p0), -math.cos(y0) * math.cos(p0)])
    rt = np.array([math.cos(y0), 0, math.sin(y0)])
    up = np.cross(rt, fw)
    d = fw[None, None] + xx[..., None] * rt + yy[..., None] * up
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    u = (np.arctan2(d[..., 0], -d[..., 2]) / (2 * math.pi)) % 1.0
    v = np.clip(0.5 - np.arcsin(d[..., 1]) / math.radians(BAND), 0, 1)
    return a[np.clip((v * H).astype(int), 0, H - 1), np.clip((u * W).astype(int), 0, W - 1)]

COVER = 'X-tuin_p'

def convert_pano(key, yaw0, pitch0=None):
    src = find_src(key)
    big = os.path.join(OUT, 'pano', key + '.jpg')
    hd = os.path.join(OUT, 'pano', key + '.hd.jpg')
    small = os.path.join(OUT, 'thumb', key + '.jpg')
    if NO_IMG:
        return src is not None or os.path.exists(big)
    if not src:
        if os.path.exists(big):
            return True
        print('ONTBREEKT', key)
        return False
    cover = os.path.join(OUT, 'cover.jpg') if key == COVER else None
    if not os.path.exists(big) or os.path.getmtime(big) < os.path.getmtime(src) or not os.path.exists(small) or (cover and not os.path.exists(cover)):
        im = Image.open(src).convert('RGB')
        im = Image.fromarray(heal_seam(np.asarray(im)))
        if im.width >= 5000:
            im.save(hd, quality=80, optimize=True, progressive=True)
        elif os.path.exists(hd):
            os.remove(hd)
        mid = im.resize((4096, 1756), Image.LANCZOS)
        mid.save(big, quality=82, optimize=True, progressive=True)
        Image.fromarray(persp(np.asarray(mid), yaw0, -4 if pitch0 is None else pitch0, 92, 800, 450)).resize((400, 225), Image.LANCZOS).save(small, quality=78, optimize=True)
        if cover:
            # voorbeeldbeeld voor de gedeelde link: de openingsblik van de wandeling
            Image.fromarray(persp(np.asarray(im), yaw0, -4 if pitch0 is None else pitch0, 92, 1200, 630)).save(cover, quality=86, optimize=True)
    return True

def convert_flat(key):
    src = find_src(key)
    big = os.path.join(OUT, 'img', key + '.jpg')
    small = os.path.join(OUT, 'thumb', key + '.jpg')
    if not src:
        return os.path.exists(big)
    if not os.path.exists(big) or os.path.getmtime(big) < os.path.getmtime(src) or not os.path.exists(small):
        im = Image.open(src).convert('RGB')
        im.resize((2560, 1440), Image.LANCZOS).save(big, quality=84, optimize=True, progressive=True)
        im.resize((400, 225), Image.LANCZOS).save(small, quality=76, optimize=True)
    return True

rooms = []
order_rooms = [rid for rid, _ in OUTSIDE] + [z for z in zones if z in views]
ext_names = dict(OUTSIDE)
for rid in order_rooms:
    if rid not in views:
        continue
    vs = []
    for p in views[rid]:
        yaw0, pitch0 = yaw0_of(p), pitch0_of(p)
        if not convert_pano(p['key'], yaw0, pitch0):
            continue
        hdp = os.path.join(OUT, 'pano', p['key'] + '.hd.jpg')
        v = {'key': p['key'], 'img': f"./pano/{p['key']}.jpg", 'thumb': f"./thumb/{p['key']}.jpg", 'pos': [round(p['pos'][0], 2), round(p['pos'][2], 2)],
             'yaw': round(yaw0, 1), 'pitch': pitch0, 'hot': hots(p)}
        if os.path.exists(hdp):
            v['hd'] = f"./pano/{p['key']}.hd.jpg"
        if p['key'] in VIEW_LABEL:
            v['label'] = VIEW_LABEL[p['key']]
        vs.append(v)
    if not vs:
        continue
    if rid.startswith('X-'):
        rooms.append({'id': rid, 'floor': 'buiten', 'name': ext_names[rid], 'area': None, 'text': TEXT[rid], 'links': LINKS[rid], 'views': vs})
    else:
        z = zones[rid]
        rooms.append({'id': rid, 'floor': rid.split('-')[0], 'name': NAMES.get(rid, z['name_nl']), 'area': z.get('area_plan'),
                      'text': TEXT[rid], 'links': LINKS[rid], 'views': vs})

# bovenaanzichten: een punt per ruimte van die verdieping
TOPMETA = json.load(open(os.path.join(HERE, 'top-meta.json'), encoding='utf-8')) if os.path.exists(os.path.join(HERE, 'top-meta.json')) else {}
tops = []
for tid, fl, name, text in TOPS:
    k = 'boven-' + fl
    if not convert_flat(k):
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
    t['links'] = [o['id'] for o in tops if o is not t]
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
# buiten: de omtrek van het huis met de standpunten eromheen
fp = spec['floors'][0]['footprint']
ext_pts = [(r['id'], r['name'], r['views'][0]['pos']) for r in rooms if r['floor'] == 'buiten']
if ext_pts:
    xs = [p[0] for p in fp] + [p[2][0] for p in ext_pts]; ys = [p[1] for p in fp] + [p[2][1] for p in ext_pts]
    m = 2.0
    plans['buiten'] = {'vb': [round(min(xs) - m, 2), round(min(ys) - m, 2), round(max(xs) - min(xs) + 2 * m, 2), round(max(ys) - min(ys) + 2 * m, 2)],
                       'outline': path(fp), 'rooms': [], 'dots': [{'id': i, 'name': n, 'x': p[0], 'y': p[1]} for i, n, p in ext_pts]}

start = 'X-tuin' if 'X-tuin' in have else rooms[0]['id']
data = {
    'band': BAND,
    'floors': [{'id': 'buiten', 'name': 'Buiten'}, {'id': 'RDC', 'name': 'Benedenverdieping'}, {'id': 'R1', 'name': 'Slaapverdieping'}, {'id': 'R2', 'name': 'Leefverdieping'}],
    'rooms': [{**r, 'views': [{k: v for k, v in vw.items() if k != 'key' and v is not None} for vw in r['views']]} for r in rooms],
    'order': [o for o in ORDER if o in have],
    'plans': plans,
    'route': [{'room': r, 'view': v, **({'yaw': y} if y is not None else {}), 'text': t} for r, v, y, t in ROUTE if r in have and v < len(next(x for x in rooms if x['id'] == r)['views'])],
    'start': start,
}
txt = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
assert '\u2014' not in txt and '\u2013' not in txt, 'lange streepjes in de teksten'
open(os.path.join(OUT, 'data.js'), 'w', encoding='utf-8').write('window.TOUR=' + txt + ';\n')
missing = [o for o in have if o not in ORDER]
print('ruimtes', len(rooms), 'beelden', sum(len(r['views']) for r in rooms), 'punten', sum(len(v['hot']) for r in rooms for v in r['views']), 'niet in volgorde', missing)
for r in rooms:
    for v in r['views']:
        if v.get('top'):
            continue
        miss = [t for t in r['links'] if t not in [h['to'] for h in v['hot']] and t not in top_ids]
        print(f"  {v['key']:26s} kijk {v['yaw']:5.0f}  punten: {[(h['to'].split('-', 1)[1][:12], round(h['yaw']), round(h['pitch'])) for h in v['hot']]}" + (f"  zonder: {miss}" if miss else ''))

# ------------------------------------------------------------------ controlebladen: band met looppunten en het beeld bij aankomst
if DEBUG:
    os.makedirs(DEBUG, exist_ok=True)
    allv = [(r, v) for r in rooms for v in r['views'] if not v.get('top')]
    per = 6
    W, H = 1400, 600
    for s in range(0, len(allv), per):
        chunk = allv[s:s + per]
        sh = Image.new('RGB', (W + 534, H * len(chunk)), 'black')
        for j, (r, v) in enumerate(chunk):
            src = os.path.join(OUT, 'pano', v['key'] + '.jpg')
            if not os.path.exists(src):
                src = find_src(v['key'])
            if not src:
                continue
            full = Image.open(src).convert('RGB')
            im = full.resize((W, H))
            d = ImageDraw.Draw(im)
            for g in range(0, 360, 30):
                d.line([(g / 360 * W, 0), (g / 360 * W, H)], fill=(255, 255, 255), width=1)
                d.text((g / 360 * W + 3, H - 13), str(g), fill='yellow')
            for h in v['hot']:
                x, y = (h['yaw'] % 360) / 360 * W, (0.5 - h['pitch'] / BAND) * H
                d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(255, 60, 60), outline='white', width=2)
                lab = h['to'].split('-', 1)[1] + ('@' + str(h['view']) if h['to'] == r['id'] else '') + ' ' + h['kind']
                d.rectangle([x + 12, y - 8, x + 14 + 6.3 * len(lab), y + 8], fill='black')
                d.text((x + 15, y - 6), lab, fill='white')
            x0 = v['yaw'] / 360 * W
            d.line([(x0, 0), (x0, H)], fill=(80, 255, 120), width=3)
            d.rectangle([0, 0, 260, 16], fill='black'); d.text((4, 2), v['key'], fill='yellow')
            sh.paste(im, (0, j * H))
            sh.paste(Image.fromarray(persp(np.asarray(full.resize((2048, 878))), v['yaw'], -4, 92, 534, 300)), (W, j * H))
            sh.paste(Image.fromarray(persp(np.asarray(full.resize((2048, 878))), v['yaw'] + 180, -4, 92, 534, 300)), (W, j * H + 300))
        sh.save(os.path.join(DEBUG, f'hot_{s // per:02d}.jpg'), quality=80)
