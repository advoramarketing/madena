# Chalet Megève: fotorealistische wandeling en 3D-model

Dit project bevat twee versies van hetzelfde chalet:

1. **De fotorealistische wandeling** in `tour/`: 42 rondkijkbeelden (360 graden) van alle ruimtes, het dakterras en de buitenkant, met een bovenaanzicht per verdieping. Je kijkt in elke ruimte vrij rond en loopt via deuren en trappen naar de volgende, met plattegrond en een begeleide rondleiding. Dit is de versie voor de klant.
2. **Het 3D-model** in `src/`: de technische basis, opgebouwd uit de plannen. Hieruit komen de camerastandpunten en de indeling van elk beeld.

## Fotorealistische wandeling (`tour/`)

`tour/` is een statische site zonder bouwstap: zet de map op eender welke webserver, of test lokaal met `python3 -m http.server` in `tour/`.

| Actie | Desktop | Mobiel |
| --- | --- | --- |
| Rondkijken | slepen, of pijl links en rechts | vegen |
| In- en uitzoomen | muiswiel | knijpen met twee vingers |
| Naar een andere ruimte lopen | klik op een punt bij een deur, een trap of op de vloer; pijl omhoog loopt naar het punt recht voor je | tik op een punt |
| Vorige of volgende ruimte | pijlen links en rechts in beeld, of PageUp en PageDown | pijlen onderaan |
| Tekst tonen of verbergen | klik op de titel | tik op de titel |
| Bovenaanzicht van de verdieping | knop Bovenaanzicht, daarna klik op een ruimte | knop met de lagen, daarna tik op een ruimte |
| Plattegrond en ruimtelijst | knop Plattegrond, of de kleine kaart rechtsboven | knop Plattegrond |
| Begeleide rondleiding | knop Rondleiding, of spatie | knop Rondleiding |

Elke ruimte is een rondkijkbeeld: 360 graden in de breedte en 154 graden in de hoogte (recht omhoog en recht omlaag zijn afgesneden). Op de plattegrond zie je waar je staat en in welke richting je kijkt. Zonder WebGL toont de wandeling hetzelfde beeld als een vlakke strook die je opzij sleept.

Huisstijl van de beelden, zoals de opdrachtgever die opgaf: hout in lichtgrijze tinten met donkergrijs hout als tweede afwerking, wit Italiaans marmer met groene adering, meubels en stoffen in neutrale tinten (geen groene meubels), overal indirect licht en bediening met KNX-toetsen van Basalte.

Hoe de beelden gemaakt zijn:

1. `tools/shots/pano.mjs` neemt per standpunt (`tools/tour/pano-points.json`) zes kubusvlakken op uit het 3D-model. `tools/tour/equirect.py` zet die om naar een rondkijkband van 21:9 en `tools/tour/grade.py` haalt de warme zweem van de schemeropname eruit, zodat hout grijs leest en marmer wit. De banden staan in `export/bron/pano/`. Zo kloppen standpunt, kamervorm, ramen, deuren en meubelopstelling met het plan. `tools/shots/top.mjs` maakt per verdieping een bovenaanzicht van het opengesneden model (`export/bron/boven-*.jpg`, met de ligging van elke ruimte in `tools/tour/top-meta.json`).
2. Elke band gaat als referentie naar een beeldmodel (Higgsfield, Nano Banana 3, 21:9 op 4K; de bovenaanzichten 16:9 op 2K), met een vaste opdracht: zelfde projectie en indeling, maar met echte materialen en echt licht. `python3 tools/tour/prompts.py` schrijft de opdracht per standpunt naar `tools/tour/pano-prompts.json` en per bovenaanzicht naar `tools/tour/top-prompts.json`.
3. `python3 tools/tour/build.py <map met de renders>` zet de beelden om naar `tour/pano`, `tour/img` en `tour/thumb`, werkt de naad tussen linker- en rechterrand bij, berekent de looppunten uit de deur- en trapposities in `data/chalet.json` (met handmatige correcties in `tools/tour/hotspots.json` en de startkijkrichting per standpunt in `tools/tour/yaw0.json`), tekent de plattegronden en schrijft `tour/data.js`. Met `--debug <map>` komen er controlebladen met raster en looppunten.

Twee hulpjes voor de nacontrole: `tools/tour/persp.py` maakt uit een band een gewoon controlebeeld in een gekozen kijkrichting, en `tools/tour/retouch.py` vult een aangeduid vlakje in de band met de omliggende kleur (gebruikt om een merknaam weg te halen die het beeldmodel zelf op de wasmachines had getekend).

De teksten, de volgorde en de rondleiding staan bovenaan in `tools/tour/build.py`.

## 3D-model

Een volledig ingericht 3D-model van het chalet "St Paul" in Megève (APD 2, plannen van 26-09-24), opgebouwd uit de plannen in `plan/`. Je wandelt door alle ruimtes, neemt de trappen of de lift, bekijkt elke verdieping in doorsnede en schakelt tussen dag, schemering en nacht. Stijl: warm, luxueus alpien (verweerd hout, natuursteen, onyx, bouclé, schapenvacht, veel indirect LED-licht).

### Starten

```bash
npm install
npm run dev        # ontwikkelserver op http://localhost:5180
npm run build      # typecontrole en statische build in dist/
npm run preview    # dient dist/ op http://localhost:5181
```

`dist/` is een statische site: zet de map op eender welke webserver (alle paden zijn relatief). Een recente browser met WebGL2 is nodig.

URL-opties: `?q=laag|midden|hoog` (beeldkwaliteit), `?shot=1` (zonder interface, voor schermafdrukken), `?vid=1` (beeld per beeld, voor de video).

### Bediening

| Actie | Desktop | Mobiel |
| --- | --- | --- |
| Wandelen | W A S D of pijltjes, Shift om sneller te gaan | joystick links onderaan |
| Rondkijken | slepen met de muis | slepen met een vinger |
| Ruimtelijst | M | knop Ruimtes |
| Verdieping | 1 RDC, 2 R+1, 3 R+2, 0 buiten | verdiepingskeuze |
| Licht (dag, schemering, nacht) | L | menu |
| Rondleiding | T | menu |
| Fotomodus | P | menu |
| Bediening tonen | H | menu |

Verder: klik in de minimap om er naartoe te gaan, gebruik de lift via de knop als je ervoor staat, en kies bovenaan tussen Wandelen, Orbit en Doorsnede.

## Structuur

```
data/chalet.json        plananalyse: muren, openingen, ruimtes, peilen, trappen, lift, balkons, zwembad, daken
src/build/              architectuur uit chalet.json (muren, vloeren, dak, openingen, trappen, terrein)
src/furnish/            inrichting per ruimte (rooms.ts) met parametrische meubels (items*.ts)
src/materials/          procedurele materialen en texturen
src/scene/              licht, lucht en bergen, kamerprobes, nabewerking
src/nav/                wandelen met botsingen, trappen, doorsnede en zelftests
src/ui/                 interface: intro, ruimtelijst, minimap, verdiepingen, licht, rondleiding, fotomodus
tools/analysis/         plananalyse (Python, PyMuPDF)
tools/shots/            schermafdrukken per kamer, vaste camerapunten, video
tools/debug/            tests zonder browser (trappen, deuren, inrichting)
tools/tour/             bouwt de fotorealistische wandeling (build.py, prompts.py, equirect.py, pano-points.json, hotspots.json)
tour/                   de fotorealistische wandeling (statische site)
export/bron/            rondkijkbanden en bovenaanzichten uit het 3D-model, de basis voor de fotorealistische beelden
NOTES/                  design bible, plananalyse, assumpties, ruimtefiches, referenties, assets, checklist
export/stills/          stilstaande beelden
export/rondleiding.mp4  videorondleiding
```

## Controles en tests

```bash
npx tsx tools/debug/walk_node.ts          # elke trap op en af en door elke deur, zonder browser
npx tsx tools/debug/furn_dump.ts          # botsvlakken, lichten en plaatsingsmeldingen van de inrichting
node tools/shots/room-tour.mjs "http://localhost:5181/?shot=1&q=laag" export/rooms "" schemering
node tools/shots/video.mjs "http://localhost:5181/?shot=1&vid=1&q=laag" export/rondleiding.mp4 20
```

## Documentatie

- `NOTES/plan-analyse.md`, `NOTES/niveaus.md`, `NOTES/kalibratie.md`: hoe het plan gelezen is.
- `NOTES/assumpties.md`: alles wat niet op het plan staat en dus aangenomen is.
- `NOTES/design-bible.md`, `NOTES/referenties.md`, `NOTES/ruimtes/`: stijl en inrichting per ruimte.
- `NOTES/assets.md`: herkomst en licenties (geen foto's of modellen van derden).
- `NOTES/checklist.md`: visueel nagekeken punten.

Het plan-PDF blijft lokaal in `plan/` (niet in git) en wordt nooit gewijzigd.
