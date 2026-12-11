# Chalet Megève: interactieve 3D-wandeling

Een volledig ingericht 3D-model van het chalet "St Paul" in Megève (APD 2, plannen van 26-09-24), opgebouwd uit de plannen in `plan/`. Je wandelt door alle ruimtes, neemt de trappen of de lift, bekijkt elke verdieping in doorsnede en schakelt tussen dag, schemering en nacht. Stijl: warm, luxueus alpien (verweerd hout, natuursteen, onyx, bouclé, schapenvacht, veel indirect LED-licht).

## Starten

```bash
npm install
npm run dev        # ontwikkelserver op http://localhost:5180
npm run build      # typecontrole en statische build in dist/
npm run preview    # dient dist/ op http://localhost:5181
```

`dist/` is een statische site: zet de map op eender welke webserver (alle paden zijn relatief). Een recente browser met WebGL2 is nodig.

URL-opties: `?q=laag|midden|hoog` (beeldkwaliteit), `?shot=1` (zonder interface, voor schermafdrukken), `?vid=1` (beeld per beeld, voor de video).

## Bediening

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
