# Gedeeld materiaal- en kleurpalet

Eén palet voor het hele chalet, zodat de 3D-implementatie de materialen kan delen. Elke ruimtefiche verwijst naar deze namen (in `code`-letters, bv. `eik-vloer`). Kleuren zijn sRGB-hex, op te bouwen met `new Color('#...')` zoals de design bible voorschrijft (hoofdstuk 0). Roughness en metalness gaan uit van `MeshStandardMaterial`; waar sheen, clearcoat of transmission staat, is `MeshPhysicalMaterial` nodig. De kolom "Bijbel" verwijst naar de code in `NOTES/design-bible.md` (hoofdstuk 2). De kolom "Textuur" noemt de procedurele generator in `src/materials/textures.ts` die het best past.

Samen 32 materialen. Variaties (een donkerdere plank, een sleetrand op leer) maak je met een noise-seed per object, niet met een nieuw materiaal (bible 6.7).

## 1. Materialen

### Hout (8)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `eik-vloer` | Geoliede eik naturel, brede planken 20/25/30 cm | H-L1 | `#C8B08A` | 0,60 | 0 | clearcoat 0,05 | `planks()` | Vloer van alle slaapkamers, gangen R+1, salon, eetkamer, keuken, circulatie R+2, fitness (stretchzone); eiken plinten; vensterbanken |
| `eik-gerookt` | Gerookte eik middel, vlakke fronten met verticale nerf | H-M1 | `#8A6A4A` | 0,55 | 0 | clearcoat 0,05 | `planks()` | Binnendeuren en kozijnen, keukenfronten, eettafel, trapleuningen en treden, kasten, visgraatvloer bibliotheek |
| `noten` | Geborsteld notenhout | H-M3 | `#6E4E37` | 0,50 | 0 | clearcoat 0,10 | `planks()` (fijne nerf) | Nachtkastjes, bureaus, wastafelmeubels, kleine meubels, ladders |
| `spar-oud` | Honingkleurig oud sparrenhout, horizontale planken | H-M4 | `#9C7448` | 0,85 | 0 | sterke normal, AO in naden | `oldWood('#9c7448')` | Dakbeschot tussen de spanten op R+2, plafonds van de slaapkamers, wandbekleding salon en skiroom |
| `vieux-bois` | Vieux bois zonverbrand bruin, 3 tot 5 tinten per wand | H-D1 | `#5A4130` | 0,86 | 0 | randen lichter (edge wear) | `oldWood('#5a4130')` | Accentwanden, hoofdeinden, zitbanken, open schappen, lockers |
| `balk-oud` | Handbehakte balken en spanten, oud eik of spar | H-D3 | `#3F2E22` | 0,78 | 0 | kopse kant `#2E2119`, disselrelief 2 tot 5 mm | `oldWood('#3f2e22')` | Spanten, gordingen, nokbalk, plafondbalken RDC, haardlijst |
| `espen-thermo` | Thermo-espen, smalle gladde latten | H-L4 | `#C49A6C` | 0,80 | 0 | geen specular-hotspots | `saunaWood()` | Sauna en infraroodcabine, lattenplafond wellness en skiroom, ligbedden spa |
| `lariks-buiten` | Verweerd lariks, zilvergrijs tot bruin | H-D5 | `#6F675D` | 0,90 | 0 | onderkant planken donkerder | `larchCladding()` / `planks()` | Balkon- en terrasvloeren, balustrades, privacyschermen, buitenmeubels, plafond onder het overstek |

### Steen (6)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `bourgogne` | Pierre de Bourgogne vieilli, opus romain (20 tot 60 cm), 15 tot 20 % tegels in `#C2B49A` | S-1 | `#D8CDB8` | 0,68 | 0 | randen r 3 mm | `stoneTiles()` | Inkomhal, gang Dgt 1, gastentoilet RDC, wasruimte, portiek binnenkant, stenen plinten |
| `travertin` | Travertin classico, gezoet en gevuld, 60 x 60 en 40 x 80 | S-3 | `#D9C9AE` | 0,50 | 0 | gevulde poriën lichter | `stoneTiles({veins})` | Badkamers, omloop zwembad, wellness, massage-wastafel, wastafelbladen |
| `graniet` | Lokaal grijs graniet, leathered of gevlamd | S-5 | `#8E8B86` | 0,78 | 0 | nat: 0,35 | `stoneTiles()` | Keukenwerkblad en eiland, haardplaat, natte zone skiroom, bijkeukenvloer, terrastegels, traptreden buiten |
| `lauze` | Gestapelde lauze (schist), breukrand | S-7 | `#5E5F5C` | 0,90 | 0 | nat 0,30; variatie tot `#6C6A64` | `lauze()` / `rubbleStone()` | Haardmassief salon, accentwand wellness, keermuurtjes en vuurschaalrand buiten, dak |
| `kwartsiet` | Groengrijze kwartsiet (Vals-type) | S-9 | `#6D6E69` | 0,55 | 0 | nat 0,25, onder water blauwgroene zweem | `stoneTiles()` | Zwembadkuip en -rand, jacuzzi, hammambank, douchevloeren |
| `marmer-warm` | Warm marmer (Crema/Breccia-type), slabs book-matched | S-11 | `#E3D6C2` | 0,20 | 0 | clearcoat 0,30 | `marble()` | Masterbadkamer, haardomlijsting bibliotheek, wastafel gastentoilet R+2 |

### Pleister (2)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `kalk` | Kalkpleister gebroken wit, wolkige albedo ±3 % | P-1 | `#EDE6DA` | 0,95 | 0 | normal 0,15 | `limePlaster()` | Alle pleisterwanden en vlakke plafonds van het huis (één pleister, één tint) |
| `tadelakt` | Tadelakt greige | P-4 | `#BDB09C` | 0,40 | 0 | clearcoat 0,20 | `limePlaster('#bdb09c')` | Hammam, douchewanden, wanden van de WC's, achterwand wasruimte |

### Textiel (7)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `wol-creme` | Crème wol, ook als bouclé (sterkere normal) | T-1 / T-4 | `#EFE7D8` | 0,95 | 0 | sheen 0,8, sheenRoughness 0,7 | `boucle()` / `weave()` | Sofa's, fauteuils, poefs, plaids, grote vloerkleden, bedspreien |
| `linnen-ecru` | Ecru linnen en linnen-wol | T-3 | `#E2D8C3` | 0,88 | 0 | sheen 0,35, sheenRoughness 0,6 | `weave()` | Gordijnen (plafond tot vloer), beddengoed, hoofdeinden, lampenkappen, handdoeken, tafellinnen, doeken van schilderijen |
| `wol-kameel` | Kameelkleurige wol | T-5 | `#C2A782` | 0,95 | 0 | sheen 0,6 | `weave()` | Plaids, kussens, wandkleden, gestoffeerde stoelen |
| `wol-taupe` | Taupe wol, handgeknoopt | T-6 | `#8C7B6B` | 0,95 | 0 | sheen 0,6 | `rug('#8c7b6b','#7a6a5b')` | Vloerkleden, lopers, bekleding van banken in de spa |
| `wol-grafiet` | Grafietgrijze wol | T-7 | `#3C3B3A` | 0,95 | 0 | sheen 0,7, sheenColor `#7A7672` | `weave()` | Plaids, kussens, matten; variant zonder sheen en roughness 0,9 voor rubbertegels (fitness, skiroom) |
| `schapenvacht` | Schapenvacht, hoogstens één per zone | T-8 | `#F1EBDD` | 1,0 | 0 | sheen 1,0, shell-fur of displacement | `boucle()` (grof) | Eén vacht per ruimte, op een stoel, bank of naast het bed |
| `fluweel-accent` | Fluweel in de accentkleur van de ruimte (tabel 2) | A-1 tot A-7 | standaard `#2F4A3A` | 0,80 | 0 | sheen 1,0, sheenRoughness 0,4 | `weave()` (fijn) | Eén kussen, gordijn of bekleding per ruimte; kleur per fiche |

### Leer (2)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `leer-cognac` | Cognacleer, armleuning 10 % lichter | L-1 | `#9A5B2E` | 0,50 | 0 | clearcoat 0,15, clearcoatRoughness 0,4 | `leather('#9a5b2e')` | Clubfauteuils, eetstoelen (zitting), lusjes aan lockers, grepen, bureau-inleg |
| `leer-tabak` | Tabaksleer | L-2 | `#6B4528` | 0,50 | 0 | clearcoat 0,10 | `leather('#6b4528')` | Barkrukken, bibliotheek, beklede kastdeuren master, riemen, boekbanden |

### Metaal (4)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `brons` | Gepatineerd brons, donkerder in holtes | M-1 | `#6E5236` | 0,50 | 1,0 | | geen | Al het deur- en kastbeslag (kruk op H 105, rozet Ø 5,5), kranen, handdoekstangen, haken, trapleuningdragers |
| `messing` | Gesatineerd messing | M-2 | `#B08D57` | 0,35 | 1,0 | anisotropy 0,3 indien gebruikt | geen | Lampen (kroonluchters, wandlampen, leeslampen), ladderstang, schilderijverlichting, kleine randen |
| `staal-zwart` | Zwart gepatineerd staal | M-4 | `#2B2A28` | 0,60 | 0,85 | | geen | Haardkap en -omlijsting, trapbomen, balustrade-staven binnen, meubelonderstellen, buitenlantaarns, vuurschaal |
| `rvs` | Geborsteld roestvrij staal (achterkeuken) | [VK] | `#B5B3AE` | 0,35 | 1,0 | geborstelde richting | geen | Werkbladen en apparaten bijkeuken, koel- en vriescel, zwembadladder, technische ruimte |

### Overige (3)

| Naam | Omschrijving | Bijbel | Hex | Roughness | Metalness | Extra | Textuur | Gebruik |
|---|---|---|---|---|---|---|---|---|
| `keramiek` | Geglazuurd gres en porselein, crème | [VK] | `#E9E3D6` | 0,30 | 0 | clearcoat 0,3; tint via accenttabel voor vazen en servies | `stoneTiles()` (zellige 10 x 10) | Toiletten, wastafels, zellige in wasruimte en bijkeuken, vazen, schalen, servies |
| `glas` | Helder glas | [VK] | `#FFFFFF` | 0,02 | 0 | transmission 1, ior 1,5, thickness 0,8 cm; variant mat: roughness 0,3, transmission 0,6 (lampbollen); variant spiegel: metalness 1, roughness 0,03, kleur `#D8D6D0` | geen | Ramen, douchewanden, saunawand, vitrines, lampbollen, spiegels |
| `water` | Zwembad- en jacuzziwater | 2.11 | `#FFFFFF` | 0,05 | 0 | transmission 1, ior 1,33, attenuationColor `#5E7F7A`, golf-normal | geen | Binnenzwembad, buitenjacuzzi |

## 2. Accentkleuren (tint, geen apart materiaal)

Eén accent per ruimte, samen hoogstens 3 % van het zichtbare oppervlak (bible 1.3). Toegepast op `fluweel-accent`, `keramiek`, een kussen in `wol-kameel`-structuur of een boekband.

| Accent | Bijbel | Hex | Gebruikt in |
|---|---|---|---|
| Bordeaux | A-1 | `#5E1F24` | Eetkamer, masterslaapkamer, masterbadkamer, toilet 5 |
| Ossenbloed | A-2 | `#6B2326` | Bibliotheekhoek (kussens, plaid, boekbanden), gastentoilet R+2 |
| Bosgroen | A-3 | `#2F4A3A` | Bibliotheekhoek (gordijnen, fauteuils), slaapkamer 1, toilet 1, balkon R+2-B |
| Salie | A-4 | `#7C8466` | Wellness, massage, loggia, badkamer 1 |
| Oker | A-5 | `#B9893A` | Inkomhal, gang Dgt 1, gastentoilet RDC, salon, balkon R+2-A, skiroom, slaapkamer 3, badkamer 3, toilet 3, terras |
| Inktblauw | A-6 | `#1F2B3D` | Fitness, slaapkamer 2, badkamer 2, toilet 2, balkon R+1-A, gang Dgt 3, circulatie R+2 |
| Stoffig terracotta | A-7 | `#A86B4F` | Keuken, wasruimte, slaapkamer 4, badkamer 4, toilet 4, handdoeken wellness en terras |

## 3. Licht- en natuurkleuren (geen materialen)

| Wat | Hex | Gebruik |
|---|---|---|
| Lichtkleur 2200 K | `#FFC07F` | Spa, massage, buiten, nachtlampjes (praktische renderkleur, bible 5.2) |
| Lichtkleur 2400 K | `#FFC98F` | Slaapkamers, koven, bibliotheek |
| Lichtkleur 2700 K | `#FFD2A1` | Woonruimtes, keuken, functionele ruimtes |
| Vuurgloed (emissive blokken) | `#FF9A3C` | Haard salon, vuurschaal terras |
| Vlam (pointlight-kleur) | `#FFA34F` | Haardvuur en kaarsen |
| Roetige haardbinnenkant | `#141210` | Roughness 1 |
| Spar (naalden) | `#1E3326` | Takken in vazen, kleine sparren in bakken |
| Lariks winter, berkentak | `#6A5848` | Takken in vazen |
| Sneeuw in zon / schaduw | `#F4F6F8` / `#C9D3DE` | Buitenrenders |

## 4. Vaste combinaties (zodat het één huis blijft)

- **Vloeren**: `eik-vloer` in alle woon- en slaapruimtes en gangen van R+1 en R+2; `bourgogne` op het RDC (inkom, gang, toilet, wasruimte); `travertin` in badkamers en wellness; `graniet` in natte en technische zones en buiten; één uitzondering met karakter: visgraat in `eik-gerookt` in de bibliotheekhoek.
- **Wanden**: overal dezelfde `kalk`; per ruimte hoogstens één houtwand in `vieux-bois` of `spar-oud`; natte wanden in `tadelakt` of `travertin`.
- **Plafonds**: R+2 open dak met spanten in `balk-oud` en dakbeschot in `spar-oud`; R+1 slaapkamers `spar-oud` planken 15 tot 20 cm (vlak, de vrije hoogte is beperkt); badkamers en RDC `kalk`, RDC links met balken in `balk-oud`.
- **Plinten**: `eik-vloer` H 10 x 1,8 op pleister; `bourgogne` of `travertin` H 8 in steenruimtes; schaduwnaad 10 mm tegen houtwanden; schaduwnaad 15 mm tussen wand en plafond, geen kroonlijsten.
- **Schrijnwerk**: deuren `eik-gerookt` met verticale nerf, kozijn 7 cm zichtbaar; beslag overal `brons`; lampen overal `messing` met `linnen-ecru` kappen of `glas` mat.
- **Gordijnen**: `linnen-ecru` (linnen-wol) van plafond tot vloer, wave-plooi, volheid 2,3, 3 tot 5 cm break in slaapkamers, 1 tot 2 cm kiss in woonruimtes.
- **Textielfamilie**: `wol-creme`, `linnen-ecru`, `wol-kameel`, `wol-taupe`, `wol-grafiet` plus één accent; hoogstens één `schapenvacht` per zone.
- **Licht**: 2700 K in woonruimtes en functionele ruimtes, 2400 K in slaapkamers en bibliotheek, 2200 K in spa, massage en buiten; dim-to-warm; nooit meer dan 2700 K.
