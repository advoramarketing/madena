# Assets en licenties

Het eindproduct bevat geen foto's, scans of 3D-modellen van derden. In het 3D-model wordt alles in code opgebouwd of door een eigen script gegenereerd. De beelden van de fotorealistische wandeling zijn met een beeldmodel gemaakt op basis van eigen voorbeelden uit dat 3D-model (zie onderaan). Referentiebeelden (Pinterest, magazines, websites van chaletbouwers) zijn enkel als inspiratie gebruikt. Ze staan niet in de repository en niet in `dist/`. De bronnen staan in `NOTES/design-bible.md` en `NOTES/referenties.md`.

## Texturen

- 65 materialen met kleur-, normaal- en ruwheidskaart in `public/assets/tex/*.webp` (ongeveer 5 MB samen), plus `manifest.json`.
- Allemaal procedureel gegenereerd door `tools/gen-textures.ts` met de generatoren in `src/materials/` (ruis, planken, steen, marmer, weefsels, vacht, rotan, verweerd hout, verlichte steen en zoutsteen).
- Opnieuw maken: `npx tsx tools/gen-textures.ts` (alles) of `npx tsx tools/gen-textures.ts onyx calacatta` (enkele materialen).

## 3D-geometrie

- Architectuur: uit `data/chalet.json` (eigen plananalyse van het PDF-dossier) door `src/build/`.
- Meubels, verlichting, sanitair, keuken, wellness, decoratie en buitenaanleg: parametrisch in code, `src/furnish/items.ts`, `items2.ts` en `items3.ts`.
- Lucht, bergen, sterren, vlammen, water en de zwart-witte bergfoto's aan de muren: procedurele shaders en canvastekeningen (`src/scene/atmosphere.ts`, `src/furnish/fx.ts`).

## Lettertypes

- Cormorant Garamond en Inter, via `@fontsource` meegebundeld. Licentie: SIL Open Font License 1.1.

## Bibliotheken

| Pakket | Versie | Licentie | Rol |
| --- | --- | --- | --- |
| three | 0.187 | MIT | 3D-weergave |
| postprocessing | 6.39 | Zlib | bloom, tonemapping, SMAA, vignet |
| n8ao | 2.1 | ISC | ambient occlusion |
| polygon-clipping | 0.15 | MIT | 2D-veelhoekbewerkingen voor muren en vloeren |
| vite | 8.4 | MIT | bouwen en ontwikkelserver (alleen ontwikkeling) |
| typescript, tsx | 7.0, 4.23 | Apache-2.0, MIT | typecontrole en scripts (alleen ontwikkeling) |
| sharp | 0.35 | Apache-2.0 | WebP-export van texturen (alleen ontwikkeling) |
| playwright (voorgeïnstalleerd) | | Apache-2.0 | schermafdrukken, tests en video (alleen ontwikkeling) |

## Wat bewust niet in de repository staat

- Het plan-PDF in `plan/` (bevat adres- en contactgegevens; de repository is publiek). `plan/` wordt nooit gewijzigd.
- Werkscreenshots (`export/shots/`) en tussenbeelden van de video.
- Beelden die de opdrachtgever als referentie meegaf.

## Fotorealistische beelden (`tour/`)

- 55 beelden in `tour/img/` (2048 x 1152, JPG) en `tour/thumb/`: 6 buiten, 13 op RDC, 22 op R+1 en 14 op R+2.
- Gemaakt met Higgsfield, model Nano Banana 3, 16:9 op 2K, via het account van de opdrachtgever. De originelen (2720 x 1530, PNG) staan in de generatiegeschiedenis van dat account.
- Invoer per beeld: een eigen voorbeeld uit het 3D-model (`export/bron/`) als referentie, plus een tekstopdracht. Er is geen enkele foto van derden als invoer gebruikt. De Pinterest-schermafdrukken van de opdrachtgever zijn enkel bekeken als inspiratie voor stijl en materialen en zijn nooit geüpload.
- Kosten: ongeveer 50 credits in totaal (0,75 credit per beeld, proefbeelden en twee herkansingen inbegrepen).
- Vaste opdracht (Engels, per ruimte aangevuld met materialen en licht):
  - Begin: "Photorealistic architectural interior photograph, built from this rough 3D preview of {ruimte} in an ultra-luxury alpine chalet in Megeve. Keep the same camera position, perspective, room shape, ceiling, openings and furniture layout; turn every blocky object into a real, finely detailed high-end version. Do not add or remove windows or doors."
  - Midden: materialen van de ruimte volgens de design bible, en het licht (warm 2700K binnen, blauwe winterschemering buiten).
  - Einde: "Full-frame camera, wide tilt-shift lens, f/8, ultra sharp, natural white balance, interior design magazine quality. No people, no text, no watermark, no CGI look."
- Lettertypes van de wandeling: Cormorant Garamond en Inter (SIL Open Font License 1.1), als woff2 in `tour/fonts/`.
- Bekende schoonheidsfoutjes: op de wasmachines in de wasruimte en op enkele ski's in de skiroom heeft het beeldmodel zelf een merknaam getekend. Wie de beelden publiek gebruikt, laat die twee beelden best opnieuw maken of retoucheren.
