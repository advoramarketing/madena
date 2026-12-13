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

## Huisstijl van de opdrachtgever (laatste ronde)

De opdrachtgever gaf deze afwerking op. Ze geldt voor alle beelden van de wandeling en staat boven de design bible waar die twee elkaar tegenspreken.

- Hout binnen in lichtgrijze tinten (vloeren, wanden, plafonds), met donkergrijs hout als tweede afwerking op vast meubilair: kasten, keukenfronten, deuren, wandpanelen.
- Wit Italiaans marmer met een groene adering ("groen gevlamd wit") voor steenvloeren, badkamers, wellness, haard en werkbladen. In het 3D-model zijn de steentexturen daarop aangepast: geen stippen meer, wel lange groene aders. Het woord "Algarve" uit het bericht is gelezen als de naam of de tint van die steen; welke steen het precies wordt, staat bij de punten ter bevestiging.
- Geen groene meubels, kussens of tapijten. Groen zit alleen in de afwerking (de adering van het marmer) en in planten. Meubels en stoffen blijven in de stijl van de eerdere referenties: gebroken wit bouclé, linnen, zand, taupe, warmgrijze wol en enkele stukken in cognac leer.
- Overal indirect licht: lichtlijnen in koven, achter panelen, onder meubels en in nissen. De kegellampen boven het keukeneiland zijn daarom geschrapt. Twee lusters zijn bewust gebleven (salon en eetkamer), omdat een bubbelluster in de referenties van de opdrachtgever zat. In slaapkamers en bibliotheek tekent het beeldmodel hier en daar een tafellamp met kap.
- Domotica: KNX met bedieningen van Basalte. In de beelden is dat te zien als kleine vlakke toetsen naast de deuren, zonder leesbaar merk.

## Ligging en buitenkant (laatste ronde)

- Het chalet is een bestaand huis in het centrum van Megève, aan de Chemin du Maz. De buitenkant blijft zoals ze is: sokkel in breuksteen, crèmekleurige pleister, daarboven donker hout met luiken en gesneden balustrades. Er komen geen terrassen bij.
- Op R+2 schuift de zuidwestgevel ter hoogte van de bibliotheek naar binnen. Zo ontstaat een groter, overdekt dakterras binnen de bestaande omtrek, bereikbaar via een schuifraam vanuit de bibliotheek. De diepte van die inspringing is op 2,0 m gezet: dat is een eigen aanname, geen maat van de opdrachtgever.
- De kerk van Megève (toren met uivormige spits) staat in het model op ongeveer 100 m van het huis, aan de tuinzijde, in zuidzuidwestelijke richting. Richting en afstand zijn geschat op basis van de luchtfoto en de foto van het kerkplein die de opdrachtgever doorstuurde, niet opgemeten. De toren is te zien vanaf het dakterras, uit de ramen aan de tuinzijde en vanuit de tuin. Een spar in de tuin is verplaatst omdat hij de toren afdekte.
- De luchtfoto, de foto van het kerkplein en de video's van de opdrachtgever zijn enkel bekeken. Ze zijn niet geüpload naar een beelddienst en staan niet in de repository.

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

- De beelden zijn sfeerbeelden: een interpretatie door een beeldmodel, geen exacte weergave. Standpunt, kamervorm, ramen, deuren en meubelopstelling volgen het 3D-model en dus het plan. Afwerking, decoratie, stoffen, kunst, planten en het uitzicht door de ramen zijn door het beeldmodel ingevuld en kunnen van ruimte tot ruimte licht verschillen.
- Elke ruimte is een rondkijkbeeld: 360 graden in de breedte en 154 graden in de hoogte. Recht omhoog en recht omlaag zijn afgesneden, omdat het beeldmodel een volledige bol niet betrouwbaar tekent. Je kijkt rond door te slepen en loopt naar een andere ruimte via een punt bij een deur, een trap of op de vloer. Vrij rondlopen tussen de standpunten kan niet: daarvoor is een echt 3D-model met die afwerking nodig.
- 42 standpunten: 3 buiten (steeg, kopgevel, tuin), 10 op RDC, 18 op R+1 en 11 op R+2. De wellness en het dakterras hebben er elk twee.
- Elk beeld is nagekeken op grove fouten (verzonnen of verdwenen ramen en deuren, verkeerde ruimte achter een opening, groene meubels, leesbare merknamen). De wellness (twee standpunten) en het gastentoilet op RDC zijn een tweede keer gemaakt, nadat de steen in het 3D-model was aangepast: in de eerste versie had de vloer stippen en was de adering grijs in plaats van groen. De keuken is ook een tweede keer gemaakt: in de eerste versie lag er achter het schuifraam een tuin op de begane grond, terwijl daar het overdekte dakterras van R+2 ligt.
- In de wasruimte tekende het beeldmodel een bestaande merknaam op de twee wasmachines. Die is met `tools/tour/retouch.py` weggewerkt. Het opschrift op de ski's en op het toestel in de technische ruimte is onleesbaar en is zo gebleven.
- De naad waar de linker- en de rechterrand van een rondkijkbeeld elkaar raken, is bij het omzetten bijgewerkt. Bij enkele ruimtes blijft daar een lichte overgang zichtbaar.
- Startkijkrichting: per standpunt met de hand gekozen op de controlebladen (`tools/tour/yaw0.json`), zodat je bij het binnenkomen het mooiste deel van de ruimte ziet en niet een muur. Waar dat helpt, kantelt de blik bij het binnenkomen licht omlaag (binnen, zodat vloer en meubels in beeld komen) of omhoog (buiten, zodat de hele gevel in beeld komt). In kleine kamers blijft een deel van de ruimte dichtbij: het standpunt ligt daar noodgedwongen dicht bij bed of wand.
- De wandeling begint buiten aan de tuinzijde, met de gevel en de balkons in beeld, en gaat dan langs de kopgevel (met de kerktoren) naar de voordeur aan de Chemin du Maz.
- Bovenaanzicht per verdieping: drie beelden waarin de verdieping zonder dak en plafond van recht boven te zien is, opnieuw gemaakt in de nieuwe afwerking en met het ingesprongen dakterras op R+2. Ze komen uit een doorsnede van het 3D-model, dus de indeling volgt het plan. Elke ruimte heeft er een klikpunt met een korte naam. In het bovenaanzicht van R+2 neigden een fauteuil en de zetel van de bibliotheek naar olijfgroen: die tint is in het beeld bijgestuurd naar taupe.
- Telefoon: de wandeling werkt staand en liggend. De gedraaide weergave van de vroegere vlakke beelden is niet meer nodig, omdat je nu zelf rondkijkt.
- Looppunten: berekend uit de deur- en trapposities in het 3D-model en daarna nagekeken op controlebladen. Enkele verbindingen zijn bij benadering geplaatst: van buiten naar terras en voordeur, en de trap tussen de verdiepingen (het punt staat op de trap of de doorgang die in beeld is). Waar een deur niet in beeld is, bereik je de ruimte via de pijlen, de plattegrond of de ruimtelijst. Elke ruimte is bereikbaar.
- Bewegende beelden (korte filmpjes per ruimte) zijn niet gemaakt: dat kost merkbaar meer credits en is aan de opdrachtgever om te beslissen.

## Te bevestigen door de opdrachtgever

1. Dakhelling (nu 50%) en dakbedekking (nu lauzes): het PLU van Megève en de wens van de klant bepalen dit.
2. De lezing van de lange trap tussen beide volumes als overdekte buitentrap.
3. Terreinpeilen rondom (NE op ±0,00, terras SO op +1,05) en de inplanting op het perceel.
4. Gevelmaterialen: hoogte van de stenen sokkel en de soort gevelhout.
5. Diepte van het zwembad en de inrichting van de wellness (sauna met infrarood, hammam, douche).
6. Diepte van de inspringing bij de bibliotheek op R+2 (nu 2,0 m) en de breedte van het schuifraam naar het dakterras.
7. De steen: wit Italiaans marmer met groene adering is zo gelezen uit het bericht. Welke steen het precies is (en wat "Algarve" daarin betekent) bepaalt de tint en de tekening van de aders.
8. Plaats van de kerktoren ten opzichte van het huis (nu geschat op ongeveer 100 m, in zuidzuidwestelijke richting).
9. De twee lusters (salon en eetkamer) en de tafellampen in de slaapkamers: houden, of ook daar alleen indirect licht.
10. Of beelden uit de eigen video's van de opdrachtgever als referentie naar de beelddienst mogen. Tot nu toe is dat niet gebeurd.
