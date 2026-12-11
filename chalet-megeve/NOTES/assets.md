# Assets en licenties

Het eindproduct bevat geen foto's, scans of 3D-modellen van derden. Alles wat je ziet, wordt in code opgebouwd of door een eigen script gegenereerd. Referentiebeelden (Pinterest, magazines, websites van chaletbouwers) zijn enkel als inspiratie gebruikt. Ze staan niet in de repository en niet in `dist/`. De bronnen staan in `NOTES/design-bible.md` en `NOTES/referenties.md`.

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
