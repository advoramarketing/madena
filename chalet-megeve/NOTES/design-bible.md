# Design bible: luxe chalet in Megève

Toetssteen voor elke ontwerpkeuze in het procedureel gebouwde Three.js-model.
Versie 1.0, december 2026.

## 0. Gebruik van dit document

- Alle maten in cm, tenzij anders vermeld. Buitenmaten soms in m.
- `[n]` verwijst naar bron n in hoofdstuk 10.
- `[VK]` betekent vakkennis of afgeleide richtwaarde (ergonomie, gangbare productmaten, normen, renderpraktijk). Zulke waarden zijn een veilige default, maar staan niet letterlijk in een van de bronnen.
- Kleuren zijn sRGB-hex. In Three.js: `ColorManagement.enabled = true`, `renderer.outputColorSpace = SRGBColorSpace`, kleuren aanmaken met `new Color('#C8B08A')` zodat ze correct naar lineair worden omgezet. Gebruik `ACESFilmicToneMapping` of `AgXToneMapping` met exposure rond 0,9 tot 1,1.
- PBR-waarden gaan uit van `MeshStandardMaterial` of `MeshPhysicalMaterial` (voor `sheen`, `clearcoat`, `transmission`).
- Onderzoeksnota, eerlijk: de webzoekfunctie werkte (ongeveer 60 zoekopdrachten, met samenvattingen en fragmenten van de pagina's). Het rechtstreeks ophalen van pagina's en PDF's was in deze sessie geblokkeerd door de netwerkinstellingen. Daardoor zijn de volledige PLU-teksten van Megève niet gelezen. Getallen over dakhelling en overstek komen uit buurgemeenten, erfgoedfiches en commerciële bronnen en zijn als zodanig gemarkeerd. Gezocht maar zonder bruikbaar resultaat: Kate Walker / Bear Interiors, Studio Ashby, Côté Maison, AD France (artikels achter betaalmuur), Pinterest. Er is geen enkel beeld gedownload of gekopieerd.

---

## 1. Moodboard in woorden

### 1.1 Sfeer

Je komt binnen uit de sneeuw in een stenen inkom die naar was, wol en houtvuur ruikt. De vloer is warm onder je sokken, een lange bank in oud eiken wacht met verwarmde laarzen eronder. Daarna gaat de ruimte open: een leefruimte tot onder de nok, waar zware, handbehakte balken van eeuwenoud sparrenhout over een kalkwit gepleisterd vlak lopen. Op het zuiden valt een volledig beglaasde puntgevel uit op witte hellingen en zwarte sparren; op het noorden zijn de ramen klein en diep, als in een oude boerderij. In het midden staat een monolithische stenen haard (of een kap in gepatineerd zwart staal), het vuur is laag en oranje, het enige echt verzadigde licht in de kamer.

Het hout is niet nieuw en niet geel. Het is honingbruin tot chocoladebruin, met nagelgaten, zaagsporen en zilvergrijze randen. De stenen zijn mat, warm beige (Pierre de Bourgogne) of koel grijs (graniet, kwartsiet, lauze). Textiel is altijd natuurlijk: grof linnen, gekookte wol, kasjmier, schapenvacht, cognacleer dat op de armleuningen al wat lichter is geworden. Metaal is spaarzaam en altijd warm: gesatineerd messing, gepatineerd brons, gebruineerd zwart staal. Niets glimt behalve water, glas en een enkel gepoetst messing detail.

Dit is Megève, niet Courchevel: de luxe zit in materiaal, ambacht en rust, niet in logo's of glitter. De lijn loopt van de Rothschilds op de Mont d'Arbois en architect Henry Jacques Le Même (de uitvinder van het "chalet de skieur") [8, 15, 17] naar de Sibuets, die oude boerderijen stuk voor stuk nummerden en in Megève heropbouwden [1], tot hedendaagse projecten die het hout als decor houden maar er strakke lijnen en zachte texturen tegenover zetten [11, 56, 58]. De interieurs moeten twee seizoenen dragen: in de winter een cocon, in de zomer licht en luchtig dankzij linnen en lichte wol [11, 63].

### 1.2 Kernwoorden

1. **Vieux bois**: oud, hergebruikt hout als ruggengraat van elk interieur.
2. **Warm mineraal**: steen en kalkpleister als rustige tegenspeler van het hout.
3. **Stille luxe**: kwaliteit die je voelt (gewicht, textuur, maatvoering), niet die je ziet.
4. **Tactiele gelaagdheid**: wol op linnen op leer op hout op steen.
5. **Haardgloed**: elke hoofdruimte heeft een warm brandpunt, licht onder 2700 K.
6. **Ambacht en patina**: handbehakt, geborsteld, gepatineerd, nooit fabrieksglad.
7. **Sneeuw en licht**: grote glaspartijen op het zuiden, het landschap is het belangrijkste schilderij [64].
8. **Erfgoed Megève**: Le Même-geometrie, Savoyaardse boerderij, familiaal hameau.

### 1.3 Verhoudingsregels (per zichtbaar oppervlak in een woonruimte)

| Component | Aandeel | Opmerking |
|---|---|---|
| Hout (wand, plafond, vloer, meubels) | 45 tot 55 % | Minstens drie tinten hout per ruimte, nooit één egale tint [56] |
| Steen en kalkpleister | 25 tot 35 % | Pleister geeft rust tussen het hout [9, 12] |
| Textiel | 10 tot 15 % | Natuurvezels, mat |
| Metaal | 3 tot 5 % | Messing, brons, zwart staal |
| Accentkleur | hoogstens 3 % | Bordeaux, bosgroen, oker of inktblauw, één accent per ruimte |

[VK, afgeleid uit 1, 9, 11, 56, 61]

### 1.4 Positionering ten opzichte van andere stations

- **Megève** (ons referentiekader): dorps, familiaal, Sibuet-hameau, Rothschild-understatement, Le Même-modernisme [1, 8, 15].
- **Courchevel 1850**: paleisglans, gepolijst messing, brons, Murano-glas, kasjmier en bont [35]. Lenen we enkel voor de badkamers en een paar metalen accenten.
- **Gstaad**: tot 90 % van het decoratieve hout is eeuwenoud [38], Zwitserse strengheid, eik en zachte pasteltinten in de spa [40].
- **Zermatt, Kitzbühel, Lech**: regionale houtsoorten en Alpengraniet [44], oud Tiroler hout met natuursteen en veel glas [50, 51], hout en steen met de sfeer van een privéwoning [49].

---

## 2. Kleurpalet

Elke kleur heeft een code (bv. `H-L1`) die in de code als constante gebruikt kan worden. PBR-waarden zijn richtwaarden [VK]; ze zijn gekozen om fotoreëel en niet plastic te ogen.

### 2.1 Hout licht

| Code | Naam | Hex | Gebruik | Roughness | Metalness | Extra |
|---|---|---|---|---|---|---|
| H-L1 | Geoliede eik naturel | `#C8B08A` | Hoofdvloer leefruimte, slaapkamers | 0,55 tot 0,65 | 0 | clearcoat 0 tot 0,08 (olie, geen lak) |
| H-L2 | Gezeepte eik, linnen-wit | `#D6C7AE` | Kastfronten slaapkamer, bibliotheek licht | 0,60 tot 0,70 | 0 | geen clearcoat |
| H-L3 | Geborstelde spar, nieuw | `#D9C29A` | Plafondlatten spa, binnenkant kasten | 0,70 | 0 | lichte normal (geborstelde nerf) |
| H-L4 | Thermo-espen | `#C49A6C` | Saunabanken en -rugleuningen [68] | 0,75 tot 0,85 | 0 | geen specular-hotspots |
| H-L5 | Bleke berkenschors | `#E3DDD0` | Spa-accentwand (Fermes de Marie [3]) | 0,85 | 0 | zwarte horizontale lenticellen in albedo |

### 2.2 Hout middel

| Code | Naam | Hex | Gebruik | Roughness | Metalness | Extra |
|---|---|---|---|---|---|---|
| H-M1 | Gerookte eik middel | `#8A6A4A` | Keukenfronten, eettafel, trapleuning | 0,50 tot 0,60 | 0 | clearcoat 0,05 |
| H-M2 | Lariks geolied | `#A9774B` | Terrasvloer nieuw, buitenmeubels | 0,65 | 0 | |
| H-M3 | Geborsteld notenhout | `#6E4E37` | Nachtkastjes, bureau, Cœur de Megève-stijl [13] | 0,50 | 0 | clearcoat 0,1 |
| H-M4 | Honingkleurig oud sparrenhout | `#9C7448` | Wandbekleding binnen, plafond tussen balken | 0,80 tot 0,88 | 0 | sterke normal, AO in naden |
| H-M5 | Oud eiken vloerhout | `#7D5E40` | Vieux bois vloer bibliotheek en eetkamer | 0,65 tot 0,75 | 0 | nagelgaten, zaagsporen |

### 2.3 Hout donker en vieux bois

| Code | Naam | Hex | Gebruik | Roughness | Metalness | Extra |
|---|---|---|---|---|---|---|
| H-D1 | Vieux bois zonverbrand bruin | `#5A4130` | Accentwanden, hoofdeinde, deuren | 0,82 tot 0,90 | 0 | randen lichter (edge wear) |
| H-D2 | Vieux bois chocolade | `#4A3426` | Balken, schappen, haardlijst | 0,80 | 0 | dissel-relief 2 tot 5 mm |
| H-D3 | Hoofdbalk oud eik/spar | `#3F2E22` | Poutre maîtresse, gordingen | 0,78 | 0 | kopse kant donkerder `#2E2119` |
| H-D4 | Vieux bois zilvergrijs | `#8C857A` | Gevelplanken buiten, verweerd | 0,90 tot 0,95 | 0 | vezelrelief diep, mos niet nodig |
| H-D5 | Verweerd lariks grijsbruin | `#6F675D` | Gevel, balkons, luiken | 0,90 | 0 | [11] |
| H-D6 | Donker gebeitst gevelhout | `#3A2F28` | Gevel (alternatief, Pays du Mont-Blanc-type) [29] | 0,85 | 0 | |

### 2.4 Steen

| Code | Naam | Hex | Gebruik | Roughness | Metalness | Extra |
|---|---|---|---|---|---|---|
| S-1 | Pierre de Bourgogne vieilli (Comblanchien-type) | `#D8CDB8` | Inkom, skiroom, keukenvloer [34] | 0,60 tot 0,75 | 0 | fossiel-spikkels, afgeronde randen |
| S-2 | Pierre de Bourgogne, warmere ader | `#C2B49A` | Variatie-tegels (15 tot 20 % van de tegels) | 0,65 | 0 | |
| S-3 | Travertin classico, gezoet en gevuld | `#D9C9AE` | Master-badkamer, spa-vloer | 0,45 tot 0,60 | 0 | gevulde poriën als lichtere vlekjes |
| S-4 | Travertin noce | `#A88B6C` | Wastafelblad, bad, accenten | 0,40 tot 0,55 | 0 | geaderd in één richting |
| S-5 | Graniet lokaal grijs, gevlamd of leathered | `#8E8B86` | Keukenwerkblad, terras, sokkel [3, 44] | 0,70 tot 0,85 | 0 | |
| S-6 | Graniet donker | `#5C5A57` | Spa-banken, haardplaat | 0,55 | 0 | |
| S-7 | Lauze (schist) | `#5E5F5C` | Dak, haardkap gestapeld, muurtjes [23] | 0,85 tot 0,95 | 0 | nat: 0,3 |
| S-8 | Leisteen antraciet | `#3E4144` | Dakpannen, plinten spa | 0,75 | 0 | |
| S-9 | Groengrijs kwartsiet (Vals-type) | `#6D6E69` | Binnenzwembad, jacuzzi-omranding [54] | 0,55 (gezoet), 0,25 (nat) | 0 | onder water blauwgroene zweem |
| S-10 | Breuksteen sokkel, menging | `#7F786C` | Stenen sokkel buiten | 0,90 | 0 | 4 tot 6 tinten tussen `#6B655B` en `#9A9282` |
| S-11 | Warm marmer (Crema/Breccia-type) | `#E3D6C2` | Master-badkamer slabs, haardomlijsting | 0,15 tot 0,25 gezoet, 0,08 gepolijst | 0 | clearcoat 0,3 bij gepolijst |

### 2.5 Kalkverf en pleister

| Code | Naam | Hex | Gebruik | Roughness | Metalness | Extra |
|---|---|---|---|---|---|---|
| P-1 | Kalk gebroken wit | `#EDE6DA` | Hoofdkleur pleisterwanden en -plafonds | 0,92 tot 0,97 | 0 | wolkige albedo-variatie ±3 % |
| P-2 | Kalk warm off-white | `#E4DACB` | Slaapkamers, gangen [12] | 0,93 | 0 | |
| P-3 | Kalk zand | `#D3C6B1` | Bibliotheek, inkom | 0,94 | 0 | |
| P-4 | Tadelakt greige | `#BDB09C` | Hammam, douchewanden | 0,35 tot 0,45 | 0 | clearcoat 0,2, roughness 0,5 |
| P-5 | Kalk "skispoor" lichtgrijs | `#CFCAC1` | Accentwand gang (Experimental Chalet [48]) | 0,95 | 0 | |

### 2.6 Wol en textiel

| Code | Naam | Hex | Gebruik | Roughness | Extra (MeshPhysicalMaterial) |
|---|---|---|---|---|---|
| T-1 | Crème wol | `#EFE7D8` | Sofa's, plaids, vloerkleden | 0,95 | sheen 0,8, sheenRoughness 0,7, sheenColor `#FFFFFF` |
| T-2 | Havermout | `#D8CCB6` | Bouclé, gordijnen | 0,95 | sheen 0,7, sheenRoughness 0,75 |
| T-3 | Ecru linnen | `#E2D8C3` | Gordijnen, beddengoed, hoofdeinden [11, 57] | 0,88 | sheen 0,35, sheenRoughness 0,6 |
| T-4 | Bouclé ivoor | `#E9E2D3` | Fauteuils, poefs [56] | 1,0 | sheen 0,6 + sterke normal (lusjes) |
| T-5 | Kameel | `#C2A782` | Plaids, kussens, wandkleden | 0,95 | sheen 0,6 |
| T-6 | Taupe | `#8C7B6B` | Vloerkleden, sofa-alternatief | 0,95 | sheen 0,6 |
| T-7 | Grafiet | `#3C3B3A` | Plaids, kussens, bibliotheek | 0,95 | sheen 0,7, sheenColor `#7A7672` |
| T-8 | Schapenvacht | `#F1EBDD` | Op stoel of bank, maximaal één per zone | 1,0 | shell-fur of displacement + sheen 1,0 |

### 2.7 Leder

| Code | Naam | Hex | Gebruik | Roughness | Extra |
|---|---|---|---|---|---|
| L-1 | Cognac | `#9A5B2E` | Club-fauteuils, eetstoelen, kastgrepen | 0,45 tot 0,60 | clearcoat 0,15, clearcoatRoughness 0,4; armleuning 10 % lichter |
| L-2 | Tabak | `#6B4528` | Bibliotheek, barkrukken | 0,50 | clearcoat 0,1 |
| L-3 | Donkerbruin | `#3F2A1E` | Kastdeuren bekleed (Dobree [60]), riemen | 0,50 | clearcoat 0,1 |
| L-4 | Suède kameel | `#B08B62` | Kussens, hoofdeinde kinderkamer | 0,92 | sheen 0,4 |

### 2.8 Metaal

| Code | Naam | Hex | Gebruik | Roughness | Metalness |
|---|---|---|---|---|---|
| M-1 | Gepatineerd brons | `#6E5236` | Kranen, grepen, haardrand, kap [35] | 0,45 tot 0,60 | 1,0 |
| M-2 | Messing gesatineerd, onbehandeld | `#B08D57` | Wandlampen, kroonluchters, randen | 0,30 tot 0,40 | 1,0 |
| M-3 | Messing gepolijst (spaarzaam) | `#C9A86A` | Kleine details, kraanhendels | 0,12 tot 0,18 | 1,0 |
| M-4 | Zwart gepatineerd staal | `#2B2A28` | Haardkap, trapbomen, raamprofielen | 0,55 tot 0,70 | 0,85 |
| M-5 | Gebruineerd staal | `#4A4541` | Meubelonderstellen, balustrade binnen | 0,45 | 0,9 |
| M-6 | Oud koper | `#8A5A3C` | Regenpijpen, bad (optie) [VK] | 0,40 | 1,0 |
| M-7 | Staalplaat dak antraciet (joint debout) | `#4B4E52` | Dakbedekking, zinken goten [25] | 0,50 | 0,6 |
| M-8 | Corten | `#7A4A2C` | Haard (alternatief) [59] | 0,85 | 0,3 |

Let op: bij metalen gebruik je de hex als `color` met `metalness 1`; de reflectie van de omgeving bepaalt het uitzicht. Zorg dus altijd voor een warme `envMap` (zie 5.6), anders oogt messing als plastic.

### 2.9 Accenten (samen hoogstens 3 % van het zichtbare oppervlak)

| Code | Naam | Hex | Gebruik |
|---|---|---|---|
| A-1 | Bordeaux | `#5E1F24` | Één fluwelen kussen, boekruggen, wijnkelder (spaarzaam) [53] |
| A-2 | Ossenbloed | `#6B2326` | Leren boekband, een kleed in de bibliotheek |
| A-3 | Bosgroen | `#2F4A3A` | Fluwelen gordijnen bibliotheek, Zwitsers groen object [57, 59] |
| A-4 | Salie | `#7C8466` | Spa-textiel (Grand Bellevue [40]) |
| A-5 | Oker | `#B9893A` | Kussen, keramiek, kunstwerk [53] |
| A-6 | Inktblauw | `#1F2B3D` | Bibliotheek, kinderkamer, nachtblauw fluweel |
| A-7 | Stoffig terracotta | `#A86B4F` | Spa-handdoeken, keramiek [40] |

### 2.10 Omgeving en licht (geen materialen, wel kleurreferenties)

| Code | Naam | Hex | Gebruik |
|---|---|---|---|
| E-1 | Sneeuw in zon | `#F4F6F8` | Albedo sneeuw (roughness 0,6 tot 0,75) |
| E-2 | Sneeuw in schaduw | `#C9D3DE` | Ter controle van de render: schaduw op sneeuw moet blauwig zijn |
| E-3 | Fijnspar naalden | `#1E3326` | Sparren |
| E-4 | Lariks winter (kale twijgen) | `#6A5848` | Lorken zonder naalden |
| E-5 | Winterhemel helder | `#9FC1E3` | Hemel |
| E-6 | Schemer (heure bleue) | `#3D4F73` | Avondrender |
| E-7 | Vuurgloed | `#FF9A3C` | Emissive van gloeiende houtblokken |

Aantal benoemde kleuren in dit hoofdstuk: 66 (minimum 30 gehaald).

### 2.11 PBR-overzicht per materiaalfamilie

| Materiaal | Roughness | Metalness | Normal-sterkte | Bijzonder |
|---|---|---|---|---|
| Geoliede eik vloer | 0,55 tot 0,65 | 0 | 0,3 | Variatie per plank ±8 % in helderheid en ±0,05 roughness |
| Vieux bois wand | 0,80 tot 0,90 | 0 | 0,8 tot 1,0 | AO in naden, randen lichter, zaagsporen dwars op nerf |
| Gevelhout verweerd | 0,90 tot 0,95 | 0 | 1,0 | Onderkant planken donkerder (spatwater), bovenkant zilveriger |
| Pierre de Bourgogne vieilli | 0,60 tot 0,75 | 0 | 0,4 | Randen afgerond r 3 mm, kleurverschil per tegel ±5 % |
| Travertin gezoet | 0,45 tot 0,60 | 0 | 0,2 | Gevulde poriën als 1 tot 4 mm vlekjes |
| Marmer gepolijst | 0,05 tot 0,12 | 0 | 0,05 | clearcoat 0,3 tot 0,5 |
| Graniet gevlamd | 0,80 tot 0,90 | 0 | 0,5 | |
| Lauze | 0,85 tot 0,95 | 0 | 1,0 | Gelaagde breukranden |
| Kalkpleister | 0,92 tot 0,97 | 0 | 0,15 | Laagfrequente wolkjes, geen tegelpatroon zichtbaar |
| Tadelakt | 0,35 tot 0,45 | 0 | 0,1 | clearcoat 0,2 |
| Wol / bouclé | 0,95 tot 1,0 | 0 | 0,5 tot 1,0 | sheen 0,6 tot 1,0, sheenRoughness 0,6 tot 0,8 |
| Linnen | 0,85 tot 0,90 | 0 | 0,4 (weefsel) | sheen 0,3 tot 0,5 |
| Fluweel | 0,80 | 0 | 0,1 | sheen 1,0, sheenRoughness 0,3 tot 0,5 |
| Kasjmier | 0,90 | 0 | 0,2 | sheen 0,7, sheenRoughness 0,5 |
| Leder glad | 0,45 tot 0,60 | 0 | 0,3 (nerf) | clearcoat 0,1 tot 0,2 |
| Suède | 0,90 | 0 | 0,2 | sheen 0,4 |
| Brons gepatineerd | 0,45 tot 0,60 | 1,0 | 0,1 | Donkerder in holtes |
| Messing gesatineerd | 0,30 tot 0,40 | 1,0 | 0,05 | Fijne borstelrichting via anisotropy 0,3 (indien gebruikt) |
| Zwart staal | 0,55 tot 0,70 | 0,85 | 0,2 | Lichte walshuid-vlekken in albedo |
| Helder glas | 0,0 tot 0,05 | 0 | 0 | transmission 1, ior 1,5, thickness 0,8 cm |
| Opaalglas (lampbollen) | 0,30 | 0 | 0 | transmission 0,6, emissive bij aan |
| Water zwembad | 0,02 tot 0,08 | 0 | golf-normal | transmission 1, ior 1,33, attenuationColor `#5E7F7A` |
| Glasmozaïek | 0,10 tot 0,20 | 0 | 0,3 | Voeg roughness 0,9 |
| Sneeuw | 0,60 tot 0,75 | 0 | 0,3 | Geen glitter; eventueel zeer fijne, schaarse fonkeling |

---

## 3. Materialenlijst per ruimtetype

Standaard plafondhoogtes [VK]: leefruimte dubbele hoogte 5,5 tot 7,5 m tot de nok; overige ruimtes 2,50 tot 2,70 m; zwembadhal 3,0 tot 3,5 m; zolderkamers schuin met kniewand 1,0 tot 1,4 m.

### 3.1 Inkom en skiroom

| Onderdeel | Materiaal |
|---|---|
| Vloer | Pierre de Bourgogne vieilli (S-1) in opus romain of 60 x vrije lengte, vloerverwarming [34, 66]. Verzonken inloopmat 200 x 120 bij de buitendeur. In de skiroom eventueel donkere graniet (S-5) of rubber in de natte zone [66]. Vloerputje of lineaire goot langs de skirekken [VK]. |
| Wanden | Inkom: kalkpleister P-3 met één wand vieux bois H-M4. Skiroom: lockers in oud eiken of spar met messing gaas in de deuren voor ventilatie [66]. |
| Plafond | Kalkpleister tussen donkere balken (inkom), houten latten H-L3 in de skiroom. |
| Accenten | Bronzen haken, verwarmde laarzenstangen, leren lusjes aan de lockerdeuren, een grote spiegel in zwart stalen lijst, een houten skirek als sculptuur. |

### 3.2 Grote leefruimte met open haard

| Onderdeel | Materiaal |
|---|---|
| Vloer | Brede geoliede eiken planken H-L1 (20 tot 30 cm, zie 6.4) of oud eiken H-M5; grote wollen vloerkleden T-1 of T-6. |
| Wanden | Combinatie vieux bois H-M4/H-D1 (horizontale planken) en kalkpleister P-1. Puntgevel op het zuiden volledig beglaasd met houten of donker bronzen stijlen [26, 64]. |
| Plafond | Zichtbare dakspanten en gordingen in oud hout H-D3, daartussen planken H-M4 of kalkpleister [11, 51]. |
| Haard | Monolithische steen (Pierre de Bourgogne, graniet, gestapelde lauze) of kap in gepatineerd zwart staal M-4 tot aan het plafond [59, 60]. Haardplaat in massieve steen. |
| Accenten | Messing kroonluchter (zie 5.4), schapenvacht, stapels boeken, één groot kunstwerk, houtopslag in nis. |

### 3.3 Keuken en eetkamer

| Onderdeel | Materiaal |
|---|---|
| Vloer | Eik als leefruimte, of Pierre de Bourgogne in de kookzone. |
| Wanden | Kalkpleister; achterwand kookzone in dezelfde natuursteen als het werkblad of crème zellige. |
| Plafond | Balken plus pleister; boven het eiland eventueel verlaagd houten plafond met verborgen afzuiging. |
| Kasten | Gerookte of geoliede eik H-M1 (vlakke fronten of smal kader 5 tot 6 cm) [74]; eventueel deels oud hout. |
| Werkblad | Natuursteen: gezoet of leathered graniet S-5, warme kwartsiet of een massief steenblok (tot 18 cm dik met ruwe breukrand) [75]. |
| Accenten | Afzuigkap in gehamerd messing of gepatineerd brons [VK], bronzen kranen, open eiken schappen, keramiek, een grote houten eettafel. |

### 3.4 Semi-professionele achterkeuken

| Onderdeel | Materiaal |
|---|---|
| Vloer | Antislip natuursteen (gezoet graniet) of grote keramische tegels in steenkleur. |
| Wanden | Witte of crème tegels tot 200 cm, daarboven pleister. |
| Werkbladen | RVS 70 diep, deels eik voor bakwerk. |
| Plafond | Glad pleister, geen balken (hygiëne). |
| Accenten | Open eiken rekken, koperen pannen aan een stang, emaille. |

### 3.5 Master suite en slaapkamers

| Onderdeel | Materiaal |
|---|---|
| Vloer | Geoliede eik of oud eiken planken, groot wollen vloerkleed onder het bed. |
| Wanden | Achter het bed vieux bois H-D1 of een bekleed paneel in linnen/wol; overige wanden kalk P-2 [11, 56]. |
| Plafond | Schuin dakvlak met balken, planken H-M4 tussen de balken. |
| Accenten | Hoofdeinde in linnen of wol (H 120 tot 140), kasjmier plaid, leren kastdeuren of ingelegde leren panelen [60], bronzen wandlampen, linnen-wollen gordijnen tot de vloer [11]. |

### 3.6 Badkamers (master en gasten)

| Onderdeel | Materiaal |
|---|---|
| Vloer | Travertin S-3 gezoet (60 x 60 of 40 x 80) of warm marmer S-11; vloerverwarming. |
| Wanden | Slabs travertin of marmer achter bad en wastafel, overige wanden tadelakt P-4 of kalk. |
| Plafond | Pleister, of oud hout boven het bad (met goede ventilatie). |
| Meubel | Wastafelmeubel in oud hout of noten met stenen blad [VK]. |
| Accenten | Vrijstaand stenen bad, bronzen of messing kranen, Murano-mozaïek in douche (Courchevel-niveau) [35], linnen handdoeken. |

### 3.7 Kinder- en gastenkamers

| Onderdeel | Materiaal |
|---|---|
| Vloer | Eik, wollen kleed met eenvoudig geometrisch motief. |
| Wanden | Meer hout dan in de master (ingebouwde stapelbedden in oud hout), pleister boven 120 cm. |
| Plafond | Houten latten, zoals de skiërskamers van Le Même [17]. |
| Accenten | Gordijntjes per bed in linnen, leeslampje per bed, accentkleur oker of inktblauw. |

### 3.8 Spa: binnenzwembad

| Onderdeel | Materiaal |
|---|---|
| Kuip | Groengrijze kwartsiet S-9 of donker glasmozaïek; de grijze Vals-steen geeft onder water een smaragdgroene gloed [54]. |
| Vloer omloop | Gezoete kwartsiet of travertin, antislip (roughness 0,6). |
| Wanden | Natuursteen en oud hout, één wand berkenschors of oud hout als in Fermes de Marie [3]. |
| Plafond | Houten latten (spar of lariks) met akoestische vulling, indirect licht in koven [VK]. |
| Accenten | Ligbedden in teak of oud eik met crème kussens, grote glaspartij naar de sneeuw. |

### 3.9 Spa: sauna, hammam, relax, massage

| Ruimte | Vloer | Wanden | Plafond | Accenten |
|---|---|---|---|---|
| Sauna | Donkere tegel of steen | Thermo-espen of oud sparrenhout | Thermo-espen latten | Glazen voorwand van vloer tot plafond, LED onder de bankrand [68], eventueel zoutwand (Four Seasons) [79] |
| Hammam | Mozaïek of natuursteen met verwarming | Mozaïek 2 x 2 cm of tadelakt | Gewelfd of hellend, mozaïek, sterrenhemel met glasvezel [70] | Stenen bank met rugleuning, wasbekken |
| Relaxruimte | Eik of steen met vloerverwarming | Oud hout, wol, pleister | Lage balken | Ligbedden, bio-haard, plaids |
| Massageruimte | Eik | Pleister met één houten wand | Pleister | Verwarmde tafel, linnen, dimbaar 2200 K licht |

### 3.10 Gym

| Onderdeel | Materiaal |
|---|---|
| Vloer | Rubber 15 tot 20 mm in grafiet (zone vrije gewichten) en geoliede eik (stretch en yoga). |
| Wanden | Spiegelwand, eiken lambrisering, kalk. |
| Plafond | Pleister met lineair indirect licht. |
| Accenten | Panoramisch raam naar de bergen, leren handgrepen, eiken rekken. |

### 3.11 Bibliotheek en lounge

| Onderdeel | Materiaal |
|---|---|
| Vloer | Visgraat of Hongaarse punt in oud eiken H-M5. |
| Wanden | Ingebouwde boekenkasten in gerookte eik of donker vieux bois, pleister P-3. |
| Plafond | Donkere balken, eventueel kassetten. |
| Accenten | Cognac- en tabaksleer, fluweel in bosgroen of inktblauw [59], messing ladderstang, kleine haard. |

### 3.12 Wasruimte

| Onderdeel | Materiaal |
|---|---|
| Vloer | Keramiek in steenkleur, antislip. |
| Wanden | Crème zellige tot 150 cm, daarboven pleister. |
| Werkblad | Eik of composietsteen. |
| Accenten | Diepe keramische spoelbak, messing kranen, droogrekken in eik, linnenkasten. |

### 3.13 Terrassen, balkons, buitenjacuzzi

| Onderdeel | Materiaal |
|---|---|
| Vloer | Lariks planken 14 tot 15 cm of gevlamd graniet / Pierre de Bourgogne buitenkwaliteit. |
| Balustrade | Oud lariks of spar, uitgesneden plankbalusters (zie 7.4). |
| Jacuzzi | Ingebouwd in terras met stenen rand, of houten ommanteling in gevelhout. |
| Accenten | Vuurschaal in zwart staal of corten, schapenvachten op buitenbanken, houten lantaarns. |

---

## 4. Meubellijst per ruimtetype

Notatie: B x D x H in cm. Zithoogte (ZH) gemeten tot bovenkant gecomprimeerd zitkussen. Alle waarden [VK] tenzij een bron vermeld is.

### 4.1 Inkom en skiroom

| Meubel | Stijl en materiaal | Maat | Aantal |
|---|---|---|---|
| Verwarmde zitbank | Massief oud eik, stenen of leren zitting | 200 x 45 x H45 (ZH 45), elk 60 cm een persoon | 1 tot 2 |
| Laarzendroger onder de bank | Verwarmde messing of zwarte buisjes, 2 pinnen per paar, pinnen 25 tot 30 cm lang [67, VK] | per paar 25 cm breedte | 1 paar per gast (10 tot 14) |
| Handschoenendroger | Wandstang met 2 tot 6 verwarmde pinnen | 60 x 15 x 30 | 2 |
| Skirek | Oud eik of zwart staal, vakjes van 12 tot 15 cm per paar ski | H 190 tot 200, diepte 30 | 1 rek voor 12 tot 16 paar |
| Locker per gast | Oud hout, messing gaas, verwarmd, met bank en haken [66, 67] | 55 x 55 x H 210 | 10 tot 14 |
| Helm- en brillenplank | Eik | diepte 30, H 180 | doorlopend |
| Consoletafel inkom | Oud hout of steen op smeedijzer | 160 x 40 x H80 | 1 |
| Spiegel | Zwart stalen lijst | 80 x 200 | 1 |
| Garderobe met kapstok | Eiken lat met bronzen haken | haken om de 20 cm, H 170 | 1 |

### 4.2 Grote leefruimte

| Meubel | Stijl en materiaal | Maat | Aantal |
|---|---|---|---|
| Hoofd-sofa | Strak, laag, diep, wol of bouclé T-1 [56, 62] | 300 x 105 x H75, ZH 42, zitdiepte 60 tot 65, armleuning H 60 | 1 tot 2 |
| Hoeksofa (alternatief) | Idem | 360 x 300 x H75, ZH 42 | 1 |
| Fauteuil lounge | Cognacleer of schapenvacht op houten frame | 85 x 90 x H75, ZH 40 | 2 tot 4 |
| Lounge chair met poef | Leer en gebogen hout, jaren 50/60-geest (Le Même, Perriand [37]) | 85 x 85 x H85 + poef 60 x 45 x H40 | 1 |
| Salontafel | Massief oud hout of stenen blok [62] | 160 x 90 x H35 tot 40, of Ø 120 x H35 | 1 |
| Bijzettafel | Brons, steen of boomstronk [41] | Ø 45 tot 50 x H50 tot 55 | 2 tot 4 |
| Poef / hocker | Leer of wol | 60 x 60 x H42 | 2 |
| Daybed bij raam | Linnen of wol | 200 x 90 x H40 | 1 |
| Consoletafel achter sofa | Oud hout | 200 x 40 x H75 | 1 |
| Vloerkleed | Wol handgeknoopt, crème of taupe | 400 x 300 (sofa-poten 20 cm erop) | 1 per zitgroep |
| Haardbank | Steenplaat, uitstekend | dikte 8 tot 12, diepte 45 tot 60, H 40 tot 45 of vloervlak | 1 |
| Houtopslag | Nis in steen of zwart staal | 60 x 40 x H 120 tot 200 | 1 |
| Piano (optie) | Zwart mat of noten | vleugel 150 x 200 | 0 tot 1 |

### 4.3 Eetkamer

| Meubel | Stijl en materiaal | Maat | Aantal |
|---|---|---|---|
| Eettafel 10 personen | Massief oud eik of noten, blad 6 tot 8 dik, schraag- of kolomonderstel | 300 x 110 x H75 | 1 |
| Eettafel 12 personen | Idem | 340 tot 360 x 110 tot 120 x H75 | optie |
| Eettafel 14 personen | Idem | 400 x 120 x H75 | optie |
| Eetstoel | Gestoffeerd in wol of leer, houten frame | 52 x 56 x H82, ZH 46 tot 47; met armleuning H 65 | 10 tot 14 |
| Bank aan tafel (optie) | Oud hout met kussen | 240 x 45 x H45 | 0 tot 2 |
| Buffetkast / dressoir | Oud hout, bronzen grepen | 220 x 50 x H85 | 1 |
| Wijnkast | Gerookte eik en glas | 60 x 60 x H180 | 1 |

Regels: 60 tot 70 cm tafelbreedte per persoon; 80 cm aan de kopse kant; 90 cm vrije ruimte achter de stoelen; ruimte tussen zitting en onderkant blad minstens 25 cm [VK].

### 4.4 Keuken

| Meubel / element | Stijl en materiaal | Maat |
|---|---|---|
| Kookeiland | Gerookte eik of steenmonoliet [75] | 300 tot 400 x 110 tot 120 x H91; overstek zitzijde 30 tot 35 |
| Werkblad | Natuursteen | 3 cm met verstek tot zichtbare 6 tot 8 cm, of massief tot 18 cm [75] |
| Onderkasten | Eik, plint 10 tot 15 cm terugliggend | 60 diep, H 91 incl. blad |
| Bovenkasten | Liefst geen; open eiken schappen dikte 5 tot 6, diepte 25 tot 30 | onderkant 55 tot 60 boven blad |
| Kookfornuis | Range-cooker in mat zwart of crème met messing | 150 x 65 x H91 |
| Afzuigkap | Messing of brons, trapeziumvormig | 160 tot 180 B x 60 D, onderkant 65 tot 75 boven kookvlak |
| Koelkolommen | Ingebouwd achter eikenfronten | 2 x 75 x 60 x H212 |
| Spoelbak | Natuursteen of brons, onder het blad | 80 x 45 |
| Kruk aan eiland (91 cm) | Leer en hout, met rugleuning | ZH 63 tot 66, zitting 45 x 45 |
| Barkruk aan bar (105 tot 110 cm) | Idem | ZH 75 tot 78 |

### 4.5 Semi-professionele achterkeuken

| Element | Maat |
|---|---|
| RVS werktafel | 180 x 70 x H90 |
| Doorschuifvaatwasser met kap | 60 x 60 x H150 (kap open 200) |
| Extra ovenkolom | 60 x 60 x H212 |
| Inloopkoelcel of 2 koelkasten | 200 x 150 x H220 of 2 x 70 x 80 x H200 |
| Spoeltafel met 2 bakken | 160 x 70 x H90 |
| Open stelling eik of RVS | 120 x 40 x H200 |

### 4.6 Master suite

| Meubel | Stijl en materiaal | Maat | Aantal |
|---|---|---|---|
| Bed | Matras 200 x 200, frame bekleed in linnen of wol | frame 220 x 215, bovenkant matras H 55 tot 60 | 1 |
| Hoofdeinde | Linnen, wol of oud hout paneel | 240 tot 300 breed x H120 tot 140 | 1 |
| Nachtkastje | Noten of oud hout, 1 lade | 55 x 45 x H55 (5 cm onder matras) | 2 |
| Bankje voeteneinde | Leer of wol | 160 x 45 x H45 | 1 |
| Leesfauteuil met poef | Wol of cognacleer | 80 x 85 x H80 + 55 x 45 x H40 | 1 |
| Kleine haard (optie) | Gas of bio, stenen omlijsting | opening 90 x 50 | 0 tot 1 |
| Dressing | Eik, deels leer bekleed [60] | diepte 60 tot 65, H 240 tot 260; lang hangen 160, kort 100 | 1 |
| Schrijftafel | Noten met leren inleg | 140 x 60 x H75 | 1 |
| Vloerkleed | Wol | 300 x 400 (60 tot 90 voorbij de bedzijden) | 1 |

### 4.7 Badkamer master

| Element | Maat |
|---|---|
| Vrijstaand bad (steen of koper) | 180 x 80 x H55 tot 60 |
| Dubbel wastafelmeubel | 180 tot 200 x 55 x H85 tot 90 |
| Inloopdouche | 180 x 120 (minimum 150 x 100), regendouche Ø 30 tot 40 op H 215 |
| Douchebank in steen | 120 x 40 x H45 |
| Spiegels | 70 tot 80 x 100 tot 120 per wastafel, messing lijst of stalen lijst |
| Handdoekradiator | 50 x 120 |
| Kaptafel met kruk (optie) | 100 x 45 x H75, kruk ZH 46 |

### 4.8 Gastenkamers en kinderkamer

| Meubel | Maat |
|---|---|
| Gastenbed (koppelbaar) | 2 x 90 x 200 of 180 x 200, hoofdeinde H 110 tot 120 |
| Nachtkastje | 45 x 40 x H55 |
| Ingebouwd stapelbed (per bed) | matras 90 x 200; onderbed bovenkant matras H 35 tot 45; vrije hoogte tussen bedden 90 tot 100; valrand 30 boven matras; ladder 45 breed, sporten om 25 tot 30 |
| Leeslampje per bed | messing kapje Ø 10, 30 tot 40 boven matras |
| Bureau kind | 100 x 50 x H65 tot 70, stoel ZH 40 tot 42 |
| Speelkist / bank | 120 x 45 x H45 |
| Kast | 100 x 60 x H200 |

### 4.9 Spa

| Element | Maat |
|---|---|
| Binnenzwembad | 10 x 4 tot 12 x 5 m, diepte 1,30 tot 1,40; Four Seasons Megève: binnen 10 x 6,2 m, buiten 15 x 5,9 m [5] |
| Ligbed (spa) | 200 x 75, ZH 38 tot 40, verstelbare rug |
| Bijzettafel ligbed | Ø 40 x H40 |
| Sauna binnenmaat | 220 x 200 (4 tot 6 personen) tot 300 x 250 |
| Sauna plafondhoogte | 210 tot 230 [68] |
| Saunabanken | Bovenbank 100 tot 110 hoog met 100 tot 120 vrij tot het plafond [68, 69]; onderbank / trede 45; diepte bovenbank 60 tot 70 (liggen), onderbank 45 tot 50 |
| Drie niveaus (optie) | 45 / 90 / 130, elk 60 diep: dan plafond 240 tot 250 nodig |
| Rugleuning sauna | H 30 tot 40, licht schuin, LED erachter [68] |
| Glazen voorwand | 8 tot 10 mm gehard glas, deur 70 x 190 naar buiten draaiend |
| Hammam binnenmaat | 200 x 200 tot 250 x 300, hoogte 220 tot 240 |
| Hammambank | H 45, diepte 50 tot 60, licht hellend voor afvoer, ergonomische rug [70] |
| Massagetafel | 190 tot 200 x 70 tot 76 x H60 tot 90 verstelbaar, met hoofdsteun +20 [71] |
| Massageruimte | minimaal 300 x 400 (90 vrij rond de tafel) |
| Kast voor oliën en handdoeken | 120 x 45 x H90 |
| Relax-ligbed of waterbed | 200 x 80 x H40 |
| Buitenjacuzzi | 220 x 220 x H90 voor 5 tot 6 personen, ingebouwd of met houten ommanteling |

### 4.10 Gym

| Element | Maat |
|---|---|
| Loopband | 200 x 90 x H150, 200 vrij erachter |
| Krachtstation of rack | 200 x 150 x H230 |
| Dumbbellrek | 140 x 60 x H90 |
| Pilates-reformer | 240 x 65 x H40 |
| Yogazone | 200 x 300 |
| Spiegelwand | 300 tot 500 breed, H 200 tot 240, onderkant 20 tot 30 boven vloer |

### 4.11 Bibliotheek en lounge

| Meubel | Maat |
|---|---|
| Boekenkast ingebouwd | diepte 35 tot 40, plankafstand 32 tot 38, voorkant plank 4 tot 5 dik, tot plafond |
| Ladder op messing stang | 45 breed, stang op H 230 tot 250 |
| Club-fauteuil leer | 85 x 90 x H78, ZH 42 |
| Chesterfield-alternatief: strakke leren sofa | 240 x 95 x H72, ZH 43 |
| Leestafel | 200 x 90 x H75 |
| Speeltafel | 90 x 90 x H75 met 4 stoelen ZH 46 |
| Bar / backbar | Bar H 105 tot 110, diepte 60; backbar 60 x H90 + schappen |

### 4.12 Wasruimte

| Element | Maat |
|---|---|
| Wasmachine en droger gestapeld | 60 x 60 x H170, 2 sets |
| Werkblad | diepte 65, H 90 |
| Diepe spoelbak | 60 x 50 x 30 diep |
| Droogkast / droogrek | 60 x 60 x H190 |
| Strijkplek | 140 x 45 |
| Linnenkast | 120 x 60 x H240 |

### 4.13 Terrassen en balkons

| Meubel | Maat |
|---|---|
| Buitenloungebank | 220 x 90 x H70, ZH 40 |
| Buitentafel 8 personen | 240 x 100 x H75 |
| Ligbed buiten | 200 x 75 |
| Vuurschaal | Ø 100 x H40 |
| Balkondiepte | 120 tot 180 |
| Hoofdterras diepte | 300 tot 400 |

---

## 5. Lichtplan-principes

### 5.1 Algemene regels

1. **Vier lagen** per woonruimte: (a) indirect algemeen licht in koven en tegen balken, (b) taaklicht, (c) accentlicht op kunst, steen en hout, (d) decoratief en vuur (haard, kaarsen, lampenkappen). Layering is de standaard in hedendaagse chalets: lampen, downlights, uplights, featurelights, schilderijverlichting, nisverlichting [61, 72].
2. **Kleurtemperatuur binnen** 2200 tot 2700 K [72, 73]. Haardlicht rond 1800 K. Nooit 4000 K of hoger in woon- of slaapruimtes.
3. **Dim-to-warm** voor de avond: 2700 K bij vol vermogen, 1800 tot 2000 K bij 10 % [VK].
4. **Kleurweergave** CRI 90 of hoger (R9 boven 50), anders wordt hout grauw [VK].
5. **Onzichtbare bronnen**: LED-strips verborgen onder bankranden, achter rugleuningen en in plafondkoven, nooit zichtbare puntjes [68, 72].
6. **Bergwoningen worden vaak onderbelicht**: balken uplighten met wallwashers en LED-tape [72].
7. **Geen gemengde kleurtemperaturen** in één ruimte, met als enige uitzondering functionele ruimtes (skiroom, wasruimte, gym, achterkeuken) waar 3000 K mag.

### 5.2 Kleurtemperatuur naar renderkleur

Fysisch (blackbody, Tanner Helland-benadering) en een praktische renderkleur voor een scène met witbalans rond 3200 K [VK]. Gebruik de praktische kolom voor `light.color`, anders wordt alles oranje.

| Kelvin | Fysische hex | Praktische lichtkleur | Toepassing |
|---|---|---|---|
| 1800 K | `#FF7E00` | `#FFA34F` | Haardvuur, kaarsen |
| 2000 K | `#FF890E` | `#FFB066` | Dim-to-warm minimum, sauna |
| 2200 K | `#FF9227` | `#FFC07F` | Spa, massage, buitenverlichting, relax |
| 2400 K | `#FF9B3D` | `#FFC98F` | Slaapkamers avond, koven |
| 2700 K | `#FFA757` | `#FFD2A1` | Standaard woonruimtes |
| 3000 K | `#FFB16E` | `#FFDDB8` | Skiroom, wasruimte, gym, achterkeuken |

### 5.3 Lichtbronnen per ruimte

| Ruimte | Lagen en bronnen | Kelvin | Sfeer |
|---|---|---|---|
| Inkom | 2 wandlantaarns aan de buitendeur, 1 hanglamp of plafonnière in brons, koof langs balken, spot op console | 2700 | Warm onthaal |
| Skiroom | Lineair indirect licht boven de lockers, LED in de lockers, spiegelverlichting | 3000 | Helder, praktisch, niet klinisch |
| Leefruimte | Grote kroonluchter (dubbele hoogte), uplights op spanten, koof langs wanden, 3 tot 5 tafel- en vloerlampen, schilderijverlichting, haard | 2700, haard 1800 | Gezellig, gelaagd, haard als focus |
| Eetkamer | Lineaire hanglamp boven tafel, wandlampen, kaarsen | 2700 tot 2400 | Intiem, tafel als lichteiland |
| Keuken | Spots of lijnlicht onder schappen (taak), hanglampen boven eiland, licht in afzuigkap [72] | 2700 (taak 3000 mag) | Functioneel en warm |
| Achterkeuken | Lineaire armaturen, goed gespreid | 3000 | Werkplaats |
| Master suite | Koof achter hoofdeinde, wandleeslampen, tafellamp, vloerlamp bij leesstoel | 2400 tot 2700 | Cocon |
| Badkamer | Spiegelverlichting zijdelings, indirect onder wastafelmeubel, spot boven bad, nachtlicht in plint | 2700 (spiegel 3000 dimbaar) | Spa-achtig |
| Kinderkamer | Leeslampje per bed, plafonnière in papier/linnen, nachtlampje | 2700 | Speels, zacht |
| Zwembad | Koven in houten plafond, onderwaterlicht 2700 tot 3000 K (niet blauw), wandlantaarns | 2400 tot 2700 | Rustig, water licht vanuit zichzelf |
| Sauna | LED onder bankrand en achter rugleuning [68] | 2000 tot 2200 | Donker, amberkleurig |
| Hammam | Glasvezel-sterrenhemel, lage wandnissen | 2200 tot 2700 | Grot |
| Relax en massage | Zeer laag, indirect, bio-haard, kaarsen | 2200 | Diep rustig |
| Gym | Lineair indirect, daglicht dominant | 3000 | Fris |
| Bibliotheek | Schilderij- en boekenkastverlichting (LED in plankvoorkant), leeslampen, kleine kroonluchter | 2400 tot 2700 | Clubachtig, donker |
| Wasruimte | Lineair plafond | 3000 | Praktisch |
| Buiten | Wandlantaarns, grondspots op sparren (spaarzaam), onderlicht balkons, trapverlichting | 2200 | Gloed in de sneeuw, geen schijnwerpers |

### 5.4 Armaturen die procedureel te modelleren zijn

| Armatuur | Vorm en maten | Materiaal | Plaatsing |
|---|---|---|---|
| Sculpturale kroonluchter (dubbele hoogte) | Centrale stang, 3 ringen of takken, 12 tot 24 opaalglazen bollen Ø 12 tot 20; totaal Ø 120 tot 180, H 100 tot 150 | Gesatineerd messing M-2 of brons M-1 | Onderkant 250 tot 300 boven vloer |
| Ringkroonluchter | Ring Ø 100 tot 150, profiel 4 x 6, LED naar beneden en boven | Gepatineerd brons of zwart staal | Boven zitgroep of eettafel, onderkant 230 |
| Lineaire hanglamp eettafel | Buis Ø 3 tot 4, lengte 2/3 van de tafel (200 bij 300 tafel), 3 tot 5 globes Ø 15 tot 20 of doorlopende opaalbuis | Messing | 70 tot 80 boven tafelblad |
| Lantaarn in papier of linnen | Cilinder of bol Ø 40 tot 60, messing ring onder en boven [55] | Washi of linnen, messing | Kinderkamer, gang, bibliotheek |
| Wandlamp met kap | Rozet Ø 12, arm 25 tot 35, kap Ø 18 tot 25 x H15 tot 20 | Messing en linnen kap | Gang H 160 tot 165, naast bed H 110 tot 120 (35 tot 45 boven matras) |
| Wandlantaarn (Chalet Nê-type) | Kader 15 x 15 x H35, papier of opaalglas [55] | Massief messing | Gangen, trappen |
| Schilderijverlichting | Staaf L 30 tot 60, arm 15 tot 25 | Messing | Boven elk groot doek |
| Vloerlamp lezen | Voet Ø 30, stang H 140 tot 160, zwenkarm 50 tot 70 | Messing of zwart staal, linnen kap | Naast fauteuils |
| Tafellamp | Keramische of stenen voet H 35 tot 50, kap Ø 35 tot 45 | Steen, keramiek, linnen | Consoles, nachtkastjes |
| Inbouwspot | Trimless Ø 5 tot 7, bundel 24 tot 36° | Wit in pleister, zwart in hout | Enkel waar nodig, uitgelijnd op balken |
| LED-koof | Pleistersprong 10 tot 15 hoog, 15 diep, licht naar plafond | Pleister | Langs wanden en balken |
| Trapverlichting | Inbouw 8 x 4 in de wand, 25 tot 30 boven trede | Brons | Om de 2 tot 3 treden |
| Buitenwandlantaarn | Kader 20 x 20 x H40 tot 45 | Zwart staal of brons, opaalglas | Naast deuren, H 180 tot 200 |
| Bolder buiten | Ø 15 x H60 tot 80 | Zwart staal of corten | Langs oprit, om de 4 tot 6 m |

### 5.5 Indicatieve lichtstromen (voor Three.js met fysieke eenheden)

Three.js (r155 en later) gebruikt standaard fysieke eenheden: `PointLight.intensity` in candela, `power` in lumen. Richtwaarden [VK]:

| Bron | Lichtstroom |
|---|---|
| Wandlamp met kap | 300 tot 500 lm |
| Tafellamp | 400 tot 800 lm |
| Kroonluchter dubbele hoogte (totaal) | 3000 tot 6000 lm |
| Lineaire hanglamp eettafel | 1500 tot 3000 lm |
| LED-koof | 200 tot 400 lm per meter |
| Inbouwspot | 400 tot 600 lm |
| Haardvuur (2 tot 3 flikkerende punten samen) | 600 tot 1500 lm, ruis 8 tot 12 Hz, amplitude ±20 % |
| Kaars | 12 lm per vlam |

Haard in code: twee tot drie `PointLight`s, kleur `#FFA34F`, `decay 2`, schaduw enkel op het belangrijkste, positie licht laten wandelen (±3 cm) met ruis. Gloeiende blokken met emissive `#FF9A3C` en een zwarte, roetige binnenkant van de haard (roughness 1, albedo `#141210`).

### 5.6 Omgevingslicht

- Daglicht overdag: zon 5500 tot 6000 K en hemel 9000 tot 12000 K (koel) tegenover warm binnenlicht geeft het typische chalet-contrast. Laat de sneeuw buiten koel en de binnenruimte warm.
- `envMap` binnen: gebruik een HDRI of een `RoomEnvironment` met warme tint; voor metalen absoluut nodig.
- Schemer (heure bleue, hemel `#3D4F73`) met alle binnenlichten aan is het meest verkopende moment voor exterieurrenders.

---

## 6. Detailleringsregels die "high-end" maken

### 6.1 Plinten, kroonlijsten, naden

| Situatie | Regel |
|---|---|
| Vieux bois wand op houten vloer | Geen plint. Terugliggende schaduwnaad 10 tot 15 mm hoog, 10 mm diep [VK]. |
| Pleisterwand | Eiken plint H 8 tot 12, dikte 1,5 tot 2, bovenkant 3 mm afgeschuind, zelfde tint als vloer. |
| Natuursteenvloer | Stenen plint H 8 tot 10, of plint vlak met pleister met schaduwnaad. |
| Kroonlijsten | Geen gipskroonlijsten of ornamenten. Wel: schaduwnaad 10 tot 20 mm tussen wand en plafond, of een pleisterkoof met LED. |
| Overgang hout en pleister | Altijd met een schaduwnaad van 5 tot 10 mm, nooit stomp tegen elkaar. |

### 6.2 Deuren en kaders

- Deurhoogte 220 tot 240, breedte 83 tot 93; hoofddeuren tot 260 [VK].
- Massieve deur in oud hout (verticale planken 15 tot 25 breed) of glad eikenfineer met doorlopende verticale nerf.
- Kozijn: zichtbare breedte 6 tot 8, diepte gelijk aan wanddikte; in stenen muren een diepe dagkant van 30 tot 50 zonder kozijn.
- Beslag: brons of gepatineerd messing, kruk op H 105, rozet Ø 5 tot 6.
- Geen gestandaardiseerde witte deuren, geen zichtbare scharnieren in chroom.

### 6.3 Balken en dakspanten

| Element | Maat [VK] | Afwerking |
|---|---|---|
| Hoofdbalk (poutre maîtresse) | 25 tot 35 breed x 30 tot 45 hoog | Handbehakt (dissel), relief 2 tot 5 mm, kopse kant iets donkerder |
| Secundaire balken / kepers | 15 x 20 tot 20 x 25, hart op hart 60 tot 90 | Geborsteld |
| Gordingen in dubbele hoogte | 20 x 30 tot 25 x 35 | Zichtbare pen-en-gatverbinding met houten pennen Ø 3 |
| Spant (in dubbele hoogte) | Om de 3,5 tot 4,5 m | Spantbenen 20 x 30, trekbalk 25 x 35, schoren 15 x 20 |
| Kopse kanten | Niet glad gezaagd; licht afgeschuind (5 tot 10 mm), geborsteld of licht gebrand, scheurtjes in de kern | |
| Hout | Eeuwenoud hout uit boerderijen, zoals in Fermes de Marie en The Alpina [1, 38] | Kleur H-D2 tot H-D3 |

Tip voor het model: maak geen twee balken identiek. Variatie in doorsnede ±1 cm, lichte kromming tot 1 cm over 4 m, lengte van de dissel-sporen willekeurig.

### 6.4 Vloeren en wandplanken

| Element | Regel |
|---|---|
| Eiken vloer | Planken 18 tot 30 breed in een mix van 3 breedtes (bv. 20 / 25 / 30), lengte 180 tot 400 (minimaal 120), dikte 2. Kopse naden minstens 50 verspringen, nooit in een trappatroon. |
| Plankrichting | In de lengte van de ruimte of naar de glaspartij / haard toe. |
| Naden vloer | Micro-V 1 mm of geen V-groef. Geen brede V-groeven. |
| Oud eiken vloer | 15 tot 30 breed, 100 tot 300 lang, zichtbare nagelgaten en zaagsporen, randen licht afgesleten. |
| Visgraat / Hongaarse punt | Stroken 10 tot 12 x 60 tot 70, hoek 45° of punt 45°, enkel in bibliotheek of eetkamer. |
| Wandplanken vieux bois binnen | Horizontaal, 12 tot 25 breed in wisselende breedtes, naden 2 tot 5 mm open met donkere schaduw, kopse naden verspringend. Mix van 3 tot 5 tinten, 10 tot 15 % duidelijk donkerdere planken. |
| Plafondplanken | 15 tot 20 breed, evenwijdig met de nok. |
| Geen | Glanzend gelakt grenen lambris met messing-en-groef, het "jaren 80-chalet" [VK]. |

### 6.5 Nerfrichting

- Vloer: in plankrichting.
- Tafelblad: in de lengte van de tafel.
- Kastfronten: verticaal, doorlopend over deuren en laden van één kast (book-matched of doorlopend vlak).
- Deuren: verticaal.
- Balken: langs de balk.
- Wandplanken: in de plankrichting; schuine of visgraatwanden vermijden.
- Steen met ader (travertin, marmer): aders in één richting per vlak; achter bad en wastafel book-matched spiegelen.

### 6.6 Steenformaten en voegen

| Steen | Formaat | Voeg |
|---|---|---|
| Pierre de Bourgogne vloer | Strook 60 breed x vrije lengte 30 tot 90, of opus romain met 4 tot 6 formaten (20 x 20, 20 x 40, 40 x 40, 40 x 60, 60 x 60); dikte 1,5 tot 4 [34] | 2 tot 3 mm, kleur van de steen |
| Oude recuperatietegels | Gemengde grote formaten, dikte 8 tot 12 [34] | 4 tot 6 mm, kalkmortel |
| Travertin badkamer | 60 x 60, 40 x 80, 60 x 120 of slab | 1 tot 2 mm, gevuld |
| Marmer slabs | 120 x 240 tot 160 x 300 | haarvoeg |
| Mozaïek hammam en zwembad | 2 x 2 of 1 x 1 | 1,5 tot 2 mm, voeg roughness 0,9 |
| Lauze dak | Plaat ongeveer 50 x 50, 18 tot 22 mm (commercieel) [32]; traditionele lauzes en leien 60 tot 80 lang x 10 tot 20 breed volgens Saint-Gervais [27] | overlappend |
| Lauze of breuksteen gestapeld (haard, sokkel) | Lengte 20 tot 60, hoogte 4 tot 15, horizontale bedding | Teruggelegen 1 tot 2 cm, of droog gestapeld uitzicht |
| Haardplaat | Eén stuk, dikte 8 tot 12 | geen voeg |

### 6.7 Patina en veroudering

- Randen van hout lichter en ronder (edge wear via curvature-masker), holtes en naden donkerder (AO).
- Messing donkerder in holtes, lichter waar handen komen (grepen, kraanhendels).
- Leder: zitting en armleuning 5 tot 10 % lichter en minder glanzend.
- Steen: randen afgerond r 2 tot 5 mm, bij drempels licht uitgesleten.
- Buitenhout: onderste 30 cm van de gevel en de westzijde donkerder en grijzer; onder overstekken bruiner (minder verweerd).
- Geen nep-ouderdom die zich herhaalt: noise-seed per object.

### 6.8 Textiel en plooien

- Gordijnen van plafond (verborgen rail in koof) tot vloer, met 1 tot 2 cm "kiss" in woonruimtes en 3 tot 5 cm "break" in slaapkamers [VK].
- Plooi: wave of drievoudige plooi, volheid 2,2 tot 2,5 x de railbreedte. Plooidiepte in het model 8 tot 12 cm.
- Materiaal: linnen-wol in plaats van zware stoffen, zodat het in de zomer werkt [11].
- Plaid: in derden gevouwen over één armleuning of aan het voeteneinde (een derde van de bedlengte), nooit perfect symmetrisch.
- Kussens op een sofa van 300: 4 tot 6 stuks, maten 60 x 60, 50 x 50 en 40 x 60, twee tinten plus één accent. Lichte deuk in het midden.
- Bed: 2 kussens 65 x 65 rechtop, 2 hoofdkussens 50 x 75, 1 sierkussen 40 x 80, plaid aan het voeteneinde. Laken hangt 25 tot 30 over de rand.

### 6.9 Styling-objecten

| Ruimte | Aantal objecten | Typische objecten |
|---|---|---|
| Leefruimte (50 tot 80 m²) | 15 tot 25 | 3 stapels boeken (3 tot 6 stuks), 1 groot doek, 2 tot 3 handgedraaide keramieken, 1 grote vaas met takken (H 80 tot 120), 1 houten schaal, 3 tot 7 kaarsen, 1 schapenvacht, 1 tot 2 plaids |
| Eetkamer | 5 tot 9 | Centrepiece (laag, onder ooghoogte), kandelaars, 1 kunstwerk, keramiek op dressoir |
| Keuken | 6 tot 10 | Snijplanken in oud hout, koperen pan, olijfolie en zout, fruitschaal, 1 plant of takken |
| Master suite | 6 tot 10 | Boeken op nachtkastje, 1 kunstwerk boven bed of opzij, vaas, plaid, schapenvacht naast bed |
| Badkamer | 4 tot 6 | Gerolde linnen handdoeken, stenen zeepschaal, kaars, takje in vaas |
| Bibliotheek | 60 tot 80 % van de schappen gevuld | Boeken staand en liggend, 1 object per 2 tot 3 planken, 30 % lege plankruimte [VK] |
| Spa | 3 tot 6 per zone | Gestapelde handdoeken, kaarsen, kruiken, ronde stenen |

Regels: groeperen in oneven aantallen; hoogtes variëren (hoog, middel, laag); kunst hangt met het middelpunt op 150 tot 155 cm; hoogstens één bergverwijzing per ruimte (een vintage zwart-witfoto, een oude ski) [62]; liever hedendaagse abstracte kunst en keramiek (Cheval Blanc combineert het chalet met meer dan 200 kunstwerken [35]). Planten: weinig, eerder takken (den, lariks, berk) in grote vazen dan tropische potplanten.

### 6.10 Procedurele textuurrecepten (kort)

- **Vieux bois**: basiskleur per plank willekeurig uit H-M4, H-D1, H-D2; nerf = uitgerekte fbm-ruis (schaal 1:20 in de lengte); zaagsporen = sinus dwars op de nerf met frequentie 1 per 4 tot 6 cm en lage amplitude; nagelgaten 2 tot 4 per meter; randen gelicht via afstand-tot-rand.
- **Kalkpleister**: twee lagen laagfrequente ruis (schaal 0,5 m en 2 m), helderheid ±3 %, roughness ±0,02.
- **Pierre de Bourgogne**: lichte vlekkenruis, fossielspikkels 1 tot 3 mm, per tegel helderheid ±5 %.
- **Lauze**: Voronoi-achtige platen met gelaagde breukrand, kleurvariatie tussen S-7 en `#6C6A64`.

---

## 7. Architectuur van de buitenkant

### 7.1 Achtergrond

Het Savoyaardse chalet is een hybride tussen graanschuur en boerderij: een gemetselde onderbouw en een houten bovenbouw [15]. Het hout van de wanden rust bijna altijd op een stenen of gemetselde basis die tegen vocht en ongedierte beschermt [15, 29]. Traditioneel werden enkel spar (fijnspar) en steen gebruikt, beide lokaal [14]. Henry Jacques Le Même vond in Megève vanaf 1925 het "chalet de skieur" uit: midden op de kavel, weg van de straat, met de hoofdgevel op de zon en ruim geopend, onder een tweezijdig overstekend dak [15, 16, 17]. Hij bouwde er meer dan 140 tot 200 chalets [16, 17]. Het Mont d'Arbois-domein van de Rothschilds begon in de jaren 1920 met een chalet van Le Même [8].

### 7.2 Gevelopbouw

| Onderdeel | Richtlijn |
|---|---|
| Stenen sokkel | Breuksteen (S-10) met teruggelegen kalkvoegen, niet gepleisterd of geschilderd [29]. Hoogte: aan de bergzijde 60 tot 120 boven het terrein, aan de dalzijde een volledige verdieping van 280 tot 320 (garage, spa, skiroom) [15, VK]. |
| Gemetselde verdieping (optie, Le Même-type) | Licht gepleisterde onderbouw (P-1) onder donker hout is ook typisch voor het Pays du Mont-Blanc [29]. |
| Hout erboven | Minstens 30 % houtaspect op de gevels (regel buurgemeente Megevette [20]); ons doel 60 tot 70 % boven de sokkel. |
| Bardage verticaal | Planken 15 tot 25 breed, dikte 2,5 tot 3 (traditioneel tot 5 tot 10 dik volgens de Saint-Gervais-fiche), lengte 2 tot 5 m, spar of lariks, met couvre-joints 4 tot 6 breed [28, 31, VK]. Geen vernis, verf of chemische producten [28]. |
| Bardage horizontaal (madrier-look) | Balken H 18 tot 22, hoeken met zwaluwstaart of overkragende kopse einden van 15 tot 25 [VK]. |
| Schuurplanken (annex, mazot) | Planken 10 tot 15 breed met open voegen van 1 tot 2 voor ventilatie [31]. |
| Kleur gevelhout | Natuurlijk verweerd zilvergrijs tot bruin (H-D4, H-D5) of donker (H-D6) [11, 29]. |
| Ramen noordzijde | Klein en diep: 60 x 80 tot 80 x 110, dagkant 30 tot 50, houten kozijn [VK]. |
| Glaspartij zuidzijde | Volledig beglaasde puntgevel (thema van UDAP-fiche B12 [26]), houten of donkerbronzen stijlen om de 100 tot 150, dunne profielen (zichtbreedte 6 tot 8). |
| Menuiserie | Hout (eik, lariks) of donker metaal; geen wit buitenschrijnwerk (verboden in Megevette [20]). |

### 7.3 Dak

| Onderdeel | Richtlijn |
|---|---|
| Vorm | Zadeldak (twee hellingen), nok loodrecht op de hoogtelijnen met de puntgevel naar dal en zon [15, 16, VK]. Dakkapellen en dakramen beperkt in aantal en oppervlak [18]. |
| Helling | Default 60 % (31°), bandbreedte 50 tot 70 % (27° tot 35°). Bronnen: commerciële bron voor Megève "meestal minstens 60 %" [22]; buurgemeente Megevette 45 tot 60 % [20]; lauze- en leiendaken in Saint-Gervais onder 30° [27]. Controleer in het PLU 2025 [19]. |
| Overstek dakgootzijde (égout) | 80 tot 120 [VK; buurgemeenten tellen overstekken tot 1,20 m niet mee voor afstandsregels, wat de gangbare maat aangeeft, 20]. |
| Overstek puntgevel (rive) | 150 tot 250. Regel Megève: trappen, galerijen, loggia's en toegangen moeten volledig door het dakoverstek bedekt zijn [18]. Dus overstek minstens balkondiepte + 30. |
| Dikte dakrand | Zo dun mogelijk ogen: zichtbare rive 18 tot 25, met "planche à ressaut" om de opbouw te verbergen (principe "débord maîtrisé" [23]). |
| Onderzijde overstek | Zichtbare kepers 8 x 16 tot 10 x 20 om de 60 tot 80, daarop zichtbaar dakbeschot in planken 12 tot 15 breed [VK]. |
| Gordingkoppen | Steken 20 tot 40 uit onder de rive, kopse kant licht afgeschuind; onder grote overstekken houten schoren (jambes de force) 15 x 15 [VK]. |
| Materiaal | Leisteen, staalplaat of tavaillons, afhankelijk van de architectuur [18]. Bij staalplaat: joint debout (staande naad) dat vlakke plaat imiteert, in grijze tinten; geen bac acier met dichte ribben [25]. Lauze voor een prestigieuze uitstraling [23]; tavaillons (houten schaliën, in de vezelrichting gekliefd) voor annexen [24]. |
| Kleur dak | Antraciet tot middengrijs: M-7 `#4B4E52` of S-7/S-8. |
| Sneeuw op het dak | Laag van 20 tot 60, zachte afgeronde randen, dakrand blijft zichtbaar als donkere lijn. |
| Sneeuwvangers | 1 tot 2 rijen houten stammetjes Ø 10 tot 15 op beugels, op 50 en 150 van de dakrand [VK]. |

### 7.4 Balkons en balustrades

| Onderdeel | Richtlijn |
|---|---|
| Positie | Op de best bezonde gevel, vaak zuid; elk traditioneel huis had een beschut balkon op het zuiden [14, 29]. |
| Diepte | 120 tot 180, altijd onder het dakoverstek [18]. |
| Balustradehoogte | 100 tot 105 boven de afgewerkte vloer; prefab Savoie-modellen zijn 104 hoog [33]. Openingen hoogstens 11 cm (Franse norm NF P01-012, waarde uit vakkennis) [VK]. |
| Uitgesneden plankbalusters | Platte planken 15 breed (12 tot 18), dikte 2,7 tot 3,5, H 85 tot 90 tussen de regels; elke plank heeft een symmetrisch gezaagd profiel (fles- of vaasvorm) zodat twee buurplanken samen een open motief vormen (ruit, ovaal, ster). Tussenruimte tussen de planken 0 tot 3 cm, de opening zit in het profiel en blijft onder 11 cm [VK]. Prefab-referentie: 5 balusters per meter [33]. |
| Ronde of gedraaide balusters | Doorsnede 4,5 x 4,5, 6 per meter [33]; minder typisch voor Megève, enkel binnen. |
| Handregel | 12 tot 15 breed x 5 tot 6 dik, licht afgeschuind, licht hellend voor afwatering. |
| Onderregel | 10 tot 12 hoog, 3 tot 5 boven de balkonvloer. |
| Hoekstijlen | 12 x 12 tot 15 x 15. |
| Consoles onder het balkon | Uitstekende balken 15 x 20 met afgeronde of getrapte kop [VK]. |
| Rijkdom | De balustrade is het enige echt bewerkte element van een verder sobere gevel [VK]. Motief sober houden, geen hartjes. |
| Hedendaagse variant | Rasterbalustrade (Chalet Nê [55]) of hekwerk geïnspireerd op weidehekken (Yovanovitch, Andermatt [78]). |

### 7.5 Luiken

- Draailuiken (volets battants) in massief hout, 2 vleugels per raam, elk 3 tot 4 verticale planken van 12 tot 18 breed, dikte 2,7 tot 3,5, aan de achterkant 2 tot 3 horizontale klampen van 10 breed [VK].
- Kleur: natuurlijk hout zoals de gevel of iets donkerder; geen felle kleuren, geen uitgesneden hartjes of sparren.
- Hengsels en vanghaken in zwart smeedijzer.
- Grote glaspartijen: schuifluiken in planken van oud hout op een zwarte stalen rail, of geen luiken.

### 7.6 Schoorstenen

- Massieve schoorsteen in steen of licht gepleisterd metselwerk, doorsnede 80 x 100 tot 100 x 120 boven het dak [VK].
- Hoogte minstens 40 tot 60 boven de nok (gangbare regel binnen 8 m van de nok) [VK].
- Kap: stenen plaat (lauze of leisteen, dikte 6 tot 10) op 4 pilaartjes, of een kap in zwart staal / zink.
- Bij het model: 1 hoofdschoorsteen bij de leefruimtehaard, eventueel 1 kleinere voor de spa of slaapkamerhaard.

### 7.7 Dakgoten en regenwater

- Halfronde goten Ø 15 tot 18 in koper (M-6) of antraciet zink, ronde afvoerpijpen Ø 10 tot 12 [VK]. Koperen regenpijpen passen bij de warme metaalkeuze binnen.
- Alternatief: geen goot boven terrassen, wel een grindstrook van 40 tot 60 breed onder de druiplijn.

### 7.8 Omgeving

| Element | Richtlijn |
|---|---|
| Bomen | Fijnsparren (H 15 tot 30 m, smal kegelvormig, E-3) in groepjes; lorken kaal in de winter (E-4); enkele berken. Geen loofbomen tegen de gevel. |
| Sneeuw | 60 tot 120 diep op het terrein in hartje winter, zachte vormen, windribbels aan de bergzijde, blauwige schaduw (E-2). |
| Oprit | Geveegd, donker (asfalt of grote stenen platen), sneeuwwallen van 60 tot 120 hoog aan beide kanten, bolders in zwart staal om de 4 tot 6 m. |
| Terrasmuurtjes | Droog gestapelde breuksteen, H 60 tot 150, om de helling op te vangen. |
| Brandhout | Stapel blokken (stère) onder het overstek, 100 tot 200 lang, 100 hoog. |
| Toegang | Stenen of houten trap, volledig onder dakoverstek [18]. |
| Buitenjacuzzi | Op het zuiden, half verzonken in het terras, stoom zichtbaar in de avondrender. |
| Buitenlicht | 2200 K, lantaarns naast deuren, warme gloed uit alle ramen in de avondrender. |

---

## 8. Do's en don'ts

### 8.1 Do's

1. Gebruik oud hout als ruggengraat, met minstens drie tinten per ruimte [1, 38, 56].
2. Zet strakke, eenvoudige silhouetten (sofa, bed, keuken) tegenover rustiek hout en steen [56, 62].
3. Gebruik kalkpleister als rustpunt tussen het hout [9, 12].
4. Laat het landschap het grootste kunstwerk zijn: grote glaspartijen op het zuiden, meubels gericht op het uitzicht [63, 64].
5. Werk met natuurvezels: linnen, wol, kasjmier, leer, schapenvacht [11, 35, 57, 58].
6. Kies warm metaal: gesatineerd messing, gepatineerd brons, zwart staal [35, 62].
7. Gebruik lokale steen ook op het werkblad, zodat haard en keuken rijmen [60].
8. Licht in lagen, warm (2200 tot 2700 K), dimbaar, met verborgen bronnen [61, 72, 73].
9. Plan de skiroom als volwaardige ruimte: toegang van buiten, locker per gast, verwarmde laarzen, robuuste vloer [65, 66, 67].
10. Maak elke ruimte bruikbaar in de zomer: lichtere textielen, linnen gordijnen [11, 63].
11. Combineer oud en nieuw; dat geeft een nieuwbouw een gevoel van duurzaamheid [63].
12. Houd de gevel sober en laat de balustrade het enige bewerkte element zijn.
13. Gebruik antieke of vintage meubels als contrapunt (Sibuet, Airelles-chalets) [1, 36].
14. Kies één accentkleur per ruimte, in kleine dosis (bordeaux, bosgroen, oker, inktblauw) [53].
15. Werk alles af met schaduwnaden in plaats van lijsten.

### 8.2 Don'ts

1. **Geen gewei-overload**: geen geweikroonluchters, hoogstens één sculpturaal object in het hele huis.
2. **Geen rood geruit** (vichy, tartan) op gordijnen of bekleding; ook geen klassiek "alpine rood en groen" als hoofdpalet [11, 44].
3. **Geen koud wit LED** (4000 K of meer) in woon-, slaap- of spa-ruimtes [72].
4. **Geen blauw zwembadlicht**; onderwaterlicht warm wit.
5. **Geen glitter, spiegelglas-mozaïek of kristal-bling** (behalve één Murano-accent in een badkamer).
6. **Geen plastic uitstraling**: geen glanzende lak op hout, geen hoogglans keukenfronten, geen vinyl "houtlook", geen nep-steenpanelen.
7. **Geen Disney-chalet**: geen uitgesneden hartjes of sparren in luiken, geen kabouters, geen houten borden met "Chalet", geen koekoeksklokken als thema.
8. **Geen geel gelakt grenen** of jaren 80-lambris [VK].
9. **Geen overdaad aan bergthema's**: geen ski's, bergschilderijen en dierenkoppen samen; de sfeer moet warm en knus zijn, niet thematisch [62].
10. **Geen gelijkvormige texturen overal**: als elk vlak dezelfde textuur en toon heeft, wordt de ruimte zwaar [56].
11. **Geen bac acier met dichte ribben** of felle dakkleuren [25].
12. **Geen wit buitenschrijnwerk** [20].
13. **Geen zichtbare spotjes in rasters** op een houten plafond.
14. **Geen overmatig bont**: één schapenvacht per zone, geen bontkussens op elke stoel.
15. **Geen tropische planten** of hippe kunststof designobjecten die niet uit de bergen of het ambacht komen.
16. **Geen symmetrische perfectie in styling**: geen kussens in "karatesnede", geen identieke balken.

---

## 9. Referentiesamenvatting per ruimtetype

### 9.1 Inkom en skiroom
De beste projecten behandelen de skiroom als een kleine, robuuste lounge: bereikbaar van buiten, met een locker per gast, verwarmde laarzen- en handschoenendrogers, banken, plaats voor helmen en brillen, vloerverwarming en een vloer die misbruik verdraagt (steen of rubber) [65, 66, 67]. Ventilatie via gaas in de deuren [66]. Luxe chalets in Megève plaatsen skiroom, cinema, spa en binnenzwembad samen op het onderste niveau [77]. Knight Frank noemt skiroom, haard en vloerverwarming de klassiekers [64].

### 9.2 Leefruimte met haard
Gemeenschappelijk: oud hout in spanten en wanden onder een open dak, een grote glaspartij naar het landschap en een monumentale haard als brandpunt (monolithische steen bij Dobree [60], 6 m brede haard in W Verbier [46], cortenstaal bij Annalisa Mauri [59], oude stenen haard in Chalet 1936 [45], vrijstaande haard tussen oude spanten en panoramaramen in ALM360 [51]). Zittingen zijn laag, diep en strak, in wol, bouclé en leer [56, 58, 62]. In Megève zelf: oude balken, weathered larch en diepe overstekken [11, 12].

### 9.3 Keuken en eetkamer
Eik (gerookt of geolied) met een natuurstenen werkblad, vaak dezelfde steen als de haard [60, 74]. Een monolithisch eiland met dikke stenen plaat is een sterk hedendaags gebaar [75]. Messing of bronzen accenten (afzuigkap, kranen) [74]. Recuperatie-eik met betonnen of stenen bladen in Chalet 1936 [45]. Een grote houten tafel is het hart [VK]. Chef's kitchen, bar en wijnkelder zijn standaard in topchalets [65].

### 9.4 Master suite en slaapkamers
"Groots maar knus", met zachte stoffen die naar de berg knipogen [63]. Textuurrijke hoofdeinden, linnen, ontspannen sofa's [11, 56]. Wollen kussens, plaids en dierenvellen naast antieke meubels in de Fermes de Marie [1, 2]. Leer op kastdeuren om hout te verzachten [60]. Linnen-wollen gordijnen voor gebruik in vier seizoenen [11]. Kleuren licht contrasterend met het bestaande hout [57].

### 9.5 Badkamers
Courchevel-niveau: Murano-mozaïek in de hele badkamer inclusief douche-hammam, marmer, brons [35]. Hedendaags Alpine: oud hout naast natuursteen [50], travertijn of warm marmer als zachte tegenhanger [VK]. Grijze Vals-steen en Corian bij Noé Duchaufour-Lawrance [54]. In Megève: oud hout en graniet samen in de spa van de Fermes de Marie [3].

### 9.6 Kinder- en gastenkamers
Le Même ontwierp skiërskamers met plafonds van houten latten en stapelbedden [17]. Hedendaags: iets meer kleur en patroon (Le 1550: kleuraccenten, geblokte balken, vintage en maatwerk [37]; Le Coucou: bordeaux, oker, turquoise tegen licht hout [53]). Voor ons model: speels maar binnen het palet (oker, inktblauw, bosgroen).

### 9.7 Spa-zone
De beste spa's bouwen op vier elementen: steen, hout, water, vuur [3]. Fermes de Marie: oud hout, berkenschors, graniet; zwembad, droge en natte sauna, hammam, jacuzzi binnen en buiten, fitness [3, 4]. Four Seasons Megève: 900 m² spa, binnen- en buitenbad [5], sauna in natuurlijk hout met zoutwand [79]. Grand Bellevue Gstaad: terracotta, leigrijs en salie met natuurlijk eikenhout [40]. Ultima Gstaad: grotachtige baden [42]. Huus Gstaad: panoramisch zwembad, kruidenstoombad [41]. Kéré in Gstaad: zwembad dat twee chalets verbindt onder een bamboebaldakijn [43]. Sauna's: thermo-espen, glazen voorwand van vloer tot plafond, verborgen LED onder de banken [68]. Hammams: gewelfd plafond, gebogen banken, mozaïek [70]. Massageruimtes: tafel rond 76 x 185, met hoofdsteun 210 lang [71].

### 9.8 Gym
Fitness hoort bij elk luxechalet [65]; in de praktijk op het spa-niveau (Fermes de Marie [4], Grand Bellevue met fitness suite [40]); een panoramisch raam maakt het verschil [VK]. Rubber en hout, spiegelwand, daglicht.

### 9.9 Bibliotheek en lounge
Clubsfeer: donker hout, leer, fluweel in diepgroen [59], schilderij- en kastverlichting [61]. Inspiratie uit de art-decolijn van Le Même (Le Sarto, Claves [10]) en de leer-wol-fluweel-herinterpretatie van Tollgard [58].

### 9.10 Achterkeuken en wasruimte
Topchalets hebben een chef's kitchen [65] en in de praktijk een aparte wasruimte en achterkeuken [VK]. Utilitair maar warm: eik, keramiek, messing kranen.

### 9.11 Terrassen, balkons, buitenjacuzzi
Elk traditioneel huis had een beschut zuidbalkon [14]; in Megève moeten balkons en galerijen onder het dakoverstek liggen [18]. Wellness met zwembad of jacuzzi is standaard in Megève-listings [76, 77]. Buitenbaden zoals Four Seasons (15 x 5,9 m) en Fermes de Marie [4, 5].

### 9.12 Exterieur
Stenen sokkel en houten bovenbouw [15, 29], hoofdgevel naar de zon [15], tweezijdig overstekend dak [15, 30], dakbedekking in lei, staalplaat of tavaillons [18], beheerste dakranden [23], verweerd lariks en diepe overstekken in nieuwe chalets boven Megève [11].

---

## 10. Bronnenlijst

Alle bronnen zijn via de webzoekfunctie gevonden en geraadpleegd via hun samenvattingen en fragmenten (directe paginatoegang was geblokkeerd, zie hoofdstuk 0).

1. **Les Fermes de Marie, hôtel: trente ans de succès à Megève (Yonder, 2020)**. https://www.yonder.fr/hotels/hotels-du-mois/les-fermes-de-marie-hotel-trente-ans-de-succes-a-megeve. Jean-Louis Sibuet nummerde en bewaarde oude mazots en chalets om ze in Megève te herbouwen; Jocelyne Sibuet zocht de antieke meubels.
2. **Les Fermes de Marie (Guide Michelin)**. https://guide.michelin.com/ca/fr/hotels-stays/megeve/les-fermes-de-marie-1811. Warme tinten, ruwe materialen, authentieke houten meubels en een sobere rustieke lijn.
3. **The Pure Altitude Spa gets a makeover (Les Fermes de Marie)**. https://en.fermesdemarie.com/news/pure-altitude-spa-gets-a-makeover. Spa in oud hout, berkenschors en graniet, opgebouwd rond steen, hout, levend water, vuur en aarde.
4. **The Wellness & Fitness Area (Les Fermes de Marie)**. https://www.fermesdemarie.com/en/actualites/the-wellness-fitness-area. Programma: zwembad, droge en natte sauna, hammam, Japanse baden, jacuzzi binnen en buiten, fitnessruimte.
5. **Four Seasons Hotel Megève, hotel facts (Four Seasons Press Room)**. https://press.fourseasons.com/megeve/hotel-facts/. Ontwerper Pierre-Yves Rochon, spa van 900 m², binnenbad 10 x 6,2 m en buitenbad 15 x 5,9 m.
6. **Four Seasons opens Les Chalets du Mont d'Arbois, Megève (Hotel Designs)**. https://hoteldesigns.net/industry-news/four-seasons-opens-les-chalets-du-mont-darbois-megeve/. De chalets werden ingericht door Thierry Curty onder artistieke leiding van Rochon, in opdracht van Ariane de Rothschild.
7. **Four Seasons project (Pierre Frey)**. https://pierrefrey.com/en/projects/hospitality/four-seasons-1. Pierre Frey leverde zitmeubelstoffen en gordijnen met borduursels uit de linnencollectie "Zen": linnen als hoofdtextiel.
8. **Domaine du Mont d'Arbois (Wikipedia)**. https://en.wikipedia.org/wiki/Domaine_du_Mont_d%27Arbois. Noémie de Rothschild liet in de jaren 1920 een chalet bouwen door Henry Jacques Le Même; begin van het luxe Mont d'Arbois.
9. **Seven cultural reasons to stay at Le Chalet Zannier in Megève (Culture Trip)**. https://theculturetrip.com/europe/france/articles/seven-cultural-reasons-to-stay-at-le-chalet-zannier-in-megeve. Eiken vloeren, zachte grenen wanden en plafonds, veldstenen wanden, linnen bekleding en gestructureerd pleisterwerk.
10. **This renovated art deco chalet feels like a 1940s French movie: Le Sarto (Wallpaper)**. https://www.wallpaper.com/design-interiors/interior-design/le-sarto-chalet-megeve-claves-design-studio. Le Même-chalet uit 1941 tot 1943, door Claves gerenoveerd met behoud van geometrische lijnen en bewerkt houtwerk.
11. **Forget traditional Alpine reds and greens: this French ski chalet has a very different take on mountain style (Homes & Gardens)**. https://www.homesandgardens.com/houses/new-alpine-french-ski-chalet. Nieuw chalet boven Megève (Victoria Wolf): weathered larch, zware oude balken, diepe overstekken, linnen-wollen gordijnen voor gebruik in vier seizoenen.
12. **Brahama Ferme, Megève (Yonder, 2026)**. https://www.yonder.fr/news/hotels/brahama-ferme-megeve-chalet-luxe-maison-vallat. Boerderij uit 1870: oude planken en verouderd lariks naast gebroken wit pleisterwerk, natuursteen en zichtbare balken.
13. **Cœur de Megève, métamorphose d'un hôtel dans les Alpes (France.fr)**. https://www.france.fr/fr/article/coeur-de-megeve-metamorphose-hotel-dans-les-alpes/. Sybille de Margerie gebruikt geborsteld notenhout, pierre bleue du Hainaut en wol om de chaletgeest te bewaren.
14. **The chalet, an ingenious dwelling (Le Grand-Bornand)**. https://en.legrandbornand.com/the-chalet-an-ingenious-dwelling.html. Enkel spar en steen als lokale materialen, een beschut zuidbalkon in elk huis, tavaillons en ancelles op het dak.
15. **Maisons dites chalets, dossier d'inventaire (Patrimoine Auvergne-Rhône-Alpes)**. https://patrimoine.auvergnerhonealpes.fr/dossier/pdf/3413b96a-e16e-49a6-b758-fb72d4e6c559/maisons-dites-chalets.pdf. Het chalet de skieur van Le Même: midden op de kavel, hoofdgevel ruim geopend naar de zon, tweezijdig overstekend dak; onderbouw in metselwerk, bovenbouw in hout.
16. **Megève, architectures d'une station: les chalets d'Henry Jacques Le Même (CAUE 74)**. https://ilot-s.caue74.fr/wp-content/uploads/2024/10/megeve-architectures-d-une-station.pdf. Le Même ontwikkelde vanaf 1927 het wintersportchalet; aandacht voor structuur, inplanting in het terrein en de mix van traditie en moderniteit.
17. **Henry Jacques Le Même, architect in Megève (Michaël Zingraf)**. https://www.michaelzingraf.com/en/blog/architecture/henry-jacques-le-meme-architect-megeve. Le Même kopieerde de boerderijen niet letterlijk, ontwierp meer dan 200 chalets en skiërskamers met houten lattenplafonds en stapelbedden.
18. **Rapport de présentation, modification du PLU (Mairie de Megève, juni 2018)**. https://mairie.megeve.fr/wp-content/uploads/2018/06/1-rapport_presentation.pdf. Trappen, galerijen, loggia's en toegangen moeten volledig onder het dakoverstek liggen; daken in lei, staalplaat of tavaillons; dakramen beperkt.
19. **Règlement écrit du PLU de Megève, approuvé mai 2025 (Mairie de Megève)**. https://mairie.megeve.fr/wp-content/uploads/2025/05/Approbation_PLU/3_reglement/74173_reglement_20250506.pdf. Het geldende reglement met zone UH en sectoren; inhoud niet volledig leesbaar in deze sessie, dus de referentie om alle dakcijfers te controleren.
20. **Modification simplifiée n°1 du PLU de Megevette (Géoportail de l'urbanisme)**. https://data.geopf.fr/annexes/gpu/documents/DU_74174/13188840bd2821dfcf3deb802c83fc8f/74174_reglement_20221117.pdf. Buurgemeente: dakhelling 45 tot 60 %, overstekken tot 1,20 m tellen niet mee, minstens 30 % houtaspect, geen wit schrijnwerk.
21. **Chalet Megève, architecte et maître d'œuvre (Atelier NovAlp)**. https://www.atelier-novalp.com/blog/megeve/. Commerciële bron: het PLU van Megève is een van de strengste van Haute-Savoie, met tweezijdige steile daken en royale overstekken.
22. **Rénovation chalet Megève Mont-Blanc: PLU, prix, artisans (MT Rénovation 74)**. https://www.mtrenovation74.fr/renovation-chalet-megeve-mont/. Commerciële bron: dakhelling in Megève meestal minstens 60 %, kleuren en schrijnwerk afgestemd op de lokale architectuur.
23. **Fiche C5: couverture en lauze à débord maîtrisé en Savoie et Haute-Savoie (UDAP 73-74, Ministère de la Culture)**. https://culture.gouv.fr/Media/Regions/Drac-Auvergne-Rhone-Alpes/Files/services-patrimoniaux/UDAP-73-74/Fiche-C5-Couverture-en-lauze-a-debord-maitrise-en-Savoie-et-Haute-Savoie. Lauze als bergmateriaal bij uitstek; de dikte aan dakrand en dakvoet beperken door een beheerste dakopbouw.
24. **Fiche C9: couverture en tavaillons en Savoie et Haute-Savoie (UDAP 73-74)**. https://www.culture.gouv.fr/Media/Regions/Drac-Auvergne-Rhone-Alpes/Files/services-patrimoniaux/UDAP-73-74/Fiche-C9-Couverture-en-tavaillons-en-Savoie-et-Haute-Savoie. Tavaillons zijn een traditionele houten dakbedekking van het berggebouw in de Savoie.
25. **Fiche C7: couverture en tôle plane en Savoie et Haute-Savoie (UDAP 73-74)**. https://www.culture.gouv.fr/Media/Regions/Drac-Auvergne-Rhone-Alpes/Files/services-patrimoniaux/UDAP-73-74/Fiche-C7-Couverture-en-tole-plane-en-Savoie-et-Haute-Savoie. Staalplaat met staande naad die vlakke plaat imiteert, in grijstinten; geen bac acier met dichte ribben.
26. **Fiche B12: paroi vitrée en pignon en Savoie et Haute-Savoie (UDAP 73-74)**. https://www.culture.gouv.fr/Media/Regions/Drac-Auvergne-Rhone-Alpes/Files/services-patrimoniaux/UDAP-73-74/Fiche-B12-Paroi-vitree-en-pignon-en-Savoie-et-Haute-Savoie. De beglaasde puntgevel is een erkend thema met eigen erfgoedrichtlijnen in de Savoie.
27. **Guide patrimoine, chapitre 06: toiture (Saint-Gervais-les-Bains)**. https://www.saintgervais.com/app/uploads/saint-gervais/2023/09/06_toiture.pdf. Lauze- en leiendaken met een helling onder 30°, platen van ongeveer 60 tot 80 cm lang en 10 tot 20 cm breed; voorgelakte staalplaat komt voor.
28. **Guide patrimoine, chapitre 07: bardage (Saint-Gervais-les-Bains)**. https://www.saintgervais.com/app/uploads/saint-gervais/2023/09/07_bardage.pdf. Brede, regelmatige planken van 15 tot 25 cm in spar of lariks, met messing-en-groef of couvre-joints; geen vernis, verf of chemische behandeling.
29. **Fiche chalet moderne (Passy, Pays du Mont-Blanc)**. https://ville-passy-mont-blanc.fr/wp-content/uploads/2024/02/chaletmoderne.pdf. Stenen sokkels niet bepleisteren of schilderen; horizontale gevel met licht gepleisterde muur boven of naast zeer donker houtwerk, balkons op de best bezonde gevel.
30. **Plaquette chalets d'alpage de Haute-Savoie (DDT 74, via Magland)**. https://www.magland.fr/IMG/pdf/plaquette_chalets_d_alpage_74_compressed.pdf. Het dak steekt ruim uit aan de dalzijde en de blootgestelde zijden om de muren te beschermen en sneeuwophoping te vermijden.
31. **Le bois dans les bâtiments agricoles (Chambres d'agriculture Auvergne-Rhône-Alpes, 2015)**. https://extranet-ardeche.chambres-agriculture.fr/fileadmin/user_upload/National/FAL_commun/publications/Auvergne-Rhone-Alpes/Le_bois_dans_les_batiments_agricoles_-_Octobre_2015.pdf. Schuurbekleding met planken van 10 tot 15 cm en open voegen van 1 tot 2 cm voor ventilatie.
32. **Ardoise lauze, fiche produit (Cupa Pizarras)**. https://www.cupapizarras.com/wp-content/uploads/2020/05/ardoise-lauze.pdf. Commerciële alpine lauze in platen van 50 x 50 cm, 18 tot 22 mm dik.
33. **Garde-corps à balustres moulurés, type Savoie, 100 cm (Bricomarché / SOGEM)**. https://www.bricomarche.com/p/garde-corps-a-balustres-moulures-type-a-100cm-savoie/5400496611325. Prefab Savoie-balustrade: hoogte 104 cm, 5 balusters per meter; gedraaide balusters 4,5 x 4,5 cm met 6 per meter.
34. **Dallage en pierre de Bourgogne pour sol intérieur (Batiproduits)**. https://www.batiproduits.com/fiche/produits/dallage-en-pierre-de-bourgogne-pour-sol-interieur-p69100148.html. Tegels 30 tot 60 cm lang, 1,5 tot 4 cm dik, ook in opus romain; oude recuperatietegels 8 tot 12 cm dik.
35. **Art & Design (Cheval Blanc Courchevel)**. https://www.chevalblanc.com/en/maison/courchevel/travel-diaries/art-design. Sybille de Margerie zet kasjmier, bont en leder tegenover staal, brons en gepolijst messing; meer dan 200 kunstwerken; Murano-mozaïek in de suitebadkamers.
36. **Les Airelles Courchevel is a one-of-a-kind ski haven (Wallpaper)**. https://www.wallpaper.com/travel/hotels/les-airelles-courchevel-hotel-cedric-grolet-partnership. Christophe Tollemer mengt chalet en Oostenrijks-Hongaars kasteel; de Airelles-chalets combineren bewerkt hout, ruwe steen en licht retro Savoyaardse meubels.
37. **Chalet Le 1550, Courchevel (Yatzer)**. https://www.yatzer.com/chalet-1550. Joséphine Fossey ruilt rustiek minimalisme voor sculpturale vormen, ambachtelijke texturen en kleuraccenten, met verwijzingen naar Le Même en Perriand.
38. **Project: The Alpina Gstaad (Interior Design)**. https://interiordesign.net/projects/project-alpina-gstaad/. Negentig procent van het decoratieve hout is honderden jaren oud, gerecupereerd uit boerderijen in de streek.
39. **Jakob Sprenger: Monti restaurant at The Alpina Gstaad (Dezeen, 2025)**. https://www.dezeen.com/2025/07/11/jakob-sprenger-the-alpina-gstaad-monti-restaurant/. Wanden bekleed met geolied grenen: een lichtere, hedendaagse lezing van het chaletinterieur.
40. **Le Grand Bellevue unveils new spa housing "labyrinth of wellness" (Spa Business)**. https://www.spabusiness.com/wellness-news/Le-Grand-Bellevue-unveils-new-spa-housing-%E2%80%98labyrinth-of-wellness%E2%80%99/333526. Spa van 3000 m² in stoffig terracotta, leigrijs en salie met natuurlijke eiken lambrisering.
41. **Huus Gstaad (Hospitality Design)**. https://hospitalitydesign.com/projects/huus-gstaad/56161. Receptie deels uit een rivierkei, deels uit opgestapelde eiken balken; wollen dekens, boomstamtafels en leren kussens.
42. **Review: Ultima Gstaad (Country & Town House)**. https://www.countryandtownhouse.com/travel/ultima-gstaad-review. Houten lambrisering en imitatiebont naast leder en chroom; grotachtige spa-baden en meerdere sauna's.
43. **Private residence by Francis Kéré and Nachson Mimran, Gstaad (Dezeen, 2025)**. https://www.dezeen.com/2025/04/02/francis-kere-nachson-mimran-residential-complex-switzerland/. Twee chalets verbonden door een binnen-buitenzwembad onder een baldakijn van lasergesneden bamboe.
44. **CERVO Mountain Resort, Zermatt (Design Hotels)**. https://designhotels.com/hotels/switzerland/zermatt/cervo-mountain-resort. Dreimeta gebruikt regionaal hout en Alpengraniet in aardetinten en vermijdt tartan en chaletclichés.
45. **Rediscovering circular luxury: a sustainable interior transformation in Verbier (MaterialDistrict)**. https://materialdistrict.com/article/rediscovering-circular-luxury-a-sustainable-interior-transformation-in-verbier/. Marianne Tiegen: stenen haard met antieke afwerking, keuken in gerecupereerde eik met betonnen werkbladen.
46. **W Verbier, Concrete Architectural Associates (Archilovers)**. https://archilovers.com/projects/136453/w-verbier.html. Hout en steen met moderne accenten; een haard van 6 m breed in de lobby als monumentaal brandpunt.
47. **Step into a winter wonderland at this snow-covered St Moritz chalet (Wallpaper)**. https://www.wallpaper.com/design-interiors/interior-design/st-moritz-chalet-molteni-and-c. Minimalistisch Sankt-Moritz-chalet met Molteni&C: strakke lijnen met een paar vertrouwde Alpine details.
48. **Dorothée Meilichzon designs Alpine hotel interiors (Dezeen, 2025)**. https://www.dezeen.com/2025/01/31/dorothee-meilichzon-alpine-hotel-ski-bed-heads/. Experimental Chalet Val d'Isère: kalkpleister met "skispoor"-textuur in de kleuren van pistes.
49. **Aurelio Spa, Lech am Arlberg (Klafs)**. https://www.klafs.com/commercial/references/detail/aurelio-spa-lech-am-arlberg-austria. Hout en steen geven de knusse chaletsfeer; het hotel voelt als een privéwoning.
50. **Inside the wellness-driven Alpine chalet on Sonnberg, Kitzbühel (Resident, 2025)**. https://resident.com/real-estate/2025/12/09/inside-the-wellness-driven-alpine-chalet-setting-a-new-standard-on-sonnberg-and-redefining-kitzbühel-luxury. Leefruimte in oud Tiroler hout, natuursteen en veel glas, met een volledige wellnessverdieping.
51. **ALM360, Kitzbühel (Archilovers)**. https://www.archilovers.com/projects/310305/alm360.html. Zichtbare spanten in oud hout lopen tussen een vrijstaande haard en grote panoramaramen.
52. **A gorgeous chalet in the Swiss Alps perfectly blends modern and rustic design (Dwell)**. https://dwell.com/article/a-gorgeous-chalet-in-the-swiss-alps-perfectly-blends-modern-and-rustic-design-2593ab4d. Pierre Yovanovitch wilde in Andermatt de codes van het Zwitserse chalet heruitvinden in plaats van kopiëren.
53. **Le Coucou hotel interiors by Pierre Yovanovitch (Dezeen, 2020)**. https://www.dezeen.com/2020/01/14/le-coucou-hotel-interiors-pierre-yovanovitch/. Licht hout overal met contrasterende kleuren van bordeaux tot oker en turkoois, en zwarte plafonds; ruim 140 maatwerkmeubels.
54. **Chalet Béranger, Noé Duchaufour-Lawrance (ArchDaily)**. https://www.archdaily.com/211640/chalet-beranger-noe-duchaufour-lawrance. Grijs sparrenhout, grijze Vals-steen rond de jacuzzi die een smaragdgroene gloed geeft, betonvloeren en Corian.
55. **Chalet Nê, A Work of Substance (Yatzer)**. https://www.yatzer.com/chalet-ne-work-of-substance. Rasterbalustrades en lantaarnachtige wandlampen in massief messing met papieren kap als hedendaagse detaillering.
56. **Inside a Swiss chalet where Linda Boronkay gives classic Alpine style a contemporary twist (Homes & Gardens)**. https://www.homesandgardens.com/decor/linda-boronkay-gives-classic-alpine-style-a-contemporary-twist. Het oorspronkelijke hout blijft decor, strakke lijnen en linnen, bouclé en glanzende tegels zorgen voor balans; dezelfde textuur overal maakt een ruimte zwaar.
57. **Emma Sims-Hilditch's Swiss Alps chalet (Homes & Gardens)**. https://www.homesandgardens.com/houses/emma-sims-hilditch-swiss-alps-chalet. Linnen, wol en fluweel geven diepte; kleuren licht contrasterend met warm grenen en terracotta; een "zeer Zwitsers groen" als accent.
58. **Tollgard Studio chalet in Klosters (Elle Decoration UK)**. https://www.elledecoration.co.uk/houses/a69674948/tollgard-studio-chalet-klosters/. Leder, wol en fluweel als traditionele chaletmaterialen, opnieuw vertaald in een moderne vormtaal.
59. **Annalisa Mauri chalet (Elle Decoration UK)**. https://www.elledecoration.co.uk/houses/a69739198/annalisa-mauri-chalet/. Haard in cortenstaal als middelpunt met diepgroene fluwelen gordijnen.
60. **Nicky Dobree chalet (Country & Town House)**. https://www.countryandtownhouse.com/interiors/nicky-dobree-chalet. Lokaal hout en steen, gelaagdheid om harde materialen te verzachten, leer op houten kastdeuren, monolithische stenen haard, haardsteen herhaald op het werkblad.
61. **Going off piste: how to embrace modern Alpine style (Country Life)**. https://countrylife.co.uk/interiors/going-off-piste-embrace-modern-alpine-style-169325. Grijs gewassen hout en ruw gezaagde steen met wol, kasjmier en imitatiebont; gelaagd licht met lampen, downlights, uplights, schilderij- en nisverlichting.
62. **How to give your home the ski chalet treatment (Country & Town House)**. https://www.countryandtownhouse.com/style/interiors/ski-chalet-aesthetic/. Warm en knus maar niet thematisch; strakke sofa met gerecupereerde salontafel en zwart metalen verlichting; niets te glad of synthetisch.
63. **Designing the perfect Alpine chalet (Savills)**. https://portfolio.savills.com/design/interiors/designing-the-perfect-alpine-chalet/. Zichtbaar hout blijft essentieel in Franse chalets, kopers willen twee seizoenen, slaapkamers groots maar knus, oud en nieuw mengen geeft permanentie.
64. **How to design the perfect ski chalet (Knight Frank)**. https://www.knightfrank.co.uk/theview/inspiration/how-to-design-the-perfect-ski-chalet. Skiroom, haard en vloerverwarming blijven klassiekers; het interieur moet het landschap aanvullen met grote glaspartijen.
65. **Top 10 must-have amenities in luxury ski chalets (Christie's International Real Estate)**. https://www.christiesrealestate.com/blog/top-10-must-have-amenities-in-luxury-ski-chalets/. Skiroom bereikbaar van buiten met ruime vakken, verwarming en laarzenwarmers; fitness, chef's kitchen, bar en wijnkelder.
66. **These ski rooms rival a resort (Mountain Living)**. https://www.mountainliving.com/?p=1212. Geventileerde lockers met metalen gaas, robuuste vloeren van steen tot gerecycleerd rubber, vloerverwarming onder tegels, laarzendrogers.
67. **Ski room design (OVO Network)**. https://ovonetwork.com/blog/?p=46594. Banken, ski- en snowboardrekken, laarzen- en handschoenwarmers, planken voor helmen en brillen, droogstangen voor kleding.
68. **Sauna design: the ultimate guide (Thermory)**. https://thermory.com/blog-and-news/designing-your-sauna-put-in-the-groundwork-and-reap-the-rewards/. Ideale saunahoogte 2100 tot 2300 mm met voldoende ruimte boven de bovenbank; thermo-espen als bankhout.
69. **Sauna ceiling and bench height: the Finnish rule of 230 (Haven of Heat)**. https://havenofheat.com/blogs/sauna-guides/sauna-ceiling-height-bench-height-the-finnish-rule-of-230. Ongeveer 107 tot 120 cm tussen bovenbank en plafond.
70. **Case study: starlit Turkish spa (WhyTile)**. https://whytile.com/guide/case-studies/residential/case-study-starlit-turkish-spa/. Gebogen banken en tongewelven in mozaïek, stuk voor stuk gezet om de rondingen te volgen.
71. **Massage table dimensions (Novak)**. https://novak-m.com/massage-table-dimensions/. Gangbare massagetafels zijn ongeveer 71 tot 76 cm breed en 185 cm lang, tot 205 tot 213 cm met hoofdsteun; geen formele norm.
72. **The glow within: why lighting is the home's finest accessory (Mountain Living)**. https://www.mountainliving.com/the-glow-within-why-lighting-is-the-homes-finest-accessory/. 2700 K als warme standaard, bergwoningen worden vaak onderbelicht, balken uplighten met wallwashers en LED-tape.
73. **Lighting designer Kiersten Hoiland (Luxe Source)**. https://luxesource.com/architecture-design/lighting-designer-kiersten-hoiland-chicago/. Het bereik 2200 tot 2700 K voor een gedimde, intieme avondgloed.
74. **Alpine style kitchen (Bora)**. https://www.bora.com/en-gb/guide/alpine-style-kitchen. Alpine keukens combineren geoliede of gerookte eik met matte lak, hout en steen, rustige kleuren en warm licht.
75. **A natural stone monolith with an Alpine twist (Bora)**. https://www.bora.com/kitchens/story/a-natural-stone-monolith-with-an-alpine-twist. Eiland met een schelpkalkblad van 18 cm dik met zichtbare breukrand aan drie zijden.
76. **Mont-d'Arbois, ski in/out, chalet with pool (Barnes Mont-Blanc)**. https://www.barnes-montblanc.com/en/luxury-real-estate/megeve-74120/mont-d-arbois/house-megeve-74120-4310. Typisch programma van een Mont d'Arbois-chalet: ski in/ski out, zwembad en wellness.
77. **Squaw: top-of-the-range chalet connected to the centre of Megève (Country Life International Property)**. https://www.countrylife.co.uk/international-property/sale/france/luxury-chalet-with-indoor-pool-megeve-french-alps/740505. Onderste niveau met skiroom en cinema, spa en binnenzwembad met tegenstroom.
78. **Andermatt penthouse by Pierre Yovanovitch (Yatzer)**. https://www.yatzer.com/andermatt-penthouse. Roestrood geschilderde shingles en een trapbalustrade geïnspireerd op landelijke weidehekken: traditie vertaald, niet gekopieerd.
79. **Expanded spa offering (Four Seasons Hotel Megève, Press Room, 2026)**. https://press.fourseasons.com/megeve/hotel-news/2026/expanded-spa-offering. De vernieuwde spa krijgt een sauna in natuurlijk hout met een zoutwand.
