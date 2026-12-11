# Aannames en keuzes

Elke keuze die niet rechtstreeks uit de plannen volgt, staat hier. De plannen zijn "plans de principe": het model is een ontwerpvisualisatie, geen uitvoeringsplan. Onderaan staat een lijst van punten die de opdrachtgever best bevestigt.

## Project en werkwijze

- **Projectmap.** De repository bevat een ander project (een Next.js-website). Het chalet staat volledig in de submap `chalet-megeve/`, zodat niets van de bestaande site verandert.
- **Externe diensten.** Het plan-PDF blijft lokaal en is nergens naartoe gestuurd. Voor de fotorealistische wandeling zijn, op vraag van de opdrachtgever, enkel eigen voorbeelden uit het 3D-model (zonder adres of persoonsgegevens) naar Higgsfield gestuurd, via het account van de opdrachtgever. Dat was nodig voor de opdracht. Die voorbeelden staan ook in `export/bron/` in de repository.
- **Geen beschermde beelden of modellen.** In het 3D-model zijn alle meubels, materialen en texturen procedureel gemaakt. De fotorealistische beelden zijn gegenereerd uit eigen voorbeelden, zonder foto's van derden als invoer. Referenties staan als tekstbronnen in de design bible.

## Plannen en geometrie

- Muren, openingen, trappen, balkons, zwembad en dakomtrek komen uit de vectoren van de PDF (zie `NOTES/plan-analyse.md`).
- Vloerpakket 0,30 m tussen afgewerkte vloer en plafond eronder.
- Raamhoogtes en borstweringen volgen de ramenlijst. Binnendeuren 210 cm (RDC 202 cm) zoals op het plan. Deuren zonder code: 210 cm.
- De voordeur Fe-19 hangt in de diepe doorgang bovenaan de portiektrap, op de lijn van de getekende deurboog.
- Kleine restzones in dagkanten en spleten (minder dan 0,25 m²) zijn geen ruimte; de vloer loopt er gewoon door.
- De gesloten ruimte van 3,2 m² naast de lift op het RDC (geen deur, geen label) is een technische schacht. Op R+2 is de smalle strook naast de lift ook een schacht.
- Open ruimtes zonder muur (salon en eetkamer, keuken, bibliotheek en circulatie) zijn voor de zones en de infopanelen gescheiden door een denkbeeldige lijn; in 3D blijven ze open.

## Peilen en terrein

- Peilen volgens de peilsymbolen (zie `NOTES/niveaus.md`).
- Terrein NE op ±0,00 (voordeurtrap van 7 treden, schuifpui fitness op +0,11, technische deur met borstwering -30).
- Terrein SO links op ±0,00 (skideur), terras SO rechts op +1,05 (wellness en onderkant buitentrap).
- Het terrein rondom is een zachte helling naar het zuidwesten met droge stenen keermuurtjes; het perceel zelf staat niet in het dossier.
- **Overdekte buitentrap.** De lange trap tussen beide volumes is onverwarmd (geen isolatie aan de trapzijde) en loopt van het terras op +1,05 naar Dgt 3. Hij is overdekt met een plat dak op ongeveer +6,0 en heeft onderaan een bordes op terraspeil.

## Dak (interpretatie)

- Twee zadeldaken, nok evenwijdig aan de lange gevels zoals de stippellijnen op R+2 tonen.
- **Helling 50% (26,6 graden).** De design bible noemt 50 tot 70% voor Megève; 50% houdt de massa rustig en geeft toch een hoge kathedraalruimte (nok 9,92 m boven ±0,00 links en 11,30 m rechts).
- Muurplaat 2,50 m boven de afgewerkte vloer van R+2 aan de NE-gevel; aan de SO-gevel iets hoger door de nok die niet exact in het midden ligt.
- Oversteken zoals getekend: 0,7 m NE, 1,1 tot 1,3 m SO (boven de balkons, wat de regel van Megève volgt dat balkons onder het overstek liggen), kopgevels 0,4 tot 0,9 m.
- Dakbedekking: lauzes (natuursteenplaten) in grijze en roestbruine tinten, met vier dakvensters zoals getekend.
- Op R+2 zijn de plafonds open tot onder het dak, met zichtbare spanten, gordingen en een gepleisterd of houten dakbeschot.

## Gevels (interpretatie)

- Stenen sokkel in breuksteen tot ongeveer 1,0 m boven het terrein van het RDC, daarboven gevelbekleding in verweerd lariks (verticale planken met latten), zoals de design bible voorschrijft voor Megève.
- Volume NO: het RDC in steen (het ligt half in de helling), daarboven hout.
- Ramen en deuren in donker geolied eiken of lariks met dunne profielen; diepe dagkanten.
- Houten luiken op de gewone ramen (niet op de grote glaspuien), uitgevoerd als vlakke, gepatineerde paneelluiken.
- Balkons met massieve houten borstwering met eenvoudig uitgezaagde planken (geen kitsch), op houten consoles.
- Schoorsteen van de salonhaard in steen, door het lage dak.

## Inrichting en materialen

- Stijl, palet en materialen volgens `NOTES/design-bible.md`.
- Zwembad: kuip volgens de plaat op het plan (17,81 m²), diepte 1,40 m aangenomen, waterlijn 12 cm onder de rand.
- Sauna en infraroodcabine en hammam volgens de cabines die op het plan getekend zijn; inrichting naar de design bible.
- Bedmaten zoals getekend (180, 160 en 200 x 200 cm).

## Luxe-upgrade interieur (referenties van de opdrachtgever)

- Op basis van het Pinterest-bord "Chalet de luxe Megève" en de bronnen in `NOTES/referenties.md`: oud hout op de wanden met ledlijnen, onyx en calacatta, verlichte steen- en zoutwanden, bouclé-fauteuils, schapenvachten, boomstamtafels, zwart-witfoto's van bergen, bubbelluster en een sterrenhemel in de massageruimte. Alles is zelf gemodelleerd; de beelden dienen enkel als inspiratie.
- Gasten-WC's: wanden in calacatta, plafond in oud hout. De WC op het RDC krijgt een verlichte onyxwand achter de fontein en een wand in oud hout.
- Badkamers en gangen: plafond in oud hout in plaats van pleisterwerk, voor een warmer geheel.
- Alle andere WC's (R+1 en de gasten-WC op R+2): boven het inbouwreservoir een plankje in travertijn met een takje in een vaas en een verlichte strook onyx tot bijna aan het plafond.
- Bijkeuken: eiken fronten met een blad in marmer in plaats van rvs, met een tweede plafondspot. Het professionele fornuis blijft.
- Houten oppervlakken: fijne, bijna evenwijdige jaarringen met een zachte vlam (vroeger een golvend patroon dat op multiplex leek).

## Technische ingrepen in het plan

- In de traphallen staan op het plan dunne muurstukken die in de trapopening vallen (tekenresten rond de doorgang bij Fe-19). Die worden binnen de trapopening weggesneden, anders kan je de trap niet op.
- Daardoor verdween het dunne muurtje dat de gasten-WC op R+2 van de trapkoker scheidt. Dat muurtje is opnieuw toegevoegd (van -3,62 tot -5,32 in de lengte van de gang).
- WC_5: het toilet staat tegen de oostmuur, zodat de deur vrij opendraait.

## Licht en beeld

- Tonemapping Khronos PBR Neutral in plaats van AgX: de materiaalkleuren blijven trouw en het interieur oogt warm, zoals in de referentiefoto's.
- Binnen en buiten krijgen elk een eigen belichting en omgevingssterkte. Binnen brandt het hemelslicht (dat geen muren kent) grotendeels uit, anders kleurt de paarse schemer de kamers roze.
- Bloom wordt opgeteld in plaats van met 'screen' gemengd (dat gaf roze kringen rond lampen) en reageert enkel op echt felle bronnen.
- Spiegels tonen de omgeving op volle sterkte, ook al is de omgevingssterkte binnen gedempt.
- Elke kamer heeft een eigen lichtsonde (kubusopname). Die wordt een halve seconde na het binnenkomen nog eens opgenomen, zodat de lampen van de kamer zeker meetellen. Zonder die tweede opname bleven spiegels soms zwart. De sonde kijkt nu ook tot aan de hemelbol (6 km): eerst stopte ze op 400 m, waardoor de ramen in de opname zwart waren en spiegels een donker gat toonden.
- Overdag branden de binnenlampen zacht mee (40 procent, buitenlampen uit). Zonder echte lichtweerkaatsing via de ramen zagen de kamers er overdag donker en grijs uit, en de dagstand is de stand waarmee de rondleiding opent. Warm lamplicht als aanvulling op het daglicht past ook bij de referentiebeelden van luxe chalets.
- Een glanzend vlak vlak bij een lamp gaf soms een piek boven het bereik van de beeldbuffer. Dat maakte het hele beeld zwart. Elke shader begrenst nu zijn uitvoer.
- Kleine ruimtes (WC's, bergingen) toont de rondleiding eerst van net buiten de deur, door de opening, zoals een vastgoedfoto. Het tweede beeld staat binnen.
- Marmer en onyx zijn procedureel: lange, vloeiende aders die komen en gaan, geen foto's.

## Fotorealistische wandeling

- De beelden zijn sfeerbeelden: een interpretatie door een beeldmodel, geen exacte weergave. Standpunt, kamervorm, ramen, deuren en meubelopstelling volgen het 3D-model en dus het plan. Afwerking, decoratie, stoffen, kunst, planten en het uitzicht door de ramen zijn door het beeldmodel ingevuld en kunnen van beeld tot beeld licht verschillen, ook tussen twee standpunten van dezelfde ruimte.
- Elk beeld is nagekeken op grove fouten (verzonnen of verdwenen ramen en deuren, verkeerde ruimte achter een opening). Twee beelden zijn daarom opnieuw gemaakt: wellness (er stond een sauna in de doorgang naar de inkom) en badkamer 3 (een zwart schuin paneel in de douche).
- De wandeling toont vaste standpunten, geen vrije beweging: 40 ruimtes, waarvan 13 met twee of meer standpunten. De overgang tussen beelden is een zachte overvloeier met een lichte camerabeweging. Die beweging is na de opmerking dat alles te dichtbij aanvoelde kleiner gemaakt, zodat er minder van het beeld wegvalt.
- Bovenaanzicht per verdieping: drie extra beelden waarin de verdieping zonder dak en plafond van recht boven te zien is. Ze zijn gemaakt uit een doorsnede van het 3D-model, dus de indeling volgt het plan; de afwerking is door het beeldmodel ingevuld. Elke ruimte heeft er een klikpunt met een korte naam (bijvoorbeeld Kamer 3, Bad 3, Overloop). De posities zijn berekend uit de plattegrond en twee zijn met de hand verlegd (zwembad en bed van de mastersuite). De dakverdieping en de buitenaanleg rond het gebouw in deze beelden zijn sfeer, geen ontwerp.
- Telefoon rechtop: het beeld is liggend (16:9). Rechtop zou maar ongeveer een kwart van elk beeld zichtbaar zijn, wat het gevoel van te dichtbij versterkt. Daarom toont de wandeling zich op een telefoon standaard een kwartslag gedraaid en kantelt de kijker het toestel. Dit is een eigen keuze, niet gevraagd door de opdrachtgever; ze is met een knop om te schakelen naar staand.
- Klikpunten: 49 in de ruimtes en 37 in de bovenaanzichten. Ze zijn berekend uit de deurposities in het 3D-model en daarna met de hand nagekeken en bijgestuurd op controlebladen. Waar een deur niet in beeld is, bereik je de ruimte via de pijlen, de plattegrond of de ruimtelijst. Een klikpunt dat op een smal of laag scherm onder de titel, de tekst of de miniaturen zou vallen, wordt verborgen: dezelfde ruimte staat dan bij de knoppen onder de tekst. Elke ruimte is bereikbaar.
- Enkele verbindingen zijn bij benadering geplaatst: van buiten naar terras en voordeur, en de trap tussen de verdiepingen (het punt staat op de trap of de doorgang die in beeld is).
- Kleine ruimtes zonder eigen bruikbaar standpunt in het 3D-model kregen een enkel beeld.
- Bewegende beelden (korte filmpjes per ruimte) zijn niet gemaakt: dat kost merkbaar meer credits en is aan de opdrachtgever om te beslissen.

## Te bevestigen door de opdrachtgever

1. Dakhelling (nu 50%) en dakbedekking (nu lauzes): het PLU van Megève en de wens van de klant bepalen dit.
2. De lezing van de lange trap tussen beide volumes als overdekte buitentrap.
3. Terreinpeilen rondom (NE op ±0,00, terras SO op +1,05) en de inplanting op het perceel.
4. Gevelmaterialen: hoogte van de stenen sokkel en de soort gevelhout.
5. Diepte van het zwembad en de inrichting van de wellness (sauna met infrarood, hammam, douche).
