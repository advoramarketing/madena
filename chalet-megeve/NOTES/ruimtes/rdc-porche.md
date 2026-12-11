# Porche: Overdekte inkom (portiek)

## 1. Kenmerken

| Kenmerk | Waarde |
|---|---|
| Plannaam (FR) | Porche, met de trap "sas" naar de voordeur |
| Nederlandse naam | Overdekte inkom (portiek) |
| Verdieping | RDC |
| Peil | ±0,00 m aan de gevel (maaiveld bergzijde), +1,05 m op de bordes voor de voordeur |
| Plafond | onderkant van de vloer van Dgt 3 op circa +3,36 m: 3,36 m boven de onderste trede, 2,31 m boven de bordes |
| Oppervlakte | geen oppervlakte op het plan; trap circa 1,2 m² (0,91 x 1,35 m) en bordes circa 1,1 m² (x 1,22 tot 2,58; z -4,82 tot -4,00); de zonepolygoon in chalet.json is onbruikbaar (0,53 m²) |
| Deel | naad tussen beide volumes, ingesneden onder de gang Dgt 3 |
| Zone-id | `RDC-porche` en trap `RDC-esc-sas` |

## 2. Ligging

- **Buren**: west de koker van de hoofdtrap (muur); oost de fitness (muur); zuid de voordeur Fe-19 met de inkomhal erachter; noord het maaiveld aan de bergzijde met de oprit.
- **Boven**: de gang Dgt 3 met het raam Fe-28 (R+1). **Onder**: niets.
- De portiek is een insnijding in het volume: zeven treden van 15 cm (aantrede 22,5 cm, breedte 91 cm) stijgen van de gevellijn (z = -6,17) naar de bordes (z = -4,82), daarna nog een diepe doorgang tot Fe-19 op z = -3,54.

| Code | Type | B x H (cm) | Borstwering | Gevel of verbinding | Midden | Zicht |
|---|---|---|---|---|---|---|
| Fe-19 | voordeur met zijlicht | 129 x 210 | 0 cm | gevel NE (ook Inkomhal) | x = 1,83; z = -3,54 | bergzijde (noordoost): helling, sparren en oprit, ochtendlicht |

## 3. Concept

De eerste indruk van het huis is een smalle, hoge stenen kloof onder een houten plafond, met de warme gloed van de voordeur aan het eind. Alles is robuust en sneeuwvast: gevlamde graniet met verwarmde treden, een leuning in brons die koud aanvoelt maar mooi verouderd, larikshout boven het hoofd. Twee lantaarns markeren de bordes; geen versiering, wel een stenen bak met een dwergden aan de voet. Of de portiek aan de gevel een buitendeur of poort krijgt, staat niet in de data; deze fiche gaat uit van een open, overdekte portiek.

## 4. Afwerking

| Onderdeel | Materiaal (palet) | Detail |
|---|---|---|
| Vloer en treden | `graniet` gevlamd, massieve blokken 15 cm hoog | Treden en bordes verwarmd (sneeuwvrij), neus met antislipgroef |
| Wanden | `bourgogne` breuksteen in de lijn van de gevelsokkel | Zelfde steen als de sokkel buiten |
| Plafond | `lariks-buiten` planken 15 cm met schaduwnaad | |
| Plinten | Geen | |
| Schrijnwerk | Voordeur Fe-19 buitenzijde `vieux-bois` verticaal, zijlicht mat `glas`, beslag `brons` | Grote trekgreep 60 cm in `brons` |

## 5. Vaste elementen uit het plan

- Trap van 7 treden (`RDC-esc-sas`), x ≈ 1,30 tot 2,25, van z = -6,17 naar z = -4,82.
- Bordes op +1,05 voor de voordeur Fe-19 (129 x 210, met zijlicht).

## 6. Objectenlijst

| # | Object | Materiaal / kleur | Afmeting cm (b x d x h) | Plaatsing |
|---|---|---|---|---|
| 1 | Zeven massieve treden | `graniet` gevlamd | 91 x 22,5 x 15 per trede | x ≈ 1,30 tot 2,25 |
| 2 | Leuning op de westmuur | `brons` rond Ø 4,5 op bronzen dragers | lengte 150, H 90 boven de neuzen | Westmuur van de trap |
| 3 | Verzonken mat in de bordes | `wol-grafiet` (variant rubber) met kokos | 120 x 80 x 2 | Bordes voor Fe-19 |
| 4 | Twee wandlantaarns | `messing` met mat `glas` | 15 x 15 x 40 | Beide zijden van de bordes, H 190 |
| 5 | Huisnummer en naamplaatje | `brons` | 20 x 1 x 12 | Oostmuur naast de voordeur, H 150 |
| 6 | Videofoon en bel | `brons` | 10 x 3 x 18 | Westmuur naast de voordeur, H 140 |
| 7 | Inbouwbrievenbus | `brons` | 30 x 30 x 8 | Oostmuur onderaan de trap, H 100 |
| 8 | Laarzenschraper met borstels | `staal-zwart` | 40 x 30 x 25 | Naast de onderste trede, buiten de looplijn |
| 9 | Stenen bak met een dwergden | `graniet`, den `#2E4630` | 60 x 60 x 50, plant tot 120 | Aan de voet van de trap, x ≈ 2,6; z ≈ -6,4 (net buiten de gevel) |
| 10 | Bezem van berkentakken | Steel `eik-vloer`, takken `#6A5848` | 30 x 10 x 120 | Tegen de oostmuur onderaan de trap |
| 11 | Treeverlichting | `brons` afdekplaat | 20 x 2 x 6 | Om de twee treden in de westmuur, H 30 |

## 7. Verlichting

- **Ambient**: geen plafondlicht; de lantaarns zijn de hoofdbron, 2400 K.
- **Taak**: LED-treeverlichting in de westmuur, 2700 K, schijnt laag op de treden.
- **Accent**: een verborgen uplight in de bak met de den, 2700 K.
- **Decoratief**: de twee lantaarns en de warme gloed van het zijlicht van Fe-19 (binnenkant 2700 K).
- **Nachtmodus**: lantaarns op 30 % met bewegingssensor naar 100 %, treeverlichting op 20 %.

## 8. Camera

De zonepolygoon is onbruikbaar; de standpunten zijn uit de trapgeometrie afgeleid.

1. **Onderaan de trap**: positie x = 1,78; z = -6,00 op peil ±0,00 (y = 1,60). Kijkpunt x = 1,85; z = -3,60. Toont de trap omhoog naar de voordeur onder het larikshouten plafond.
2. **Op de bordes**: positie x = 1,90; z = -4,60 op peil +1,05 (y = 2,65). Kijkpunt x = 1,80; z = -6,50. Kijkt terug naar buiten over de treden naar de oprit en de sparren.

## 9. Bronnen

Design bible: [18] trappen en toegangen onder het dakoverstek, [29] stenen sokkel niet bepleisteren, [28] larikshout zonder vernis, [55] lantaarns in messing, [64] onthaal en vloerverwarming.
