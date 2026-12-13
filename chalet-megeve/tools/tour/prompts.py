#!/usr/bin/env python3
"""Schrijft per standpunt de opdracht voor de fotorealistische rondkijkband (tools/tour/pano-prompts.json).

De band uit het 3D-model (export/bron/pano/<standpunt>.jpg) gaat als referentie mee; de opdracht legt de huisstijl vast:
lichtgrijs hout en donkergrijs hout, wit Italiaans marmer met groene adering, neutrale meubels (geen groene meubels),
enkel indirect licht en KNX-bediening van Basalte.

Gebruik: python3 tools/tour/prompts.py
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
POINTS = json.load(open(os.path.join(HERE, 'pano-points.json'), encoding='utf-8'))

HEAD = ('Turn this reference into a photorealistic 360 degree equirectangular panorama photograph of the same {kind}, shot with a professional 360 camera '
        'on a tripod at eye height. Keep exactly the same equirectangular projection, the same horizon line in the middle of the image, the same curved '
        'perspective lines, and the same position of every wall, window, door, stair, opening and piece of furniture. The left edge and the right edge '
        'must continue seamlessly into each other. ')
STYLE = ('Materials throughout the house, in two timber finishes and one stone. Timber finish one: light grey washed oak and pale silver grey brushed old wood with fine grain, '
         'a cool pale grey that never turns beige, yellow, honey or orange, on floors, wall cladding and ceilings. Timber finish two: dark grey stained oak, matt anthracite grey '
         'with visible grain, on fitted joinery, cabinet fronts and door frames. Stone: white Italian marble with flowing green veining, a bright white ground with clearly visible '
         'soft sage to deep green veins on every marble surface, floors included. Stone floors are smooth honed slabs without dots, pits or holes. Walls in off white lime plaster. '
         'Furniture and textiles stay strictly neutral and calm: off white boucle, ivory linen, sand, greige, taupe and warm grey wool, a few pieces in soft cognac leather. '
         'No green furniture at all: no green chairs, no green sofas, no green cushions, no green rugs, no green curtains. The only green is the veining in the marble '
         'and a few natural plants. Fittings in brushed dark bronze. The lighting is exclusively indirect: hidden warm white LED coves along the ceiling '
         'edges, backlit niches and mirrors, thin light lines under benches, shelves and plinths. Clean ceilings: no spotlights, no recessed downlights, no pendant lamps, no bare bulbs. '
         'Beside each door a small brushed metal Basalte KNX keypad with round buttons. ')
NO_LAMPS = 'Clean ceilings: no spotlights, no recessed downlights, no pendant lamps, no bare bulbs. '
ONE_LAMP = 'Clean ceilings: no spotlights, no recessed downlights, no bare bulbs; the only hanging light is the sculptural blown glass chandelier, softly glowing. '
CHANDELIER = ('R2-Salon_réception', 'R2-Salle_à_manger')
assert NO_LAMPS in STYLE
TAIL = ('Professional high end interior photography for an architecture magazine, natural materials with fine grain and texture, soft realistic shadows, high dynamic range, '
        'sharp everywhere. No people, no text, no logos or brand names on appliances and objects, no watermark, no fisheye black corners.')
TAIL_EXT = ('Professional architecture photography, natural materials with fine grain and texture, crisp snow, soft realistic light, high dynamic range, sharp everywhere. '
            'No people, no cars, no text, no watermark, no fisheye black corners.')

CHURCH = ('the stone bell tower of the church of Megeve (cream rendered square tower with a clock, arched belfry openings and a grey onion shaped spire with a small lantern)')
OUT = {
    'SO': 'Through the windows on the garden side: a snowy garden with hedges, the snow covered roofs of the old village, ' + CHURCH + ' and the mountains under a deep blue dusk sky. ',
    'NE': 'Through the windows on the street side: a narrow snowy village lane with old timber chalets, a wooden fence, snowy trees and warm lit windows at dusk. ',
    'NE2': 'Through the small windows on the street side: snowy rooftops of old timber chalets and warm lit windows at dusk, seen from the top floor. ',
    'NO': 'Through the small gable window: the snowy roofs of the neighbouring old chalets at dusk. ',
}
HOUSE = ('The building is an existing traditional village chalet and must keep its real look: a plinth in rough rubble stone, lower floors in cream ochre lime render, '
         'upper floors and gables in dark brown horizontal timber boards, small windows with wooden shutters, balconies with carved wooden balustrades, '
         'a wide overhanging roof covered with snow, warm light in the windows. ')

MARBLE = 'white Italian marble with flowing green veining'
BED = ('a large bed with crisp white linen, an off white boucle headboard and a {tone} wool throw, bedside tables in light grey oak with small shaded lamps, '
       'a fitted wardrobe in dark grey stained oak, {extra}, a soft off white wool rug on light grey oak planks, ivory linen curtains, a ceiling of light grey timber boards')
BATH = ('floor and walls in large book matched slabs of ' + MARBLE + ', a vanity carved from the same marble on a dark grey stained oak cabinet '
        'with brushed dark bronze taps, round mirrors with a soft backlit halo, a walk in rain shower behind clear glass, thick white towels, a small light grey oak stool and one green plant')
WC = ('a wall hung toilet, walls in ' + MARBLE + ' and off white lime plaster, a small marble hand basin on a dark grey oak shelf, a brushed dark bronze flush plate and a narrow backlit niche '
      'with a candle and a small plant')
HALL = ('wall panels in light grey washed oak, doors and door frames in dark grey stained oak, off white lime plaster, a floor in {floor} with a sand coloured wool runner, a staircase with a slim dark steel '
        'balustrade and softly lit treads, a hidden light cove along the ceiling')

# standpunt-ruimte -> (soort ruimte, beschrijving, gevels met ramen)
ROOMS = {
    'RDC-Entrée': ('entrance hall', 'wall panelling in light grey washed oak with a coat rack and wool coats in cream, camel and grey, a bench with cognac leather cushions, '
                   'a round mirror with a soft backlit glow above a slim console in ' + MARBLE + ', a floor in the same honed marble with a woven sand coloured rug, '
                   'a small olive tree in a clay pot and an open oak staircase with a slim dark steel balustrade and softly lit treads', ''),
    'RDC-Espace_wellness': ('indoor pool and wellness room', 'a long indoor swimming pool lined with fine natural stone mosaic in soft grey green and softly lit under water, floor and walls in large '
                            'slabs of ' + MARBLE + ', a ceiling of light grey washed oak slats with hidden light, a glass fronted sauna cabin in pale wood, '
                            'cushioned daybeds in off white with ivory towels and sand coloured throws, lanterns with candles and a few green plants', 'SO'),
    'RDC-Salle_de_sport': ('private gym', 'a feature wall of vertical dark grey stained oak slats with a flat screen, a treadmill, an exercise bike and a rowing machine in matt black, '
                           'a rack with dumbbells, yoga mats in sand and grey, a floor of light grey oak planks, rolled white towels and a short stair up to the entrance hall', 'NE'),
    'RDC-Local_Technique': ('plant room', 'a clean technical room with a heat pump, hot water tanks, pool filtration with neatly fixed copper and stainless pipes, a grey metal '
                            'electrical cabinet for the KNX home automation, a metal shelf with storage boxes, a painted light grey floor and white walls in even soft light', ''),
    'RDC-Buanderie': ('laundry room', 'tall cabinets in dark grey stained oak, a stacked washing machine and dryer in a niche, a deep sink and a worktop in ' + MARBLE + ' with a brushed dark bronze tap, '
                      'folded linen and wicker baskets and a pale stone floor', 'NE'),
    'RDC-WC_invités_rdc': ('guest toilet', 'a wall hung toilet, a small basin carved from ' + MARBLE + ' on a floating dark grey oak shelf, a round mirror with a soft backlit halo, '
                           'walls in the same marble and off white lime plaster and a brushed dark bronze flush plate', ''),
    'RDC-Massage': ('massage and treatment room', 'massage tables with thick off white towels and sand coloured blankets, a basin in ' + MARBLE + ', shelves with rolled towels, candles and oils, '
                    'wall panels in light grey oak with backlit niches, ivory linen curtains and a calm dim atmosphere', 'SO'),
    'RDC-Ski_room': ('ski room', 'fitted lockers in dark grey stained oak with heated boot dryers, skis and helmets in racks, benches in light grey oak with cognac leather cushions, '
                     'a honed pale grey stone floor, wall hooks with ski jackets and a short stair to the outside door', 'SO'),
    'RDC-Dgt_1': ('lower hallway', HALL.format(floor='honed pale grey stone'), ''),
    'R1-Chambre_1': ('guest bedroom', BED.format(tone='sand coloured', extra='a writing desk at the window and an armchair in taupe wool'), 'NE'),
    'R1-Chambre_2': ('guest bedroom', BED.format(tone='warm grey', extra='a reading armchair in greige wool and a glazed door to a balcony'), 'SO'),
    'R1-Chambre_3': ('guest bedroom', BED.format(tone='camel', extra='a slim console in light grey oak and a glazed door to a balcony'), 'SO'),
    'R1-Chambre_4': ('guest bedroom', BED.format(tone='soft taupe', extra='a wall of light grey oak panelling behind the bed with a backlit niche'), 'NE'),
    'R1-Chambre_5_master': ('master suite', 'a king size bed with crisp white linen, an off white boucle headboard and cushions in sand and taupe velvet, a sofa in off white boucle, '
                            'a bench at the foot of the bed, fitted wardrobes in dark grey stained oak, a large off white wool rug on light grey oak planks, ivory linen curtains, '
                            'a ceiling of light grey timber boards and a glazed door to a balcony', 'SO'),
    'R1-Sdb_1': ('bathroom', BATH, ''), 'R1-Sdb_2': ('bathroom', BATH, 'SO'), 'R1-Sdb_3': ('bathroom', BATH, ''), 'R1-Sdb_4': ('bathroom', BATH, 'NE'),
    'R1-Sdb_5': ('master bathroom', BATH + ', a freestanding bathtub carved from the same green veined white marble by the window and an olive tree in a clay pot', 'NE'),
    'R1-WC_1': ('separate toilet', WC, 'NE'), 'R1-WC_2': ('separate toilet', WC, ''), 'R1-WC_3': ('separate toilet', WC, ''),
    'R1-WC_4': ('separate toilet', WC, ''), 'R1-WC_5': ('separate toilet', WC, ''),
    'R1-Dgt_2': ('bedroom floor landing', HALL.format(floor='light grey oak planks'), ''),
    'R1-Dgt_3': ('bedroom floor landing at the main staircase', HALL.format(floor='light grey oak planks') + ', a bench with a sheepskin under the window', 'NE'),
    'R1-Rgt': ('linen room', 'open shelves in light grey washed oak filled with folded white towels, linen, wool blankets in cream, sand and grey and wicker baskets, '
               'with a soft light line under each shelf', ''),
    'R2-Salon_réception': ('grand living room under the pitched roof', 'a high pitched ceiling in light grey washed timber boards with heavy pale grey beams, a monumental fireplace '
                           'clad in book matched ' + MARBLE + ' with a real burning fire, deep sofas in off white boucle with cushions in sand and taupe velvet, armchairs in soft cognac leather, '
                           'a large hand knotted wool rug in ivory and warm grey on light grey oak planks, coffee tables in the same marble and brushed dark bronze with art books and candles, '
                           'low cabinets in dark grey stained oak, ivory linen curtains and a sculptural chandelier of blown glass', 'SO'),
    'R2-Salle_à_manger': ('dining room under the pitched roof', 'a long dining table in dark grey stained oak with chairs upholstered in warm grey and taupe wool, a cloud shaped chandelier of blown glass globes, '
                          'a sideboard in dark grey stained oak with a top in ' + MARBLE + ', a pitched ceiling of light grey timber with pale beams, the table set with ceramic plates, glasses and candles', 'NE'),
    'R2-Cuisine': ('kitchen', 'handleless cabinets in dark grey stained oak, a large island with waterfall sides and worktops in ' + MARBLE + ', a backsplash in the same marble with a thin '
                   'light line under it, bar stools in cognac leather, integrated ovens, a brushed dark bronze tap and a bowl of lemons. Beyond the island the room opens to the library corner, and behind its sofa '
                   'a wide sliding glass wall leads onto the covered roof terrace of this top floor: a timber deck under the roof overhang with a carved timber balustrade, an outdoor dining table with chairs and '
                   'lanterns, and beyond the balustrade only the snowy rooftops of the village far below and the mountains. Never a garden, a lawn or a fence outside that glass wall', 'NE2'),
    'R2-Arrière_cuisine': ('back kitchen', 'a professional stainless steel range cooker, a deep sink, worktops in ' + MARBLE + ', open shelves with copper pans and ceramic jars and cabinets in light grey oak', 'NE'),
    'R2-Coin_biblio': ('library lounge', 'a wide floor to ceiling sliding glass wall that opens onto a covered roof terrace, bookcases in dark grey stained oak filled with books with a soft light line on every shelf, '
                       'a sofa in off white boucle, club chairs in soft cognac leather, a round coffee table in ' + MARBLE + ' and an ivory wool rug. Beyond the glass wall the covered roof terrace '
                       'with outdoor furniture, the snow covered roofs of the old village and ' + CHURCH + ' at dusk', ''),
    'R2-Circulation': ('upper landing between kitchen, library and living room', HALL.format(floor='light grey oak planks') + ', an armchair in taupe wool and a sliding glass door to a covered roof terrace', 'NE'),
    'R2-Ch_-': ('walk in freezer room', 'stainless steel walls and shelving with neatly stored boxes and frosted packages, cool white light strips under the shelves and a grey resin floor', ''),
    'R2-Ch_+': ('walk in cold pantry', 'shelves in stainless steel and light grey oak with cheeses, jars of preserves, crates of fresh vegetables and bottles, cool soft light strips under the shelves', ''),
    'R2-Wc_invités_étage': ('guest toilet', 'a softly backlit wall of translucent white onyx with green veining, a basin in ' + MARBLE + ' on a floating dark grey oak shelf, a wall hung toilet and a round mirror with a backlit halo', ''),
}
TERRACE = ('covered roof terrace under the timber roof of the chalet', 'a floor of pale grey timber decking, dark brown timber posts and roof beams overhead with a hidden warm light line, '
           'a carved wooden balustrade, outdoor sofas with off white cushions, sheepskins and sand coloured wool blankets, {extra}lanterns with candles and planters with small conifers. '
           'A wide sliding glass wall leads into the softly lit library. Beyond the balustrade: the snowy garden, the snow covered roofs of the old village, '
           + CHURCH + ' and the mountains under a deep blue dusk sky')
EXT = {
    'X-steeg': ('place', 'This is Chemin du Maz, a narrow lane in the old village centre of Megeve, French Alps, on a winter evening at blue hour. ' + HOUSE +
                'On the lane side the chalet has wooden garage doors and an entrance porch with a lantern. The lane is cleared with low snow banks at the sides; opposite stand a wooden fence, '
                'snowy trees and neighbouring old chalets with lit windows; the lane runs on between old village houses. '),
    'X-kop': ('place', 'This is the free gable end of a chalet in the old village centre of Megeve, French Alps, on a winter evening at blue hour. ' + HOUSE +
              'Around the viewer a small snowy forecourt, a hedge and a lawn under snow. Keep ' + CHURCH + ' exactly where the tower stands in the reference, rising above the snow covered roofs '
              'of the village, with the mountains behind under a deep blue sky. '),
    'X-tuin': ('place', 'This is the snowy garden on the south west side of a chalet in the old village centre of Megeve, French Alps, on a winter evening at blue hour. ' + HOUSE +
               'On this side every floor has a balcony, and under the roof at the top there is a recessed covered roof terrace with a wide glazed sliding wall behind it. No terrace is added on the ground. '
               'Around the viewer a lawn under fresh snow, hedges and a few spruces; behind the viewer the snow covered roofs of the old village with ' + CHURCH +
               ' exactly where the tower stands in the reference, and the mountains under a deep blue sky. '),
}

out = []
for p in POINTS:
    key, room = p['key'], p['room']
    if room in EXT:
        kind, text = EXT[room]
        prompt = HEAD.format(kind=kind) + text + TAIL_EXT
    else:
        if room == 'R2-Logia':
            kind, desc = TERRACE[0], TERRACE[1].format(extra='a long outdoor dining table with chairs, a round fire bowl with real flames, ' if key.endswith('_q') else 'a low table, ')
            sides = ''
        else:
            kind, desc, sides = ROOMS[room]
        prompt = (HEAD.format(kind=kind) + f'This is the {kind} of an ultra luxury chalet in the village centre of Megeve, French Alps, at blue hour: {desc}. '
                  + (STYLE.replace(NO_LAMPS, ONE_LAMP) if room in CHANDELIER else STYLE) + ''.join(OUT[s] for s in sides.split(',') if s) + TAIL)
    assert '\u2014' not in prompt and '\u2013' not in prompt
    out.append({'key': key, 'prompt': prompt})
json.dump(out, open(os.path.join(HERE, 'pano-prompts.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'opdrachten', 'langste', max(len(o['prompt']) for o in out), 'tekens')


# ------------------------------------------------------------------ bovenaanzichten (een per verdieping)
TOP_HEAD = ('Photorealistic top-down architectural cutaway render, seen from directly above like a furnished dollhouse floor plan with the roof and ceilings removed, '
            'of the {floor} of an ultra luxury chalet in the village centre of Megeve, built from this rough 3D preview. Keep exactly the same overhead camera, '
            'the same building outline and rotation, the same wall layout, room shapes, door openings, stairs and furniture positions. '
            'Do not move, add or remove walls, rooms or furniture. ')
TOP_STYLE = ('Finishes: timber floors in light grey washed oak planks, a cool pale grey that never turns beige, yellow or orange; stone floors and all bathrooms in ' + MARBLE +
             ', smooth honed slabs without dots; fitted joinery, wardrobes and kitchen fronts in dark grey stained oak; walls in off white lime plaster. '
             'Furniture and textiles strictly neutral: off white boucle, ivory linen, sand, greige, taupe and warm grey wool, a few pieces in soft cognac leather. '
             'No green furniture, no green rugs, no green cushions. Soft warm indirect light glowing in every room, no visible lamps on the walls. '
             'Fresh snow on the ground around the building. ')
TOP_TAIL = 'Architectural visualisation for a real estate brochure, crisp detail, soft shadows. No people, no text, no labels, no dimensions, no watermark.'
TOP = {
    'RDC': ('ground floor', 'This floor holds the entrance hall, the wellness with a long indoor swimming pool with clear turquoise water, a sauna, a hammam and loungers, '
            'a massage room with two massage tables, a gym with a treadmill and a bench, the ski room with ski racks and boot warmers, a laundry and a technical room. '),
    'R1': ('first floor, the bedroom floor', 'This floor holds five bedrooms, each with a large bed in off white linen, its own marble bathroom and its own toilet, '
           'a linen room, two landings and the stairs, with timber balconies along the long garden side. '),
    'R2': ('top floor, the living floor under the roof', 'This floor holds the large salon with a marble fireplace, a long corner sofa and a coffee table, '
           'the dining room with a long dark grey table and many chairs, the open kitchen with a curved island with a white marble top and a back kitchen, '
           'a library corner with bookshelves, a curved sofa and armchairs, a guest toilet, a pantry and a cold room. On the garden side the facade steps back: '
           'there lies a covered roof terrace with a carved timber balustrade, outdoor sofas, a dining table and a fire bowl, reached through a wide sliding glass wall from the library. '),
}
tops = []
for fl, (name, text) in TOP.items():
    prompt = TOP_HEAD.format(floor=name) + text + TOP_STYLE + TOP_TAIL
    assert '\u2014' not in prompt and '\u2013' not in prompt
    tops.append({'key': 'boven-' + fl, 'prompt': prompt})
json.dump(tops, open(os.path.join(HERE, 'top-prompts.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(tops), 'bovenaanzichten', 'langste', max(len(o['prompt']) for o in tops), 'tekens')
