"""Handmatige gegevens en correcties bovenop de automatische plananalyse.
Alle keuzes staan uitgelegd in NOTES/plan-analyse.md en NOTES/assumpties.md.
"""

# Ramenlijst zoals op de plannen (breedte x hoogte in cm, allege = borstwering in cm).
# status: 'ok', 'supprimee' (niet bouwen), 'condamnee' (niet bouwen)
FE = {
    # RDC
    'Fe-01': dict(floor='RDC', w=74.5, h=110, sill=179, facade='NE'),
    'Fe-02': dict(floor='RDC', w=74.5, h=110, sill=179, facade='NE'),
    'Fe-03': dict(floor='RDC', status='supprimee/condamnee', facade='NE'),
    'Fe-04': dict(floor='RDC', w=143, h=115, sill=186, facade='SO'),
    'Fe-05': dict(floor='RDC', w=96.5, h=194, sill=0, facade='SO'),
    'Fe-06': dict(floor='RDC', w=135, h=136, sill=164, facade='SO'),
    'Fe-19': dict(floor='RDC', w=129, h=210, sill=0, facade='NE'),
    'Fe-20': dict(floor='RDC', w=258.5, h=240, sill=0, facade='NE'),
    'Fe-21': dict(floor='RDC', w=99, h=204, sill=-30, facade='NE'),
    'Fe-22': dict(floor='RDC', status='supprimee', facade='SO'),
    'Fe-23': dict(floor='RDC', w=139, h=199.5, sill=0, facade='SO', label='Fe-023'),
    'Fe-24': dict(floor='RDC', status='supprimee', facade='SO'),
    'Fe-25': dict(floor='RDC', status='supprimee', facade='SO'),
    'Fe-26': dict(floor='RDC', w=144, h=110, sill=97, facade='SO'),
    'Fe-27': dict(floor='RDC', w=98.5, h=98, sill=97, facade='SO'),
    # R+1
    'Fe-07': dict(floor='R1', w=82.5, h=123, sill=89, facade='NE'),
    'Fe-08': dict(floor='R1', w=81.5, h=123, sill=89, facade='NE'),
    'Fe-09': dict(floor='R1', w=91, h=201, sill=10, facade='SO'),
    'Fe-10': dict(floor='R1', w=84, h=128, sill=69, facade='SO'),
    'Fe-11': dict(floor='R1', w=80, h=135, sill=73, facade='SO'),
    'Fe-28': dict(floor='R1', w=139.5, h=110, sill=92, facade='NE'),
    'Fe-29': dict(floor='R1', w=69.5, h=80, sill=116.5, facade='NE'),
    'Fe-30': dict(floor='R1', w=139, h=110, sill=92, facade='NE'),
    'Fe-31': dict(floor='R1', w=138, h=110, sill=92, facade='NE'),
    'Fe-32': dict(floor='R1', w=139, h=199.5, sill=0, facade='SO', label='Fe-032'),
    'Fe-33': dict(floor='R1', w=153.5, h=104.5, sill=91, facade='SO', label='Fe-033'),
    'Fe-34': dict(floor='R1', w=138.5, h=199, sill=0, facade='SO', label='Fe-034'),
    'Fe-35': dict(floor='R1', w=90.5, h=203, sill=0, facade='SO'),
    # R+2
    'Fe-12': dict(floor='R2', w=120, h=119, sill=103, facade='NE'),
    'Fe-13': dict(floor='R2', w=120, h=121.5, sill=103, facade='NE'),
    'Fe-14': dict(floor='R2', w=76, h=95.5, sill=129.5, facade='NE'),
    'Fe-15': dict(floor='R2', w=116.5, h=227.5, sill=0, facade='SO'),
    'Fe-16': dict(floor='R2', w=141, h=231, sill=0, facade='SO'),
    'Fe-18': dict(floor='R2', w=60.5, h=95.5, sill=130, facade='NO'),
    'Fe-36': dict(floor='R2', w=138.5, h=106, sill=93, facade='NE', label='Fe-036'),
    'Fe-37': dict(floor='R2', w=70, h=81, sill=117, facade='NE', label='Fe-037'),
    'Fe-38': dict(floor='R2', w=69.5, h=81, sill=117, facade='NE', label='Fe-038'),
    'Fe-39': dict(floor='R2', w=138.5, h=106, sill=93, facade='NE', label='Fe-039'),
    'Fe-40': dict(floor='R2', w=139, h=199.5, sill=0, facade='SO', label='Fe-040'),
    'Fe-41': dict(floor='R2', w=71, h=106, sill=92, facade='SO'),
    'Fe-42': dict(floor='R2', w=220, h=220, sill=0, facade='loggia'),
}

# indexen van automatisch gevonden 'openingen' die geen opening zijn
DROP_OPENINGS = {
    'RDC': [11, 16],  # zwaaiboog van Fe-05 en Fe-21: zelfde deur als de dagkant (auto8, auto0)
    'R1': [8, 15],    # 8: restje van 4 cm; 15: zwaaiboog van Fe-09 (zelfde deur als auto10)
    'R2': [6],        # niet-gearceerde vloerzone boven de loggia, geen opening
}

# extra openingen (modelmeters). u = richting langs de muur.
EXTRA_OPENINGS = {
    'R2': [
        dict(id='R2-Fe-42', c=[0.735, 1.215], u=[0.9976, 0.0698], width=2.15, depth=[-0.06, 0.06], code='Fe-42'),
    ],
}

# Liftkoker (uit de laag 'Escaliers & ascenseurs'), identiek op de drie niveaus.
LIFT = dict(
    shaft=[[-4.031, -3.442], [-3.879, -5.336], [-2.185, -5.201], [-2.336, -3.307]],
    car=[[-3.662, -3.653], [-3.545, -5.108], [-2.55, -5.028], [-2.667, -3.574]],
    door_side='z+',  # deur aan de kant van de gang (Dgt 1 / Dgt 2 / salon)
)

# extra 'dichtingen' (lijnstukken, 3 cm dik) om zones te scheiden waar het plan een open overgang heeft.
# Dit zijn geen muren: ze dienen enkel om open ruimtes in benoemde zones te verdelen.
STAIR_LANDINGS = [
    dict(stair='esc-hoofd-1', level=3.66, poly=[[1.03, -5.56], [1.70, -5.56], [1.70, -4.70], [1.03, -4.70]]),
    dict(stair='esc-hoofd-1', level=3.66, poly=[[1.06, -4.72], [1.70, -4.72], [1.62, -3.36], [1.06, -3.36]]),
    dict(stair='esc-hoofd-2', level=6.31, poly=[[1.03, -5.56], [1.70, -5.56], [1.70, -4.70], [1.03, -4.70]]),
]

SEPARATORS = {
    'RDC': [
        [[-6.5, 1.885], [-5.467, 1.89]],        # rand van het bordes aan de skideur (borstwering langs de trap)
        [[-5.467, 2.896], [-5.467, 3.35]],      # bordes | skiroom onder de trap
    ],
    'R2': [
        # cuisine | coin biblio en circulation: van de hoek van de koelcellen, net onder de barkrukken, tot de muur van de arriere-cuisine
        [[4.43, -2.3], [4.5, -1.6], [8.45, -1.6], [8.5, -1.95]],
    ],
}

# Labels die geen eigen zone zijn (deeloppervlakte binnen een andere ruimte).
SUBAREAS = {'Surface bassin': 'Espace wellness'}

# Zaadpunten voor de zoneverdeling waar het label ongelukkig staat (naast een smalle doorgang).
SEEDS = {
    'Cuisine': [6.4, -4.8],
    'Salle à manger': [-7.4, -3.9],
}

# Open ruimtes die enkel door een denkbeeldige lijn gescheiden zijn: verdeel volgens de oppervlakte uit het plan.
AREA_SPLITS = {
    # line_dir: richting van de denkbeeldige scheidingslijn (evenwijdig aan de lange gevels, resp. haaks erop)
    'R2': [dict(a='Salle à manger', b='Salon réception', line_dir=[1, 0.042]),
           dict(a='Coin biblio', b='Circulation', line_dir=[0.06, 1])],
}

# Trappen, gemeten op de traplijnen (laag 'Escaliers & ascenseurs').
# path: looplijn van de eerste tot de laatste optrede (modelmeters), width: breedte, risers: aantal optredes.
# from/to: peil onderaan en bovenaan. floors: plannen waarop de trap een eigen zone vormt.
STAIRS = [
    dict(id='esc-dgt1-entree', name='Trap Dgt 1 naar entree', path=[[-3.634, -2.049], [-0.673, -1.812]], width=0.90,
         risers=12, frm=-1.00, to=1.05, floors=['RDC'], kind='binnen'),
    dict(id='esc-ski', name='Trap skiroom naar skideur', path=[[-4.39, 2.41], [-5.467, 2.396]], width=1.00,
         risers=5, frm=-1.00, to=0.00, floors=['RDC'], kind='binnen'),
    dict(id='esc-sport', name='Trap entree naar fitness', path=[[3.47, -1.10], [2.43, -1.10]], width=0.74,
         risers=6, frm=0.11, to=1.05, floors=['RDC'], kind='binnen'),
    dict(id='esc-sas', name='Trap sas van de voordeur', path=[[1.80, -6.165], [1.746, -4.818]], width=0.91,
         risers=7, frm=0.00, to=1.05, floors=['RDC'], kind='binnen'),
    # op het RDC hoort het vak rechtsboven (x 1.08 tot 1.70) bij de portiektrap; de trap loopt er op hoogte boven
    dict(id='esc-hoofd-1', name='Hoofdtrap RDC naar R+1', path=[[1.51, -2.90], [0.57, -2.90], [0.60, -5.13], [1.03, -5.13]],
         width=0.90, risers=15, frm=1.05, to=3.66, floors=['RDC'], kind='binnen', well=[[0.07, -2.42], [1.62, -2.40], [1.60, -3.35], [1.06, -3.36], [1.08, -5.56], [0.14, -5.56]]),
    # bordessen van de hoofdtrap: aankomst rechtsboven, en op R+1 de strook tussen beide steekarmen
    dict(id='esc-hoofd-2', name='Hoofdtrap R+1 naar R+2', path=[[1.51, -2.90], [0.57, -2.90], [0.60, -5.13], [1.03, -5.13]],
         width=0.90, risers=15, frm=3.66, to=6.31, floors=['R1', 'R2'], kind='binnen', well=[[0.07, -2.42], [1.62, -2.40], [1.60, -3.35], [1.06, -3.36], [1.08, -4.72], [1.70, -4.72], [1.70, -5.56], [0.14, -5.56]]),
    dict(id='esc-dgt2-dgt3', name='Trap Dgt 2 naar Dgt 3', path=[[-3.634, -2.049], [-1.72, -1.896]], width=0.90,
         risers=8, frm=2.30, to=3.66, floors=['R1'], kind='binnen'),
    dict(id='esc-salon', name='Trap salon naar circulation', path=[[-3.904, -2.07], [-1.75, -1.90]], width=0.90,
         risers=9, frm=4.86, to=6.31, floors=['R2'], kind='binnen'),
    dict(id='esc-buiten', name='Overdekte buitentrap terras naar R+1', path=[[-1.744, 3.909], [-1.328, -0.673]], width=0.98,
         risers=13, frm=1.05, to=3.66, floors=['RDC', 'R1'], kind='buiten'),
]
