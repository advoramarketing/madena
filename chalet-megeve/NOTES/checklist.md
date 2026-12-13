# Checklist

Elk punt is pas afgevinkt na een visuele of geautomatiseerde controle in deze bouwomgeving (headless Chromium met SwiftShader). Waar een controle hoort, staat erbij hoe ze gebeurd is.

## Fasen

- [x] Fase 0: project opgezet (Vite, Three.js r187, TypeScript), mappenstructuur, Playwright-scripts in `tools/`.
- [x] Fase 1: design bible in `NOTES/design-bible.md` met genummerde bronnen, aangevuld met `NOTES/referenties.md` (Pinterest-bord van de opdrachtgever, enkel inspiratie).
- [x] Fase 2: techniekonderzoek in `NOTES/techkeuze.md` en `NOTES/techniek.md`, met eigen metingen.
- [x] Fase 3: plananalyse uit de PDF (vectoren, kalibratie, peilen) naar `data/chalet.json`, met overlays in `NOTES/validatie/`.
- [x] Fase 4: ruimtefiches per ruimte in `NOTES/ruimtes/`.
- [x] Fase 5: architectuur uit de JSON: muren, ramen, deuren, trappen, lift, daken, gevels, terras, zwembad en omgeving.
- [x] Fase 6: inrichting en afwerking van alle ruimtes, binnen en buiten.
- [x] Fase 7: licht en sfeer in drie standen (dag, schemering, nacht).
- [x] Fase 8: wandeling en interface.
- [x] Fase 9: kwaliteitscontrole (zie hieronder).
- [x] Fase 10: oplevering (zie hieronder).

## Plan en opdracht

- [x] Het plan-PDF in `plan/` is enkel gelezen, nooit gewijzigd (de wijzigingsdatum is die van het binnenhalen). Het staat in `.gitignore` en gaat niet mee naar de repository; `plan/LEESMIJ.md` legt dat uit.
- [x] Niet gebouwd: Fe-03, Fe-22, Fe-24, Fe-25 en de "fenêtre condamnée" naast Fe-14. Gecontroleerd in `data/chalet.json`: deze codes komen er niet in voor; op die plaatsen staat een volle muur.
- [x] Oriëntatie: plan-boven wijst naar het noordoosten (NE boven), in het model, de minimap en de doorsnede. Vermeld in de interface.
- [x] Alle 37 ruimtes van het plan zijn ingericht, plus terras, balkons, loggia en omgeving.
- [x] Geen auteursrechtelijk beschermde foto's of modellen: alle meubels zijn parametrisch gemodelleerd, alle texturen procedureel gegenereerd (`tools/gen-textures.ts`). Bronnen van inspiratie staan in `NOTES/design-bible.md`, `NOTES/referenties.md` en `NOTES/assets.md`.

## Kwaliteitscontrole

- [x] Elke ruimte vanuit twee standpunten bekeken en goedgekeurd (rondleiding `tools/shots/room-tour.mjs`, standen a en b): alle 37 ruimtes in de dagstand op de eindcode, eerder ook bij schemering. Na de laatste ronde bijgestuurd: keukenladen onder het werkblad, spiegels zonder zwart gat, vaste standpunten voor WC 1, 2, 4 en 5, badkamer 1 en 2, de gang en de berging.
- [x] Buiten vanuit vier hoeken, overdag en 's nachts (`tools/shots/stills-ext.json`): zuidwest, zuidoost, noordoost en noordwest. Bij nacht branden de ramen, de terrasverlichting en de grondspots langs de noordgevels.
- [x] Trappen: elke trap op en af met de echte wandelbesturing (botsing en vloerhoogte), en door alle 40 deuren (`tools/debug/walk_node.ts`).
- [x] Botsing: je loopt niet door muren of meubels (zelfde test, plus wandelen in de interfacetest).
- [x] Interface op desktop (`tools/shots/ui-check.mjs`): intro, start, wandelen, ruimtelijst, verdiepingskeuze, lichtstanden, doorsnede, orbit, bediening, fotomodus, rondleiding, lift naar R+2. Geen fouten in de console.
- [x] Mobiel (iPhone 13-emulatie): intro, start, joystick zichtbaar, menu bruikbaar.
- [x] Prestaties gemeten met `__api.perf()` (scènepass, kwaliteit hoog): 359 tot 459 draw calls en 1,77 tot 1,88 miljoen driehoeken per standpunt (buiten, salon, keuken, master, masterbadkamer, wellness, inkom), 250 geometrieën, ongeveer 250 texturen, 167 MB JS-geheugen. Dat past in het desktopbudget uit `NOTES/techniek.md` (tot 1.000 draw calls) en ligt rond het budget voor middenklasse (400). Op telefoons zakt de interface automatisch naar kwaliteit laag (kleinere sondes, minder lampen, geen AO). Een echte framerate is hier niet te meten: SwiftShader rendert op de CPU.
- [x] Geen lange streepjes (em dash, en dash) in teksten, documenten en code: zoekopdracht over md, ts, html, css, mjs, json, py en txt (zonder `node_modules`) en over de gebouwde `dist/` geeft 0 treffers.
- [x] `npm run build` slaagt en `dist/` is een statische site: met een gewone bestandsserver (`python3 -m http.server` in `dist/`) laadt de site zonder fouten in de console en zonder mislukte verzoeken.

## Oplevering

- [x] `README.md` met starten, bediening, structuur en URL-opties.
- [x] `NOTES/assets.md` en `NOTES/assumpties.md`.
- [x] Stilstaande beelden in `export/stills/` (binnen en buiten): 29 beelden, waarvan 10 buiten (vier hoeken overdag en 's nachts, terras en voordeur bij schemering), 15 binnen bij schemering en 4 binnen overdag, op kwaliteit hoog.
- [x] Videorondleiding `export/rondleiding.mp4`: 68 seconden, 1280 x 720, eerst rond het chalet in de schemering, dan 14 ruimtes met zachte overvloeiers (de vlucht tussen kamers ging in de opnamemodus door muren; die stukken zijn eruit, en de opnamemodus springt voortaan meteen naar de volgende kamer).

## Fotorealistische wandeling (`tour/`)

De vroegere wandeling met 58 vlakke beelden is vervangen door een wandeling met rondkijkbeelden.

- [x] Alle 42 rondkijkbeelden en de 3 bovenaanzichten een voor een bekeken, als volledige band en als gewone blik in meerdere richtingen. Vier rondkijkbeelden opnieuw gemaakt: de wellness (twee standpunten) en het gastentoilet op RDC na de aanpassing van de steen, en de keuken omdat het schuifraam een tuin toonde in plaats van het dakterras.
- [x] Huisstijl nagekeken in elk beeld: lichtgrijs hout, donkergrijs vast meubilair, wit marmer met groene adering, neutrale stoffen, geen groene meubels, indirect licht. Drie plaatselijke bijsturingen gedaan (merknaam op de wasmachines, wandversiering in de wellness, twee zetels in het bovenaanzicht van R+2).
- [x] Geen enkel beeld uit het oude 3D-model in de wandeling: intro, miniaturen en alle standpunten zijn fotorealistische renders. De beelden van de vorige wandeling zijn verwijderd, ook online.
- [x] Volledige controle in de browser (headless Chromium, 1440 x 810): 43 pagina's (40 ruimtes en 3 bovenaanzichten), 45 beelden, 136 looppunten, 22 haltes in de rondleiding, geen onbereikbare ruimtes, geen fouten in de console en geen mislukte verzoeken.
- [x] Bediening getest: slepen en pijltjestoetsen draaien de blik, PageDown en PageUp gaan naar de volgende en vorige ruimte, de plattegrond opent en sluit, de rondleiding loopt van de tuinzijde naar de kopgevel en verder, een klik op een looppunt brengt je naar de juiste ruimte en je komt aan in de looprichting.
- [x] Bovenaanzichten: alle klikpunten liggen in de juiste ruimte (RDC 9, R+1 18, R+2 10), nagekeken op de beelden zelf. Een klik op een punt opent die ruimte. Een fout waardoor de punten onzichtbaar waren (botsende klassenaam met de plattegrond) is gevonden en opgelost.
- [x] Openingsblik van elke ruimte bekeken op overzichtsbladen en voor 36 standpunten met de hand gekozen (`tools/tour/yaw0.json`), waar nodig met een lichte kanteling omlaag of omhoog. De wandeling start aan de tuinzijde, met de hele gevel in beeld.
- [x] Naad tussen linker- en rechterrand van het rondkijkbeeld nagekeken in zes ruimtes: zo goed als onzichtbaar. In de mastersuite blijft een smalle marmeren strook te zien.
- [x] Telefoon (iPhone 13-emulatie), staand en liggend: startscherm, rondkijken, plattegrond, bovenaanzicht, zonder fouten. Niet getest op een echt toestel.
- [x] Zonder WebGL valt de wandeling terug op een schuivende band per ruimte: getest, zonder fouten.
- [x] Geen lange streepjes in de teksten: de bouwstap controleert dit en stopt bij een treffer; ook de notities zijn nagekeken.
- [x] Online gezet als artifact, op dezelfde link als de vorige versie, met een voorbeeldbeeld voor de gedeelde link (`tour/cover.jpg`). De gepubliceerde bestanden (142) zijn vergeleken met de lokale: gelijk.
- [ ] Bewegende beelden per ruimte: bewust niet gemaakt, wacht op een beslissing van de opdrachtgever.
