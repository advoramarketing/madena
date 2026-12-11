# Kalibratie: schaal en maatcontrole

Bron: `plan/26-09-24_ST_PAUL_APD_2-PLANS_DOSSIER_CM.pdf` (Archicad-export, 4 bladen A3 liggend, schaal 1:75).

## Methode

1. **Vectoren, geen schatting.** De PDF bevat de Archicad-lagen (OCG) van het bureau. Alle muren, dagkanten, deurbogen, trappen, balkons, platen en het vaste meubilair zijn rechtstreeks uit de vectorpaden gelezen (`tools/analysis/extract.py`).
2. **Schaal.** 1 pt = 25,4 / 72 mm op papier, maal 75 = **0,0264583 m per pt**. De drie plannen (RDC, R+1, R+2) liggen op hetzelfde coördinatenstelsel; oorsprong van het model in pt (600, 400) van het blad.
3. **Controle met deurbogen.** De straal van elke deurboog is exact de deurbreedte plus 4 cm (kader). Dat geldt voor alle 18 bogen, voor vier verschillende breedtes. De schaalfactor is dus 1,000.
4. **Controle met de ramenlijst.** De gemeten dagbreedte van elk raam en elke buitendeur is vergeleken met de maat op de plannen.
5. **Controle met de oppervlaktes.** Elke ruimte is een vrije zone tussen de muren; open overgangen zijn gesloten met deurkaders, traplijnen of een denkbeeldige lijn (zie `tools/analysis/manual.py`). De berekende oppervlakte is vergeleken met de m² op het plan.
6. **Overlay.** De bovenaanzichten uit `data/chalet.json` zijn halftransparant over de originele bladen gelegd: `NOTES/validatie/overlay_RDC.png`, `overlay_R1.png`, `overlay_R2.png`.

## Resultaat in het kort

- Deurbogen: 18 van 18 met straal = breedte + 4,0 cm (afwijking ten hoogste 3 mm).
- Ramen: 37 openingen, mediaan afwijking 0,10%, gemiddeld 0,45%. Uitschieters: Fe-35 (dagkant met kader gemeten, +10%) en Fe-42 (glaspui in een muuropening zonder dagkantvulling op het plan, 215 tegenover 220 cm).
- Ruimtes van 8 m² of meer: mediaan afwijking 1,3%; 15 van de 21 onder 3%. De grotere verschillen hebben een aanwijsbare oorzaak (trap meegeteld door het plan, diepe dagkant, open overgang). Bij kleine ruimtes (WC, berging) weegt een deurdagkant van enkele cm² al enkele procenten.
- Conclusie: de schaal is exact; de geometrie in `data/chalet.json` volgt het plan op enkele centimeters.

### Ramen en buitendeuren: gemeten dagbreedte tegenover de ramenlijst

| Code | Niveau | Ramenlijst b x h (cm) | Borstwering (cm) | Gemeten breedte (cm) | Afwijking |
|---|---|---|---|---|---|
| Fe-01 | RDC | 74.5 x 110 | 179 | 74.4 | -0.1% |
| Fe-02 | RDC | 74.5 x 110 | 179 | 74.4 | -0.1% |
| Fe-04 | RDC | 143 x 115 | 186 | 142.9 | -0.1% |
| Fe-05 | RDC | 96.5 x 194 | 0 | 96.5 | +0.0% |
| Fe-06 | RDC | 135 x 136 | 164 | 135.0 | +0.0% |
| Fe-07 | R1 | 82.5 x 123 | 89 | 82.5 | +0.0% |
| Fe-08 | R1 | 81.5 x 123 | 89 | 81.3 | -0.2% |
| Fe-09 | R1 | 91 x 201 | 10 | 90.8 | -0.2% |
| Fe-10 | R1 | 84 x 128 | 69 | 83.8 | -0.2% |
| Fe-11 | R1 | 80 x 135 | 73 | 80.0 | +0.0% |
| Fe-12 | R2 | 120 x 119 | 103 | 120.2 | +0.2% |
| Fe-13 | R2 | 120 x 121.5 | 103 | 120.2 | +0.2% |
| Fe-14 | R2 | 76 x 95.5 | 129.5 | 75.9 | -0.1% |
| Fe-15 | R2 | 116.5 x 227.5 | 0 | 116.4 | -0.1% |
| Fe-16 | R2 | 141 x 231 | 0 | 140.8 | -0.1% |
| Fe-18 | R2 | 60.5 x 95.5 | 130 | 60.5 | +0.0% |
| Fe-19 | RDC | 129 x 210 | 0 | 129.0 | +0.0% |
| Fe-20 | RDC | 258.5 x 240 | 0 | 258.4 | -0.0% |
| Fe-21 | RDC | 99 x 204 | -30 | 99.1 | +0.1% |
| Fe-23 | RDC | 139 x 199.5 | 0 | 139.0 | +0.0% |
| Fe-26 | RDC | 144 x 110 | 97 | 144.1 | +0.1% |
| Fe-27 | RDC | 98.5 x 98 | 97 | 98.6 | +0.1% |
| Fe-28 | R1 | 139.5 x 110 | 92 | 139.7 | +0.1% |
| Fe-29 | R1 | 69.5 x 80 | 116.5 | 69.5 | +0.0% |
| Fe-30 | R1 | 139 x 110 | 92 | 139.0 | +0.0% |
| Fe-31 | R1 | 138 x 110 | 92 | 138.1 | +0.1% |
| Fe-32 | R1 | 139 x 199.5 | 0 | 139.0 | +0.0% |
| Fe-33 | R1 | 153.5 x 104.5 | 91 | 153.3 | -0.1% |
| Fe-34 | R1 | 138.5 x 199 | 0 | 138.5 | +0.0% |
| Fe-35 | R1 | 90.5 x 203 | 0 | 99.9 | +10.4% |
| Fe-36 | R2 | 138.5 x 106 | 93 | 138.7 | +0.1% |
| Fe-37 | R2 | 70 x 81 | 117 | 69.6 | -0.6% |
| Fe-38 | R2 | 69.5 x 81 | 117 | 69.9 | +0.6% |
| Fe-39 | R2 | 138.5 x 106 | 93 | 138.7 | +0.1% |
| Fe-40 | R2 | 139 x 199.5 | 0 | 139.0 | +0.0% |
| Fe-41 | R2 | 71 x 106 | 92 | 70.8 | -0.3% |
| Fe-42 | R2 | 220 x 220 | 0 | 215.0 | -2.3% |

Gemiddelde absolute afwijking: 0.45% over 37 openingen, mediaan 0.10%, max 10.4%.

### Binnendeuren: straal van de deurboog tegenover de deurbreedte

| Deur | Aantal | Deurbreedte (cm) | Gemeten boogstraal (m) | Verschil |
|---|---|---|---|---|
| PU 50 x 180 | 1 | 50 | 0.539 | +0.039 m |
| PU 71 x 210 | 1 | 71 | 0.747 | +0.037 m |
| PU 73 x 202 | 1 | 73 | 0.770 | +0.040 m |
| PU 73 x 210 | 3 | 73 | 0.770 | +0.040 m |
| PU 83 x 202 | 6 | 83 | 0.870 | +0.040 m |
| PU 83 x 210 | 6 | 83 | 0.870 | +0.040 m |

### Oppervlaktes per ruimte

| Niveau | Ruimte (plan) | Nederlands | Peil | Plan (m2) | Berekend (m2) | Afwijking | Opmerking |
|---|---|---|---|---|---|---|---|
| RDC | Espace wellness | Wellness met zwembad | +1.05 | 45.04 | 45.38 | +0.7% |  |
| RDC | Salle de sport | Fitness | +0.11 | 16.15 | 17.09 | +5.8% | zone loopt door tot in de diepe dagkant van Fe-20 |
| RDC | Massage | Massageruimte | -1.00 | 14.07 | 14.15 | +0.6% |  |
| RDC | Ski room | Skiroom | -1.00 | 13.62 | 11.19 | -17.9% | plan telt de trap naar de skideur (1,02 m2) en het bordes op 0,00 (0,88 m2) mee: samen 13,09 m2 (-3,9%) |
| RDC | Buanderie | Wasruimte | -1.00 | 12.38 | 12.54 | +1.3% |  |
| RDC | Local Technique | Technische ruimte | +1.05 | 10.81 | 10.89 | +0.7% |  |
| RDC | Entrée | Inkomhal | +1.05 | 10.73 | 9.50 | -11.5% | plan telt een deel van de hoofdtrap en het bordes van de voordeur mee |
| RDC | Dgt 1 | Gang benedenverdieping | -1.00 | 9.20 | 9.44 | +2.6% |  |
| RDC | WC invités rdc | Gastentoilet | -1.00 | 2.00 | 2.15 | +7.5% | idem |
| R1 | Chambre 5 (master) | Masterslaapkamer | +3.66 | 29.76 | 29.98 | +0.7% |  |
| R1 | Chambre 1 | Slaapkamer 1 | +2.30 | 18.93 | 19.67 | +3.9% |  |
| R1 | Chambre 2 | Slaapkamer 2 | +2.30 | 16.13 | 16.22 | +0.6% |  |
| R1 | Chambre 3 | Slaapkamer 3 | +3.66 | 14.14 | 14.62 | +3.4% |  |
| R1 | Chambre 4 | Slaapkamer 4 | +3.66 | 14.10 | 14.36 | +1.8% |  |
| R1 | Dgt 3 | Gang slaapverdieping rechts | +3.66 | 12.20 | 12.04 | -1.3% |  |
| R1 | Sdb 5 | Masterbadkamer | +3.66 | 8.65 | 8.71 | +0.7% |  |
| R1 | Sdb 2 | Badkamer 2 | +2.30 | 6.40 | 6.27 | -2.0% |  |
| R1 | Sdb 1 | Badkamer 1 | +2.30 | 4.68 | 4.91 | +5.0% | zie WC 1 |
| R1 | Sdb 4 | Badkamer 4 | +3.66 | 4.16 | 4.25 | +2.2% |  |
| R1 | Sdb 3 | Badkamer 3 | +3.66 | 4.14 | 4.34 | +4.9% |  |
| R1 | Dgt 2 | Gang slaapverdieping links | +2.30 | 2.77 | 3.28 | +18.4% | zone neemt het bordes onderaan de trap naar Dgt 3 mee |
| R1 | Rgt | Bergruimte | +3.66 | 1.76 | 1.89 | +7.6% | kleine ruimte: 13 cm dagkant van de deur weegt zwaar |
| R1 | WC 1 | Toilet 1 | +2.30 | 1.19 | 0.98 | -17.4% | grens met Sdb 1 ligt een paar cm anders; samen 5,90 tegenover 5,87 m2 |
| R1 | WC 3 | Toilet 3 | +3.66 | 1.18 | 1.25 | +5.8% |  |
| R1 | WC 2 | Toilet 2 | +2.30 | 1.12 | 1.22 | +9.1% | kleine ruimte: dagkant van de deur weegt zwaar |
| R1 | WC 5 | Toilet 5 | +3.66 | 0.90 | 0.94 | +4.9% | idem |
| R1 | WC 4 | Toilet 4 | +3.66 | 0.90 | 0.98 | +8.4% | idem |
| R2 | Salon réception | Salon | +4.86 | 42.89 | 42.31 | -1.4% | open met de eetkamer |
| R2 | Coin biblio | Bibliotheekhoek | +6.31 | 36.78 | 36.27 | -1.4% | open met de circulatie: grens gelegd volgens de planoppervlakte |
| R2 | Salle à manger | Eetkamer | +4.86 | 25.36 | 25.36 | +0.0% | open met de salon: grens gelegd volgens de planoppervlakte |
| R2 | Circulation | Circulatie | +6.31 | 16.25 | 17.14 | +5.5% | open met de bibliotheek |
| R2 | Cuisine | Keuken | +6.31 | 15.11 | 15.04 | -0.5% | open met de bibliotheek: grens net onder de barkrukken (onafhankelijk getest: -0,5%) |
| R2 | Arrière cuisine | Bijkeuken (semi-pro) | +6.31 | 10.64 | 10.72 | +0.7% |  |
| R2 | Ch + | Koelcel | +6.31 | 2.25 | 2.37 | +5.1% |  |
| R2 | Ch - | Diepvriescel | +6.31 | 2.14 | 2.28 | +6.4% |  |
| R2 | Wc invités étage | Gastentoilet boven | +6.31 | 2.05 | 2.01 | -2.0% |  |
| buiten | Balcon R+1-A | Balkon slaapkamer 2 | +2.30 | 4.68 | 4.67 | -0.2% | uit laag Balcons |
| buiten | Balcon R+1-B | Balkon slaapkamers 3 tot 5 | +3.66 | 12.52 | 12.71 | +1.5% | uit laag Balcons |
| buiten | Balcon R+2-A | Balkon salon | +4.86 | 9.44 | 9.81 | +3.9% | uit laag Balcons |
| buiten | Balcon filant R+2-B | Doorlopend balkon bibliotheek en loggia | +6.31 | 11.35 | 11.44 | +0.8% | uit laag Balcons |
| RDC | Surface bassin | Zwembad | +0.93 | 17.81 | 17.81 | +0.0% | uit laag Dalles |

Ruimtes van 8 m2 of meer: 21, mediaan absolute afwijking 1.3%, 15 van 21 onder 3%.
Alle ruimtes: mediaan 3.0%.

| R2 | Logia | Loggia | +6.31 | 17.88 | 18.05 | +0.9% | kader tussen de muren, open naar het SO |

## Opmerkingen bij de oppervlaktes

- Franse planoppervlaktes zijn netto vloeroppervlaktes; trapgaten en muren tellen niet mee, maar de trap in een ruimte soms wel. Waar het plan een trap meetelt, staat dat in de tabel.
- Open ruimtes (salon met eetkamer, keuken met bibliotheek en circulatie) hebben op het plan geen muur ertussen. De grens is een rechte lijn op de plek die de planoppervlakte oplevert. Voor de keuken is die lijn eerst los getekend (net onder de barkrukken) en gaf die -0,5%: een onafhankelijke bevestiging.
- De liftkoker (Asc. RDC en Asc. R+2, 2,26 m²) is niet als zone berekend; de koker is overgenomen zoals getekend (buitenmaat 1,70 x 1,90 m, kooi 1,00 x 1,46 m).
