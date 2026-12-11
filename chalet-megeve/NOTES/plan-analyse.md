# Plananalyse

Dossier: "ST PAUL, APD 2, plans de principe", 26-09-24, bureau LVB. Vier bladen A3 liggend, schaal 1:75: titelblad, RDC, R+1 en R+2. Er zijn geen gevels, doorsnedes, dakplan, kelder of zolder. Wat niet op de plannen staat, is niet gebouwd (geen kelder, wijnkelder, cinema of zolder). Gevels, dak en terrein zijn een interpretatie (zie `NOTES/assumpties.md`).

## Werkwijze en hulpmiddelen

- `tools/analysis/extract.py`: leest alle vectorpaden per Archicad-laag, scheidt dragende muren (gearceerd), voorzetwanden met isolatie, lichte scheidingswanden en gevelbekleding, dagkanten, deurbladen, deurbogen, labels (ramen, deuren, ruimtes, peilen) en de lijnen van trappen, balkons, platen en meubilair. Uitvoer: `data/extract.json`.
- `tools/analysis/rooms.py`: vult openingen aan (schuifdeuren zonder boog via hun label), sluit elke opening af met haar kader, berekent de vrije zones en verdeelt samenhangende zones met een watershed op de afstand tot de muren. Uitvoer: `data/rooms.json` en `NOTES/validatie/zones_*.png`.
- `tools/analysis/manual.py`: alle handmatige gegevens en correcties op één plaats (ramenlijst, trappen, lift, scheidingslijnen van open ruimtes).
- `tools/analysis/build_json.py`: bouwt `data/chalet.json`.
- `tools/analysis/overlay.py`: legt het resultaat over de originele bladen (`NOTES/validatie/overlay_*.png`).

## Oriëntatie

Op de bladen staat de noordoostgevel boven (NE), de zuidwestgevel onder (SO), de noordwestkant links (NO) en de zuidoostkant rechts (SE). In het model is x naar rechts op het plan (SE) en z naar beneden op het plan (SO). In `data/chalet.json` staat `plan_up_azimuth_deg: 45`: de bovenkant van het plan wijst naar het noordoosten. De balkons, de grote glaspartijen en het zwembad liggen aan de zuidwestkant, naar het dal en de middagzon.

## Twee volumes

- **Volume NO (links)**: licht gedraaid (2 tot 5 graden) en niet helemaal rechthoekig. Ongeveer 9,7 x 9,8 m. Drie niveaus: -1,00, +2,30, +4,86.
- **Volume SE (rechts)**: bijna rechthoekig, ongeveer 13,2 x 10,3 m. Niveaus +1,05 (fitness +0,11), +3,66 en +6,31.
- Samen ongeveer 23,5 x 10,4 m. Op de naad tussen beide volumes liggen de verbindingstrappen (Dgt 1 naar inkom, Dgt 2 naar Dgt 3, salon naar circulatie), de lift (in het volume NO) en de hoofdtrap (in het volume SE).
- Het dak bestaat uit twee aparte zadeldaken (laag "Toitures" op R+2) met de nok evenwijdig aan de lange gevels op z = -0,63. Het dak van het volume SE ligt 1,45 m hoger en steekt boven het lagere dak uit. Dakoversteken volgens de stippellijnen: ongeveer 0,7 m aan de NE-gevel, 1,1 tot 1,3 m aan de SO-gevel (boven de balkons) en 0,4 tot 0,9 m aan de kopgevels. Op het dak staan vier dakvensters van 78 x 109 cm (drie op het hoge dak, één op het lage dak).

## Circulatie

- **Voordeur** aan de NE-kant: een portiek in de gevel met 7 treden van ±0,00 naar +1,05, daarna de voordeur Fe-19 (129 cm: deurblad 89 cm en zijlicht 40 cm) in een diepe doorgang, dan de inkom.
- **Inkom +1,05**: naar de wellness (deur PU 83), naar de fitness (deur PU 83 en 6 treden naar +0,11), naar Dgt 1 (12 treden naar -1,00) en naar de hoofdtrap.
- **Hoofdtrap**: twee kwartdraaien in een koker naast de inkom, van +1,05 naar +3,66 (Dgt 3) en van +3,66 naar +6,31 (circulatie R+2). Op R+2 staat "vide trémie sur niveau r+1": de koker is daar open.
- **Dgt 1 (-1,00)**: wasruimte, gastentoilet, massage, skiroom, lift. De skiroom heeft een eigen buitendeur Fe-05 op ±0,00 via 5 treden.
- **R+1**: Dgt 2 (+2,30) bedient slaapkamer 1 (suite met dressing, badkamer en WC), slaapkamer 2, badkamer 2 en WC 2; 8 treden naar Dgt 3 (+3,66). Dgt 3 bedient de slaapkamers 3, 4 en 5 (master), de berging en de overdekte buitentrap.
- **R+2**: salon en eetkamer (+4,86) zijn één open ruimte; 9 treden naar de circulatie (+6,31) met de keuken, de bijkeuken met koel- en vriescel, het gastentoilet, de bibliotheekhoek en de loggia (glaspui Fe-42 van 220 x 220 cm).
- **Lift**: koker van 1,70 x 1,90 m, kooi 1,00 x 1,46 m, stops -1,00, +2,30 en +4,86.

## Lezing van de afkortingen en symbolen

| Op het plan | Betekenis in het model |
|---|---|
| PU 83 x 210 | draaideur, deurblad 83 x 210 cm (boog getekend) |
| PP 70 x 210 | porte poche: schuifdeur in de muur, geen boog |
| PP 160 x 210 | dubbele schuifdeur tussen keuken en bijkeuken |
| PU 50 x 180 | kastdeur van de berging |
| Fe-xx, Dim, All. | raam: breedte x hoogte, allège (borstwering) in cm |
| Ch + / Ch - | chambre froide positive (koelcel) en négative (vriescel) |
| Dgt, Rgt, Sdb | dégagement (gang), rangement (berging), salle de bain |
| ML / SL | machine à laver, sèche-linge (kolom in de wasruimte) |
| vide trémie | open trapgat |

## Ramen en deuren

Alle 37 te bouwen openingen zijn teruggevonden en aan de ramenlijst gekoppeld (11 op het RDC, 13 op R+1, 13 op R+2), met breedte, hoogte en borstwering van het plan. Niet gebouwd (blijft volle muur): Fe-03 (supprimée, condamnée), Fe-22, Fe-24, Fe-25 (supprimées) en de "fenêtre condamnée" naast Fe-14 op R+2. Er bestaat geen Fe-17 in het dossier. De opening "2 x 38: UP 20" uit de opdracht komt niet voor in de PDF.

Bijzondere openingen:

- Fe-14 (R+2) zit vóór de bovenkant van de liftkoker, met een smalle spouw tot de gevel.
- Fe-20 (fitness, 258,5 x 240) zit in een diepe gevelnis: grote schuifpui naar het NE-terrein.
- Fe-35 (R+1) is een vaste beglazing van vloer tot 203 cm tussen slaapkamer 2 en de overdekte buitentrap.
- Fe-42 is de glaspui tussen circulatie en loggia; het plan tekent er geen dagkant, de opening is handmatig toegevoegd.
- De deur bovenaan de buitentrap (91 cm, geen code) is een buitendeur van Dgt 3.

## Overdekte buitentrap

Tussen beide volumes loopt een lange rechte trap (13 treden van 38 cm) van het terras op +1,05 naar het bordes van Dgt 3 (+3,66). De wanden aan weerszijden hebben isolatie aan de kant van de slaapkamers, niet aan de kant van de trap: de trap is dus onverwarmd en buiten. Erboven ligt op R+2 een smalle vide; de trap is overdekt met een plat dak op ongeveer +6,0. Dit is een interpretatie (zie assumpties).

## Vast meubilair van LVB

De lagen Mobilier, Sanitaire, Cuisine, Cheminée, Equipement technique en Elements menuiser zijn bewaard in `data/chalet.json` (veld `fixtures`) en dienen als basis voor de inrichting: bedden 180, 160 en 200 x 200 cm, tafel voor tien met banquette, grote hoekbank in de salon met twee salontafels, twee clubzetels en vier poefs, cheminée tegen de SE-wand van de salon, eiland met vier barkrukken, bibliotheekkasten, sauna en infraroodcabine, hammam, douche, schoenendroger, skirek, massagetafel, coiffeuse, wasmachinekolom.

## Validatie

- Overlay van muren, openingen, zones, trappen, balkons, zwembad en daken op de originele bladen: `NOTES/validatie/overlay_RDC.png`, `overlay_R1.png`, `overlay_R2.png`.
- Zones per niveau: `NOTES/validatie/zones_RDC.png`, `zones_R1.png`, `zones_R2.png`.
- Maat- en oppervlaktecontrole: `NOTES/kalibratie.md`.
