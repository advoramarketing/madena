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

- 42 rondkijkbeelden in `tour/pano/` (elk in twee maten: 4096 x 1756 en 6122 x 2624, JPG), 3 bovenaanzichten in `tour/img/` (2560 x 1440), 45 miniaturen in `tour/thumb/` en een voorbeeldbeeld voor de gedeelde link (`tour/cover.jpg`, een uitsnede uit het rondkijkbeeld van de tuinzijde). Verdeling: 3 buiten, 10 op RDC, 18 op R+1 en 11 op R+2.
- Gemaakt met Higgsfield, model Nano Banana 3, via het account van de opdrachtgever: de rondkijkbeelden op 21:9 en 4K (2 credits per beeld), de bovenaanzichten op 16:9 en 2K (0,75 credit per beeld). De originelen (PNG) staan in de generatiegeschiedenis van dat account.
- Invoer per beeld: een eigen band of bovenaanzicht uit het 3D-model (`export/bron/pano/` en `export/bron/boven-*.jpg`) als referentie, plus een tekstopdracht. Er is geen enkele foto van derden als invoer gebruikt. De Pinterest-schermafdrukken, de luchtfoto, de foto van het kerkplein en de video's van de opdrachtgever zijn enkel bekeken als inspiratie en zijn nooit geüpload.
- Kosten van deze ronde: ongeveer 98 credits. Dat zijn 48 rondkijkbeelden (42 standpunten, 1 proefbeeld, 1 vroege herkansing van de wellness, 3 herkansingen na de aanpassing van de steen en 1 herkansing van de keuken) en 3 bovenaanzichten. De eerdere wandeling met vlakke beelden kostte ongeveer 52 credits; die beelden zijn uit de wandeling gehaald.
- Opdracht per rondkijkbeeld (Engels): `tools/tour/pano-prompts.json`, gemaakt door `tools/tour/prompts.py`. Vaste delen: zelfde projectie en horizon als de referentie, zelfde kamervorm, openingen en meubelopstelling; daarna de huisstijl (lichtgrijs hout, donkergrijs vast meubilair, wit Italiaans marmer met groene adering, neutrale stoffen, geen groene meubels, indirect licht, vlakke KNX-toetsen), de eigenheden van de ruimte en het uitzicht (besneeuwd dorp, kerktoren waar die in beeld hoort).
- Opdracht per bovenaanzicht: `tools/tour/top-prompts.json`. Ze begint met: "Photorealistic top-down architectural cutaway render, seen from directly above like a furnished dollhouse floor plan with the roof and ceilings removed, of the {verdieping} of an ultra luxury chalet in the village centre of Megeve, built from this rough 3D preview. Keep exactly the same overhead camera, the same building outline and rotation, the same wall layout, room shapes, door openings, stairs and furniture positions. Do not move, add or remove walls, rooms or furniture." Daarna volgen de ruimtes, de huisstijl en sneeuw rond het huis.
- Nabewerking, alles met eigen scripts: de naad tussen linker- en rechterrand (`tools/tour/build.py`), de merknaam op de wasmachines weggewerkt (`tools/tour/retouch.py`), een wandversiering in de wellness van groen naar donkergrijs gezet en twee zetels in het bovenaanzicht van R+2 van olijfgroen naar taupe.
- Lettertypes van de wandeling: Cormorant Garamond en Inter (SIL Open Font License 1.1), als woff2 in `tour/fonts/`.
- Bekende schoonheidsfoutjes: op de ski's en op het toestel in de technische ruimte staat onleesbaar opschrift dat het beeldmodel zelf tekende. In enkele ruimtes die voor de aanpassing van de steen zijn gemaakt (onder meer de wasruimte), toont de stenen vloer van dichtbij nog fijne stippen. In de mastersuite is op de naad een smalle marmeren strook te zien.
