# Technische onderbouwing: fotorealistische visualisatie en walkthrough Chalet Megève

Versie 1, 11 december 2026. Stack: three.js r187 (`three@0.187.0`, staat al in `package.json`), Vite, TypeScript. Geometrie, meubels en texturen worden procedureel gegenereerd uit de JSON-bouwspecificatie. Het gebouw: 3 verdiepingen, split-level, ca. 23 x 10 m, ongeveer 50 ruimtes, binnenzwembad, haarden.

> **Hoe dit document tot stand kwam (eerlijkheidsnoot).** WebSearch werkte. WebFetch kon threejs.org en discourse.threejs.org niet openen (netwerkbeperking van de bouwomgeving), dus wat over die pagina's gezegd wordt, steunt op zoekresultaten en samenvattingen. Waar het ertoe deed, heb ik het nagekeken in de broncode van three r187 in `node_modules/three` en de officiële examples via raw.githubusercontent.com, en met eigen metingen in headless Chrome 158 met SwiftShader (sectie M, gemerkt als [M1] tot [M6]). Externe bronnen staan genummerd achteraan als [n]. Er is geen code van derden overgenomen, enkel uitleg, parameters en links.

## Samenvatting

1. **Renderer:** `WebGLRenderer` (niet `WebGPURenderer`) als productiebasis, met een herzieningspunt na het prototype van één verdieping (zie 0.1).
2. **Tone mapping:** AgX als standaard, Khronos Neutral als "materiaalmodus". Lichten in fysieke eenheden (lumen, lux, nits) met **pre-exposure** per scenario (dag, schemering, nacht).
3. **Globale verlichting:** de nieuwe `LightProbeGridWebGL` (r18x) als kern: GPU-bake van irradiance-probes bij het laden, één grid per ruimte om lichtlekken door muren te vermijden. In onze test: 150 probes met 1 bounce in 1,1 s, zelfs op een CPU-rasterizer [M3].
4. **Lampen:** vaste licht-pool (bijv. 8 point, 4 spot) die per ruimte herbezet wordt; de rest van de lampen zit enkel in de gebakken probes en in emissive armaturen.
5. **AO:** N8AO (half-res) op laptop en desktop, plus procedurele AO (hoek-AO, contactschaduw-decals) die overal werkt, ook op telefoons.
6. **Post:** pmndrs `postprocessing` (samengevoegde effecten) met AgX, subtiele bloom op HDR-drempel en SMAA. Terugvaloptie: three's `EffectComposer` met `GTAOPass` en `OutputPass` (geverifieerd in headless [M2]).
7. **Navigatie:** 2D-loopzones met hoogteveld per verdieping (trappen als hellende zones), cirkel-tegen-segment-collision, hotspots met analytische raycast, vloeiende overgangen; poppenhuis via verbergen van bovenverdiepingen en een globale clipping plane.
8. **Capture:** Playwright met systeem-Chrome en SwiftShader werkt in deze omgeving (WebGL2, 8192 px max textuur, MSAA 4) [M1]; een eenvoudige testscène kostte 0,3 tot 1,6 s per 1080p-frame [M2], dus reken voor de volledige scène op 1 tot 5 s per frame.

---

## 0. Uitgangspunten

### 0.1 Renderer: WebGLRenderer, met een WebGPU-herzieningspunt

**Keuze: `WebGLRenderer`.** Redenen:

- Het ecosysteem dat we nodig hebben is WebGL: N8AO, pmndrs `postprocessing`, `Reflector`, `Sky`, `onBeforeCompile`-uitbreidingen op standaardmaterialen.
- De volledige keten (render, probe-bake, compositing, capture) is in deze omgeving getest met headless Chrome [M1] tot [M3].
- De GI-bouwsteen bestaat voor beide renderers: `LightProbeGridWebGL` naast `LightProbeGrid` [14].

**Waarom WebGPU toch op de radar staat.** In r187 heeft `WebGPURenderer` (ook met zijn WebGL2-backend) drie dingen die precies onze pijnpunten raken:

- **Light linking per materiaal:** `material.lightsNode = lights([...])`. Lampen van ruimte A belichten dan enkel de materialen van ruimte A, dus geen lekken door muren. Getest in headless met de WebGL2-backend [M5].
- **Veel lampen zonder herbouw van shaders:** `ClusteredLighting` (Forward+) en `DynamicLighting`.
- **Ingebouwde lightmap-bake:** `LightMapper`, plus TSL-nodes voor SSGI, SSR, TRAA en GTAO.

Nadelen: geen `onBeforeCompile` (wel TSL), N8AO en pmndrs werken er niet mee, en bij echte WebGPU in headless gaf `page.screenshot` een wit beeld [M5].

**Herzieningspunt:** na het prototype van verdieping 0. Als lichtlekken of het aantal lampen daar een blokkade blijken, migreren we vóór de materiaalbibliotheek groot wordt. Daarom houden we geometrie, de spec-parser en de textuurgeneratie renderer-agnostisch (pure `BufferGeometry`, `DataTexture` of canvas). Enkel materialen en post zijn renderer-specifiek.

### 0.2 Architectuur in het kort

`spec.json` → parser met types → generatoren (muren, vloeren, trappen, ramen, meubels) in een Web Worker → per verdieping en per ruimte gemergde meshes → lichtrig (fysieke eenheden, pre-exposure) → GI-bake (probe-grids, daarna lokale reflectiemappen) → render-pipeline (AO, bloom, tone mapping, AA) → navigatie (zones, hotspots, poppenhuis) → capture-tools (`tools/screenshots.mjs`, staat al als npm-script `shots`).

Alles is deterministisch: een seed in de spec voedt een eigen PRNG, zodat elke build en elke render identiek is.

### 0.3 Kwaliteitsprofielen

| Profiel | Doelapparaat | pixelRatio | AA | AO | Zonschaduw | Lichtpool | Extra |
|---|---|---|---|---|---|---|---|
| `laag` | telefoon | adaptief 0,75 tot 1,25 | MSAA 4 (of geen) | enkel procedureel | 2048, radius 1 | 4 point, 2 spot, 0 spotschaduw | geen bloom, geen Reflector |
| `midden` | laptop iGPU | adaptief 1,0 tot 1,5 | SMAA | N8AO half-res, "Medium" | 2048 tot 4096 | 8 point, 4 spot, 1 spotschaduw | bloom aan |
| `hoog` | desktop dGPU | tot 2,0 | SMAA | N8AO full-res, "High" | 4096 | 8 point, 4 spot, 2 spotschaduwen | Reflector op zwembad |
| `foto` | export | 1,0 op 4K of groter | accumulatie 16 tot 64 frames | N8AO "Ultra" | 4096 tot 8192 | idem `hoog` | transmission toegelaten |

Start altijd in `midden` en schaal op basis van gemeten frametijd (zie 9.6), niet op basis van GPU-detectie via een externe database.

---

## 1. Renderer-instellingen voor interieurs

### 1.1 Kleurbeheer

**Best practice.** Sinds r152 werkt three.js standaard in een lineaire workflow: rekenen gebeurt in Linear-sRGB, de uitvoer is `outputColorSpace = SRGBColorSpace` (standaard), en hex- en CSS-kleuren worden als sRGB geïnterpreteerd en automatisch omgezet [1][2][3].

**Keuze voor dit project:**

- `ColorManagement.enabled = true` (standaard). Kleuren in de spec staan als sRGB-hex.
- Kleurtexturen (albedo, emissive, sheenColor) krijgen `texture.colorSpace = SRGBColorSpace`.
- Datatexturen (normal, roughness, metalness, AO, ORM) laten we op `NoColorSpace` (standaard).
- **Let op:** een `CanvasTexture` of `DataTexture` die we zelf vullen heeft standaard `NoColorSpace`, ook als ze kleur bevat. Zet het expliciet. Dat is de meest voorkomende fout bij procedurele texturen.
- Vertexkleuren (gebruikt voor vertex-AO en kleurvariatie) moeten al Linear-sRGB zijn vóór upload [2].

### 1.2 Tone mapping: ACES Filmic, AgX of Neutral

Alle drie zitten in r187 (`ACESFilmicToneMapping = 4`, `AgXToneMapping = 6`, `NeutralToneMapping = 7`).

| | ACES Filmic | AgX | Khronos PBR Neutral |
|---|---|---|---|
| Karakter | contrastrijk, verzadigd, "filmisch" | zachter, desatureert hooglichten naar wit | bijna identiteit tot ca. 0,8, daarna compressie |
| Hooglichten (ramen, lampen, zonvlekken) | verzadigde kleurverschuivingen (blauw naar paars, oranje naar geel) | lopen natuurlijk uit naar wit, zoals een foto | knippen sneller, kleurrijke lichtbronnen blijven verzadigd |
| Materiaalkleuren | verschuiven | iets vlakker en grijzer | blijven het dichtst bij de staal |
| Opmerking | three.js bevat een ingebakken schaal van 1/0,6 [6] | implementatie volgt Blender, daarom vertrouwd voor architecten [6][7] | vereist r162+, smaakzaak volgens het forum [6] |

**Keuze:**

- **AgX** als standaard voor de walkthrough en de beelden. Interieurs met grote ramen hebben extreme dynamiek, en AgX laat uitgebrande ramen en zonvlekken geloofwaardig wit worden in plaats van geel of cyaan. Het oogt ook vertrouwd voor wie Blender-renders kent. De AgX-auteur raadt het aan als startpunt voor nieuwe scènes, niet als drop-in voor scènes die op ACES afgesteld zijn [7].
- Tegen de vlakke indruk: na de tone mapping een kleine correctie, contrast +0,05 en saturatie +0,05 tot +0,10, via pmndrs `BrightnessContrastEffect` en `HueSaturationEffect`, of een eigen LUT.
- **Neutral** als schakelbare "materiaalmodus" voor als de klant afwerkingen vergelijkt (stof, hout, steen): kleuren blijven daar het dichtst bij de staal.
- ACES gebruiken we niet.
- Vergelijk op eigen beelden met het officiële voorbeeld `webgl_tonemapping` [8].
- **Bijgestuurd na de fotorondes:** op de eigen beelden maakte AgX de warm verlichte kamers grijs en flets. Neutral hield hout, steen en stof warm zoals in de referenties, dus Neutral is nu de standaard. De belichting binnen is daarvoor iets verlaagd. Sinds de kamersondes betrouwbaar opgenomen worden (een tweede opname zodra de lampen branden) dragen ze meer licht bij, dus staan belichting en omgevingssterkte binnen nu op 0,85 en 0,75 overdag, 0,88 en 0,4 bij schemering, 1,0 en 0,38 's nachts. Overdag branden de binnenlampen op 40 procent mee (de stand `lampsOn: 'binnen'`), omdat het daglicht alleen via de sonde binnenkomt en de kamers anders te donker blijven.

**Implementatie:**

- Met pmndrs: `renderer.toneMapping = NoToneMapping`, framebuffer `HalfFloatType`, en `ToneMappingEffect({ mode: ToneMappingMode.AGX })` aan het einde van de keten [23][24].
- Met three's `EffectComposer`: `renderer.toneMapping = AgXToneMapping`. De `OutputPass` past tone mapping en sRGB-conversie toe op het einde [5].

### 1.3 Lichteenheden, exposure en pre-exposure

**Best practice.** Sinds r155 zijn lichten standaard fysiek [4][5]:

- `PointLight` en `SpotLight`: intensiteit in candela. Via `.power` in lumen: point `lm = 4π·cd`, spot `lm = π·cd` (zie de broncode r187).
- `DirectionalLight` en `HemisphereLight`: illuminantie in lux.
- `RectAreaLight`: luminantie in nits; `.power` geeft lumen.
- `decay = 2` (standaard) is fysiek correct.

Het officiële voorbeeld `webgl_lights_physical` gebruikt reële waarden: 800 lm voor een 60 W-lamp, 50 lx voor een woonkamer, 50.000 lx voor directe zon [9].

**Het probleem.** Fysieke waarden overspannen enorme bereiken. De `RenderPass` schrijft vóór tone mapping naar een `HalfFloat`-buffer met maximum 65504, en spiegelende zonhooglichten kunnen daar overheen gaan. Dat geeft `Inf`/`NaN`-vlekken in bloom en AO. Filament lost dit op met **pre-exposure**: lichtintensiteiten worden vooraf met de belichting vermenigvuldigd, zodat de hele keten binnen fp16 blijft [10]. De belichting zelf volgt de camera-formule `k = 1 / (1.2 · 2^EV100)` [10][11].

**Keuze: fysieke eenheden in de spec, pre-exposure per scenario.**

- De spec en `lightRig.ts` bevatten enkel fysieke waarden:
  - hanglamp 800 lm
  - inbouwspot 350 tot 500 lm (`SpotLight`, `angle` 30 tot 40 graden, `penumbra` 0,5)
  - wandlamp 250 tot 400 lm
  - leeslamp 400 lm
  - zon in lux, hemel in nits
- Bij het toepassen geldt `licht.intensity = fysiek · k`. Ook `scene.backgroundIntensity`, emissive en de hemeltextuur krijgen `· k`.
- `toneMappingExposure` blijft bij 1, en dient enkel voor kleine aanpassingen binnen ±2 EV, bijv. oogadaptatie bij een blik naar het raam.
- Bij een scenariowissel wordt de probe-grid opnieuw gebakken (zie 2.2), want de grid bevat de lichten met de `k` van dat moment.

Richtwaarden, gekalibreerd in een testkamer van 10 x 5 x 3 m met één raam van 4 x 1,6 m en AgX [M4]:

| Scenario | Lichten (fysiek) | EV100 | k | Gemeten gemiddelde (sRGB 0-255) |
|---|---|---|---|---|
| Nacht, lampen aan | 3 x 800 lm, hemel 1 lx | 4 | ca. 0,05 | 110 bij k = 0,05; 141 bij k = 0,1 |
| Schemering ("blauw uur") | hemel 50 nits, 3 x 800 lm | 4 tot 4,5 | 0,04 tot 0,05 | 128 bij k = 0,05 |
| Dag, binnen | zon 50.000 lx, hemel 5.000 nits via raam | 9 | ca. 0,0016 | 139 bij k = 0,001; 168 bij k = 0,002 |
| Buiten, sneeuw in zon | zon 80.000 tot 100.000 lx | 14 tot 15 | ca. 0,00005 | niet gemeten |

Het verschil tussen dag en nacht binnen is ca. 5,5 EV. Dat klopt met vuistregels uit de fotografie [11]. Rond deze waarden moet je per scène fijnregelen.

**Sneeuw en hemellicht.**

- Verse sneeuw heeft een albedo van ca. 0,9. Met een fysieke zon brandt sneeuw buiten snel uit, en dat is correct. Voor de exterieurbeelden kiezen we de exposure op de gevel, niet op de sneeuw.
- `HemisphereLight` en `AmbientLight` worden **niet afgeschermd** door muren. Een hemellicht van 10.000 lx belicht dus ook een berging zonder ramen. In onze test steeg de gemiddelde helderheid binnen van 139 naar 225 bij dezelfde exposure [M4]. Binnen moet het hemellicht via de probes binnenkomen (die zien de lucht door het raam). Een `HemisphereLight` alleen buiten gebruiken, of binnen op hooguit 1 tot 2 procent van de hemel.

### 1.4 Schaduwen

**Stand van zaken r187.** `PCFSoftShadowMap` is sinds r182 verwijderd: three valt met een waarschuwing terug op `PCFShadowMap` [12], en dat is in de broncode van r187 bevestigd. `PCFShadowMap` is nu zelf zacht: het gebruikt een Vogel-disk van 5 samples geschaald met `shadow.radius`. `VSMShadowMap` geeft zachtere randen maar heeft light bleeding, een blurpass per licht en meer geheugen.

**Keuze: `PCFShadowMap`.**

| Licht | mapSize | camera | bias | normalBias | radius |
|---|---|---|---|---|---|
| Zon (`DirectionalLight`) | 4096 hoog, 2048 midden en laag | orthografisch, strak rond de bounding box van gebouw en terras (ca. ±16 m), near 1, far 80 | -0,0002 | 0,02 tot 0,03 (meter) | 2 tot 3 (1 op telefoon) |
| Inbouwspot boven tafel of eiland | 1024 | near 0,1, far = `light.distance` | -0,0005 | 0,01 tot 0,02 | 2 |
| Haard (spot naar de kamer, zie 7) | 512 | hoek 70 tot 80 graden | -0,001 | 0,02 | 3 |

- 4096 over 32 m geeft ca. 8 mm per texel, ruim genoeg.
- Schaduwkaarten zijn statisch: `renderer.shadowMap.autoUpdate = false`, en `needsUpdate = true` enkel als de zon of een deur beweegt.
- **Schaduwproxy:** maak de schaduwcasters van de zon een aparte, sterk vereenvoudigde mesh (muren, platen, dak, in 1 tot 3 draw calls) op een eigen layer, en zet `sun.shadow.camera.layers.set(SHADOW_LAYER)`. Uit de broncode van r187: de schaduwpass gebruikt de layers van de schaduwcamera zodra daar een andere layer dan 0 aanstaat. De echte meshes krijgen `castShadow = false` en de proxy is onzichtbaar voor de hoofdcamera. Dat bespaart honderden draw calls in de schaduwpass.
- **Realistisch aantal schaduwcasters tegelijk:** 1 zon plus 2 spots plus eventueel 1 haardspot, dus 3 tot 4 schaduwkaarten. Een `PointLight`-schaduw kost 6 renders: vermijden, behalve in fotomodus.
- Elke schaduwkaart is ook een textuur-unit in elke verlichte shader. Zie 2.2 voor het budget [13].
- Fotomodus: PCSS (contact-hardening) naar het idee van `webgl_shadowmap_pcss` kan, maar is optioneel.

### 1.5 Overige renderer-instellingen

- `new WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false })`. AA komt uit de compositor (zie 4). `preserveDrawingBuffer` enkel in capture-modus (zie 11).
- `renderer.setPixelRatio(Math.min(devicePixelRatio, profielMax))`, daarna adaptief (9.6).
- `renderer.compileAsync(scene, camera)` achter het laadscherm, per verdieping, om haperingen bij de eerste aanblik te vermijden.

### 1.6 Valkuilen

- Een vergeten `colorSpace` op procedurele albedo geeft een uitgewassen, grijzig beeld.
- Tone mapping dubbel toepassen (renderer en pmndrs-effect samen) of nergens geeft een te donker of te flets beeld. N8AO heeft ook een eigen `gammaCorrection`-vlag [22].
- Te grote fysieke waarden zonder pre-exposure geven fp16-overflow, zichtbaar als zwarte of witte blokken rond hooglichten in bloom.
- Glas met `castShadow = true` blokkeert de zon. Glas en dunne doeken: `castShadow = false`.
- Schaduwacne op schuine daken: eerst de schaduwcamera strakker zetten, dan pas de bias. Een te grote `bias` geeft "peter panning", meubels die lijken te zweven.

---

## 2. Globale verlichting benaderen zonder baking-tools

### 2.1 Opties naast elkaar

| Techniek | Wat het levert | Kost | Oordeel voor dit chalet |
|---|---|---|---|
| HDRI via `PMREMGenerator` (`fromEquirectangular`) | diffuus en spiegelend licht van een oneindig verre omgeving | 1 textuur, goedkoop | goed buiten en voor reflecties. Binnen fout: geen afscherming, elke kamer krijgt evenveel licht [16] |
| `RoomEnvironment` via `pmrem.fromScene(new RoomEnvironment(), 0.04)` | neutrale studio-reflecties | goedkoop | als fallback voor reflecties tot de lokale mappen klaar zijn |
| `HemisphereLight` | hemel-grond-gradiënt | heel goedkoop | enkel buiten (zie 1.3) |
| `LightProbe` (één SH, `LightProbeGenerator.fromCubeRenderTarget`) | één diffuse irradiance voor de hele scène | goedkoop | te grof voor 50 ruimtes |
| **`LightProbeGridWebGL`** (r18x) | 3D-rooster van L2-SH-probes, op de GPU gebakken met cubemaps, met indirecte bounces [14][15] | bake: seconden; runtime: 1 sampler3D plus 7 fetches per pixel | **kern van onze GI** |
| Lokale cube maps (`CubeCamera` naar PMREM) per ruimte | geloofwaardige reflecties van de eigen kamer | 1 capture per ruimte bij het laden | ja, voor spiegeling (2.3) |
| `RectAreaLight` | zachte vlakverlichting (LTC) | duur per pixel, **geen schaduwen**, enkel Standard en Physical, `RectAreaLightUniformsLib.init()` nodig [18] | spaarzaam: LED-strips, lichtplafonds, max. 2 actief |
| Emissive-materialen | gloeiende armaturen | gratis, belicht niets direct | ja, en ze tellen mee in de probe-bake |
| Lightmaps | statische GI in textuur | in WebGL zelf te bouwen (`unwrapUVs` voor uv1 bestaat in r187); de ingebouwde `LightMapper` is enkel WebGPU | fase 2 of nooit; de probe-grid dekt het grootste deel |

Arch-viz in three.js steunt traditioneel op baken in Blender [16][17]. Die weg is hier afgesloten: geen Blender in de bouwomgeving, en de geometrie ontstaat pas in de browser. De probe-grid is de beste procedurele vervanger.

### 2.2 Keuze: `LightProbeGridWebGL`, één grid per ruimte

**Hoe het werkt (broncode r187).**

- Een grid is een `Light` met een eigen volume. Bij `bake(renderer, scene, options)` rendert het per probe een cubemap en projecteert die op de GPU naar L2-sferische harmonischen, zonder readback naar de CPU.
- Opties: `cubemapSize` (standaard 8), `near`, `far`, `bounces`, en `start`/`count` voor progressief baken.
- Elk verlicht materiaal telt bij het renderen de irradiance van de grid op bij de diffuse belichting. Het monsterpunt wordt een halve celafstand langs de normaal verschoven.
- Het officiële `webgl_lightprobes_sponza` gebruikt een volume van 23,3 x 12,8 x 10,5 m (toevallig bijna onze maten) met 10 x 7 x 7 probes, `cubemapSize: 32`, 1 bounce, en bakt 4 probes per frame [15].

**Eigen test [M3].** Kamer van 10 x 3 x 5 m met zon door een raam, grid van 10 x 3 x 5 = 150 probes, `cubemapSize: 16`, 1 bounce: 1,06 s bake in SwiftShader (CPU-rasterizer, dus een echte GPU is veel sneller). Resultaat: duidelijk zichtbaar teruggekaatst warm licht op plafond en muren, waar zonder grid alles buiten de zonvlek zwart was.

**Waarom per ruimte.** SH-probes lekken door dunne muren: een probe in de zonnige woonkamer kleurt de donkere berging ernaast. De shader kiest per fragment de grid waarvan het volume het verschoven monsterpunt bevat. Als het volume van elke grid strak op het binnenvolume van zijn ruimte ligt, ziet een muurvlak enkel de grid van de kamer waar het naartoe kijkt. Dat is afgeleid uit de shader-chunk `lightprobes_pars_fragment` en moet in het prototype bevestigd worden.

**Richtwaarden:**

- **Probe-afstand:** 0,75 tot 1,0 m horizontaal, 2 lagen verticaal (ca. 0,6 en 2,0 m boven de vloer), 3 bij dubbele hoogte (vides, zwembadhal).
- **Voorbeeld:** woonkamer van 8 x 6 m geeft 8 x 2 x 6 = 96 probes; badkamer van 3 x 2,5 m geeft 3 x 2 x 3 = 18. Totaal voor het chalet ca. 1.000 tot 1.500 probes.
- **Bake:** `cubemapSize` 16 (32 in fotomodus), `bounces: 1`, `near` 0,05, `far` 30. Progressief 8 tot 16 probes per frame terwijl de bezoeker in de eerste kamer staat. Eerst de huidige ruimte en haar buren.
- **Tijdens de bake verborgen:** meubels, kleine objecten, glas met spiegeling en hotspot-markers. Een probe die in een kast of bed valt, wordt zwart en geeft vlekken; de meubels worden achteraf wel door de grid belicht.
- **Aantal actieve grids constant houden** (bijv. 4: huidige ruimte plus 3 zichtbare buren). Het aantal grids zit als `#define` in de shader, dus elke wijziging compileert alle materialen opnieuw. Vul aan met een dummy-grid van 1 probe buiten het gebouw.
- **Textuur-unit-budget per fragment:** WebGL2 garandeert er 16. Rekensom: 4 grids, 3 tot 4 schaduwkaarten, envMap, en 3 tot 4 materiaalmappen (map, normal, ORM gepakt in 1 textuur) komt op ca. 13. Meer grids of schaduwen past niet op elke telefoon [13]. SwiftShader meldt 32 [M1].
- **Poppenhuis en exterieur:** dan zijn alle ruimtes tegelijk zichtbaar. Schakel naar 3 grids per verdieping (grovere probes, kleine lekken zijn daar onzichtbaar).
- **Scenario's:** aparte bake voor dag, schemering en nacht (de lampen zitten in de bake). Een wissel toont een korte fade terwijl de nieuwe bake loopt.

**Dubbeltelling vermijden.**

- De grid telt bovenop de diffuse IBL van `scene.environment`, want beide komen in de shader samen (`lights_fragment_maps`).
- Binnen: geen globale `scene.environment` voor diffuus licht. Gebruik per ruimte een lokale envMap voor spiegeling (2.3), en verwijder voor binnenmaterialen de diffuse IBL-term via `onBeforeCompile` (de regel `iblIrradiance += getIBLIrradiance(...)`), met een eigen `customProgramCacheKey`.
- Zet tijdens de probe-bake de envMaps uit, anders voedt de bake zichzelf.
- Armaturen van lampen die als echte `PointLight` of `SpotLight` bestaan, krijgen tijdens de bake emissive 0. Anders telt hun direct licht dubbel: één keer als licht en één keer via de probes. Decoratieve LED-strips zonder echt licht behouden hun emissive en verlichten zo de kamer via de probes.

### 2.3 Spiegeling: lokale omgevingsmappen

- Na de grid-bake per ruimte één `CubeCamera` op 1,4 m hoogte in het zwaartepunt van de ruimte: `WebGLCubeRenderTarget` van 128 px (256 voor zwembadhal en woonkamer), daarna `pmrem.fromCubemap()`. Die map wordt de `envMap` van de materialen van die ruimte.
- Zonder parallax-correctie "zwemmen" reflecties op glanzende vloeren. Box-projectie (de reflectievector snijden met de AABB van de kamer) is in core enkel voor WebGPU als voorbeeld (`webgpu_materials_envmaps_bpcem`). Voor WebGL schrijven we het zelf in `onBeforeCompile`, alleen voor vloer en gelakte vlakken. Prioriteit middel.
- Buiten: PMREM van de hemel (12) als `scene.environment` voor gevels, sneeuw en de buitenkant van glas.

### 2.4 Lampen: licht-pool per ruimte

**Probleem.** Forward rendering rekent per pixel elke actieve lamp door. Meer dan 8 tot 16 lampen wordt traag of loopt tegen driverlimieten aan. Een wijziging van het aantal lampen compileert alle shaders opnieuw, en een lamp op intensiteit 0 kost nog steeds rekenwerk [19][20].

**Keuze.**

- Een vaste **pool** van lichtobjecten die altijd in de scène blijft: `midden` en `hoog` 8 `PointLight` en 4 `SpotLight` (waarvan 1 tot 2 met schaduw), `laag` 4 en 2. Het aantal verandert nooit, dus geen hercompilatie.
- Bij elke ruimtewissel kent `LightManager` de lampen van de huidige ruimte en van ruimtes die via een open doorgang zichtbaar zijn toe aan de pool: positie, kleur, intensiteit `· k`, `distance`. Overschot krijgt intensiteit 0.
- Lampen buiten de pool bestaan enkel als emissive armatuur plus hun bijdrage in de gebakken grid.
- `distance` 5 tot 8 m per lamp beperkt lekken: een lamp achter een muur belicht anders de vloer aan deze kant, want ongeschaduwde lampen kennen geen muren.
- Wissel lampen niet abrupt. Laat bij een ruimtewissel de nieuwe set over 0,3 s infaden. De visuele sprong valt weg omdat de grid de gemiddelde bijdrage al bevat.
- Als het prototype toont dat dit niet volstaat: WebGPU met `lightsNode` per ruimte of `ClusteredLighting` (zie 0.1).

### 2.5 Valkuilen GI

- Een grid zonder strak volume lekt licht tussen kamers. Grids die overlappen: de laatst aangemaakte of die met de hoogste `priority` wint.
- Een bake vóórdat alle texturen geladen en de schaduwkaarten bijgewerkt zijn, geeft zwarte of verkeerde probes. Zet `shadowMap.needsUpdate = true` en render één frame vóór de bake.
- `RectAreaLight` heeft geen schaduwen en geen afstandsafsnijding. Gebruik er enkel één in de actieve ruimte, nooit tegen een muur met een kamer erachter.
- De SH-probes zijn laagfrequent: scherpe contactschaduwen komen niet uit de grid, maar uit AO (sectie 3).

---

## 3. Ambient occlusion

### 3.1 Vergelijking

| Techniek | Kwaliteit | Kost | Opmerking |
|---|---|---|---|
| `SSAOPass` | ruisig, halo's | middel | verouderd |
| `SAOPass` | redelijk | middel | artefacten op grote vlakken |
| `GTAOPass` (core) | beter dan SSAO, met denoise, maar duurder [21] | middel tot hoog | normalpass nodig, tenzij je normalen aanlevert |
| **N8AO** (`n8ao@2.1.1`, ISC) | zeer goed, kwaliteitsmodi Performance tot Ultra, optionele neurale denoise | half-res geeft 2 tot 4 keer sneller [22] | werkt met pmndrs (`N8AOPostPass`) en vanilla (`N8AOPass`) |
| Procedurele AO (vertex-AO, hoek-AO, contactdecals) | stabiel, geen ruis, ook op telefoon | bijna gratis | dekt het grootste deel van wat in een interieur opvalt |

Eigen meting ter oriëntatie [M2]. Op 1080p in SwiftShader:

- scène zonder post: 312 ms per frame
- met `RenderPass`, `GTAOPass`, `SMAAPass` en `OutputPass`: 1580 ms per frame

Dat is een CPU-rasterizer, dus de verhouding zegt iets, de absolute tijd niet. Op een echte GPU verwachten we enkele milliseconden voor AO op laptop-niveau. Dat moeten we op de doeltoestellen meten.

### 3.2 Keuze

- **Altijd procedurele AO:**
  - **Hoek-AO in kamers:** voor rechthoekige ruimtes analytisch in de muur-, vloer- en plafondshader (`onBeforeCompile`, uniform met de AABB van de kamer): `ao = product van smoothstep(0, 0.35, afstand_tot_rand_in_m)`, sterkte 0,25 tot 0,35. Voor niet-rechthoekige ruimtes vertex-AO: de generator splitst muren in stroken nabij vloer en plafond en kleurt die vertices donkerder.
  - **Contactschaduw-decals onder meubels:** per meubel een vlak 1 mm boven de vloer met een zachte afgeronde-rechthoek-gradiënt uit canvas (rand 10 tot 20 cm), `MultiplyBlending` of donker transparant, `depthWrite: false`, `polygonOffset`. Optioneel bakken we per ruimte één keer een echte contactschaduw met een orthografische camera van bovenaf, naar het idee van `webgl_shadow_contact` [49].
  - **AO in meubels:** de meubelgenerator kent zijn eigen holtes (binnenhoeken van een zetel, onderkant van een kast) en schrijft vertex-AO of een kleine `aoMap`.
  - three's `aoMap` werkt enkel op indirect licht (probes, env), wat fysiek klopt.
- **Schermruimte-AO met N8AO**, in `midden` en `hoog`:
  - `aoRadius` 0,6 m (wereldeenheden; de README raadt een tot twee grootteordes onder de scèneschaal aan [22])
  - `distanceFalloff` 1,0
  - `intensity` 2 (subtiel; 5 is de zware standaard)
  - `setQualityMode("Medium")` met `halfRes = true` op laptop; `"High"` full-res op desktop; `"Ultra"` in fotomodus
- `laag`: geen schermruimte-AO.

### 3.3 Valkuilen

- **N8AO en hardware-MSAA gaan niet samen** [22]. Met AO aan gebruik je SMAA, geen `multisampling`.
- N8AO rendert transparante objecten twee keer als het transparantie detecteert (`transparencyAware`). Glas met `depthWrite: false` en `transparencyAware = false` vermijdt dat.
- Een te grote radius geeft grijze halo's rond deuren en meubels, een te kleine maakt van AO een randdetector [22].
- AO bovenop gebakken hoek-AO kan dubbel donker worden in hoeken. Verlaag de procedurele sterkte als N8AO aan staat.

---

## 4. Post-processing

### 4.1 EffectComposer of pmndrs `postprocessing`

- three's `EffectComposer` rendert elke pass apart, schermvullend. Voordeel: altijd in lijn met de core. Officiële volgordes in de examples: `RenderPass` → `GTAOPass` → `OutputPass`, en `RenderPass` → `SMAAPass` → `OutputPass` [21].
- pmndrs `postprocessing` voegt effecten samen in één `EffectPass` en spaart zo bandbreedte. Dat telt vooral op iGPU's en telefoons [23]. De keten verwacht `renderer.toneMapping = NoToneMapping` en een hoge-precisie framebuffer, met tone mapping als effect op het einde [24].

**Keuze: pmndrs `postprocessing@6.39.x`** (licentie Zlib), met three vastgepind op `0.187.x`. De peer-dependency van deze versie is `three >= 0.168 < 0.188`, dus bij elke three-upgrade eerst nagaan of er een compatibele `postprocessing`-versie is. **Terugvaloptie:** three's `EffectComposer` met `GTAOPass`, `UnrealBloomPass`, `SMAAPass` en `OutputPass`, in headless getest [M2]. Meng nooit de twee composers.

### 4.2 Volgorde (pmndrs)

1. `EffectComposer(renderer, { frameBufferType: HalfFloatType, multisampling: 0 })`. `multisampling: 4` enkel in `laag` zonder AO.
2. `RenderPass(scene, camera)`
3. `N8AOPostPass`, in `midden` en `hoog`
4. `EffectPass(camera, bloom, toneMapping, brightnessContrast, hueSaturation, vignette)`:
   - `BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, intensity: 0.4, radius: 0.7 })`. De drempel ligt in scene-linear na pre-exposure, dus enkel lampen, vlammen en zonhooglichten bloeien.
   - `ToneMappingEffect({ mode: ToneMappingMode.AGX })`
   - contrast +0,05, saturatie +0,05 tot +0,10, vignet `offset` 0,3 en `darkness` 0,3 (heel licht)
5. `EffectPass(camera, new SMAAEffect({ preset: SMAAPreset.HIGH }))`, apart en na tone mapping, want de randdetectie werkt beter op LDR.

### 4.3 Selectieve bloom

De klassieke selectieve bloom met layers en een tweede composer (`webgl_postprocessing_unreal_bloom_selective` [26]) is omslachtig en kapt de gloed af tegen niet-bloeiende objecten. Met HDR en pre-exposure is een **luminantiedrempel** in de praktijk selectief genoeg: matte vlakken blijven onder 1,0, lampen en vuur gaan erover. Pas als iets ongewenst bloeit (sneeuw in de zon, wit marmer), gebruik je pmndrs `SelectiveBloomEffect` voor die uitzondering.

### 4.4 Anti-aliasing

| Methode | Wanneer | Opmerking |
|---|---|---|
| MSAA via render target (`samples: 4`, of pmndrs `multisampling: 4`) | `laag` zonder AO | `antialias: true` op de renderer werkt niet in een composerketen [25]; enkel de eerste pass heeft MSAA nodig |
| SMAA | standaard met AO | beter dan FXAA, dat zichtbaar grof blijft [25] |
| FXAA | noodoplossing | |
| Accumulatie (16 tot 64 subpixel-verschoven frames via `camera.setViewOffset`) | fotomodus | perfecte randen, ook zachtere schaduwranden als je de zonrichting licht mee varieert |

### 4.5 Valkuilen

- Gamma of tone mapping dubbel toegepast (N8AO `gammaCorrection`, `OutputPass` plus pmndrs). Controleer met een grijskaart van 18 procent.
- Bloom op fp16-`Inf` geeft knipperende witte vierkanten. Pre-exposure (1.3) is de oplossing, desnoods met een `min(kleur, 60000)`-klem.
- Elke extra pass op een retina-laptop kost een volledige 2880 x 1800 x 8 byte-buffer (ca. 41 MB per buffer). Begrens daarom `pixelRatio`.
- Geen filmkorrel, chromatische aberratie of zware vignet: arch-viz moet schoon ogen.

---

## 5. Materialen en procedurele texturen

### 5.1 Standard of Physical

| Materiaal | Klasse | Richtwaarden |
|---|---|---|
| Pleister, kalkmortel, beton | `MeshStandardMaterial` | roughness 0,85 tot 0,95 met fbm-variatie ±0,05 |
| Oude balken (vieux bois), lariks, eik geolied | Standard | roughness 0,55 tot 0,75 |
| Gelakt hout, keukenfronten, piano | `MeshPhysicalMaterial` | `clearcoat` 0,6 tot 1,0, `clearcoatRoughness` 0,05 tot 0,15 |
| Textiel (linnen, wol, velours) | Physical | `sheen` 0,5 tot 1,0, `sheenRoughness` 0,5 tot 0,8, `sheenColor` iets lichter dan de basis |
| Leder | Physical | roughness 0,45 tot 0,6, `sheen` 0,2, eventueel `clearcoat` 0,1 |
| Geborsteld metaal (brons, zwart staal) | Physical | metalness 1, roughness 0,3 tot 0,4, `anisotropy` 0,5 tot 0,8 |
| Steen (haard, zwembad, badkamer) | Standard | roughness 0,6 tot 0,9; gepolijst marmer 0,1 tot 0,2 |
| Ramen en glas | zie sectie 8 | geen transmission |

Physical kost per pixel meer, en elke extra eigenschap (sheen, clearcoat, transmission) maakt het duurder. Gebruik Physical dus enkel waar de eigenschap zichtbaar loont. **Transmission** voegt een extra render van alle opake objecten toe, ongeacht hoe groot het glasobject is [27]. Daarom enkel in fotomodus en voor kleine hero-objecten (karaf, vaas), met `renderer.transmissionResolutionScale = 0.5`. drei's `MeshTransmissionMaterial` is sneller maar ook een extra pass [51].

### 5.2 UV's voor procedurele muren: box-mapping in de generator

- **Keuze:** de generator schrijft UV's in **wereldmeters** met box-mapping: per vlak de dominante as van de normaal, en daarvan (x, y), (z, y) of (x, z). Textuurschaal via `texture.repeat = 1 / tegelgrootte_in_m`. Dat kost niets in de shader, werkt met alle mappen (ook normal en ORM) en sluit naadloos aan over muurdelen.
- Plankrichting en offset per ruimte komen uit de spec (rotatie van de UV's in de generator).
- **Triplanair in de shader** (`onBeforeCompile`) enkel voor onregelmatige vormen: veldsteen van de haard, rotsen, terrein. Normaliseer de gewichten, en pas triplanair ook toe op roughness en normal, anders ontstaan naden en een te donker resultaat [28].
- **Tegen herhaling:** een tweede, grote-schaal ruistextuur (2 tot 4 m) die albedo en roughness licht moduleert.

### 5.3 Textuurresolutie, mipmaps en anisotropy

- 1024² voor tegelbare materialen die 1 tot 2 m dekken (ca. 500 tot 700 px/m: scherp op loopafstand). 2048² enkel voor 1 tot 2 hero-materialen (eikenvloer, haardsteen). 512² voor secundaire materialen en in profiel `laag`.
- Mipmaps aan (standaard), `minFilter` standaard (`LinearMipmapLinearFilter`). `anisotropy = min(8, renderer.capabilities.getMaxAnisotropy())` voor vloeren, trappen en plafonds (scherpe hoeken), 4 voor muren.
- Geheugen: 1024² RGBA8 met mips is ca. 5,3 MiB; 2048² is ca. 21 MiB. Pak **ORM** (AO in R, roughness in G, metalness in B) in één textuur: three leest `aoMap.r`, `roughnessMap.g`, `metalnessMap.b`. Dat bespaart geheugen en textuur-units.
- Deel normal- en ORM-mappen tussen kleurvarianten (eik licht en eik gerookt delen dezelfde normal en ORM).
- **KTX2/Basis** houdt texturen gecomprimeerd in GPU-geheugen [32][33], maar onze texturen ontstaan pas in de browser. Een Basis-encoder in de browser is zwaar, dus voorlopig geen KTX2. Heroverwegen als het textuurgeheugen op telefoons knelt: dan de procedurele texturen offline in de Node-build genereren en coderen.

### 5.4 Procedurele generatie

- **Waar:** op de GPU via render-to-texture (fullscreen quad met een eigen `ShaderMaterial` in een `WebGLRenderTarget`, mipmaps aan). Het resultaat is meteen een textuur, zonder readback. Canvas 2D (ook `OffscreenCanvas` in een worker) voor patronen met veel logica: plankverband, voegen, tegels.
- **Ruis:** `simplex-noise@4` (MIT) op de CPU, of eigen GLSL-ruis in de generatorshaders. Altijd met de seed uit de spec.
- **Recepten:**
  - **Hout (planken):** breedte 18 tot 30 cm (brede chaletplanken), lengte 1,8 tot 2,4 m, willekeurige kopse voegen. Per plank ±6 procent lichtheid en een andere ruis-offset. Nerf als `fract(afstand_tot_stamas + fbm·k)` door een kleurverloop, af en toe een knoest. Voegen van 1 mm donkerder. Normal uit de hoogte via Sobel.
  - **Oude balken:** sterke nerf, krimpscheuren als dunne donkere lijnen langs de nerf, zaagsporen in de normal.
  - **Steen (pierre de pays):** Voronoi/Worley-cellen met gejitterde punten, voegbreedte 1 tot 2 cm, grijs en oker per steen, bolling uit de afstand tot de celrand.
  - **Linnen:** twee loodrechte sinusweefsels plus ruis voor slubs. Combineren met `sheen`.
  - **Kalkpleister:** laagfrequente fbm in normal en roughness, lichte troffelsporen.
  - **Leder:** Voronoi-korrel plus kreukels.
- **Ruis in de shader** in plaats van in een textuur kost rekenwerk per pixel en heeft geen mipmaps, dus aliasing op afstand. Enkel voor grootschalige variatie.

### 5.5 Valkuilen

- Elke `onBeforeCompile`-variant heeft een unieke `customProgramCacheKey` nodig, anders deelt three per ongeluk het programma.
- Te veel materiaalvarianten betekent veel shaderprogramma's (`renderer.info.programs.length`) en lange compilatie. Mik op minder dan 40 programma's.
- Albedo te wit: pleister 0,7 tot 0,8, nooit 1,0. Te witte albedo plus probes geeft een melkachtig beeld.

---

## 6. Water: het binnenzwembad

### 6.1 Opties

- `Water` (oceaan): bedoeld voor open water met zon, niet voor een binnenbad.
- `Water2`: combineert `Reflector` en `Refractor`, dus 2 extra scène-renders per frame. Meldingen van 2 fps op een telefoon [31]. Weinig artistieke controle over diepte en kleur.
- `Reflector`: scherpe vlakke spiegeling, maar 1 volledige extra scène-render. Opties `textureWidth`/`textureHeight` (standaard 512) en `multisample` (standaard 4).
- Echte caustics zoals in Evan Wallace's WebGL Water (lichtstralen door het golvende oppervlak projecteren) [29], of de verfijning van Martin Renou [30]: prachtig, maar zwaar en te complex voor een stilstaand binnenbad.

### 6.2 Keuze: eigen watermateriaal plus gefakete caustics

- **Oppervlak:** een plat vlak met `MeshStandardMaterial` uitgebreid via `onBeforeCompile`, zodat lampen, schaduwen, probes en envMap gewoon blijven werken.
  - roughness 0,02 tot 0,05, metalness 0
  - normal uit 2 scrollende tegelbare normal maps (procedureel, 512²): schalen 0,8 m en 2,3 m, snelheden 0,03 en 0,02 m/s in verschillende richtingen, `normalScale` 0,15 tot 0,3 (kalm binnenwater)
- **Fresnel en transparantie:** alpha = mix(0,15, 0,9, Schlick-fresnel met F0 = 0,02). Reflectie uit de lokale PMREM van de zwembadhal (2.3), 256 px op 0,5 m boven het water.
- **Diepte-kleur zonder dieptetextuur:** de bodemdiepte is bekend uit de spec (bijv. 1,2 tot 1,8 m). Kleur = mix(ondiep, diep, 1 - exp(-diepte · 1,2)). Ondiep ca. `#7fd6d0`, diep ca. `#0a5a6a`, aan te passen aan de tegelkleur (donkere natuursteen vraagt een donkerdere diepe tint).
- **Gefakete breking:** de bodem- en wandtegels onder water krijgen in hun eigen shader een kleine, tijdsafhankelijke UV-verschuiving (ruis, amplitude ca. 1 cm). Goedkoop en overtuigend.
- **Caustics:** een procedurele tegelbare caustics-textuur (512², Voronoi-ribbels, 2 lagen tegengesteld scrollend, gecombineerd met `min()`), opgeteld als lichtterm in het materiaal van bodem en wanden. Sterkte geschaald met de diepte en met een uniform voor het invallend licht (zon of lampen boven het bad). Een zwakkere versie op muren en plafond boven het water suggereert gereflecteerde caustics.
  - Alternatief: een `SpotLight` met `map` als gobo. Werkt enkel met `castShadow = true` (broncode r187), dus duurder.
- **`Reflector`** enkel in `hoog` en `foto`: `textureWidth/Height` = 0,5 x viewport, `multisample` 0, `clipBias` 0,003. Alleen renderen als het bad in beeld is.
- **Navigatie:** het bad is geen loopzone. De camera komt nooit onder water, dus geen onderwatereffect nodig.

### 6.3 Valkuilen

- Een `Reflector` blijft standaard elk frame renderen, ook als het bad niet zichtbaar is. Beperk het met een eigen zichtbaarheidstest.
- Transparant water en N8AO: AO valt door het water op de bodem. Dat is correct, maar de bodem-AO moet zwakker (water verstrooit licht).
- Caustics als vast patroon zonder animatie lezen als vlekken. Altijd twee bewegende lagen.

---

## 7. Vuur: de haarden

### 7.1 Opties

Het vroegere `Fire`-object uit de examples is niet onderhouden en zit niet meer in r187. Volumetrisch vuur via WebGPU of TSL (bijv. `webgpu_volume_fire`) valt buiten onze renderer. Gangbaar en goedkoop: billboards met een ruis-shader, plus deeltjes en een flikkerend licht.

### 7.2 Keuze

- **Vlammen:** 3 verticale quads in een waaier (0, 60 en 120 graden), of een cilindrisch billboard (enkel rond de Y-as naar de camera gedraaid). Ca. 0,5 x 0,6 m per haard.
  - `ShaderMaterial` met domain-warped fbm (3 tot 4 octaven) die naar boven scrollt aan 0,6 tot 1,0 m/s
  - druppelvormig masker
  - kleurverloop naar zwartlichaamstraling (rood naar oranje naar geelwit in de kern)
  - `AdditiveBlending`, `depthWrite: false`
  - HDR-waarden zodat de kern na pre-exposure 5 tot 20 haalt: bloom pakt het op
- **Gloeiende houtblokken:** procedurele cilinders met schors-normal en een emissive "scheuren"-map uit ruis, pulserend aan 0,2 tot 0,5 Hz.
- **Vonken:** `Points`, 40 tot 80 deeltjes, 2 tot 4 px, levensduur 1 tot 2 s, opwaarts met ruisdrift, additief.
- **Licht:** een `PointLight` uit de pool (2.4):
  - kleur ca. `0xff7a2e` (ca. 1900 K), 400 tot 800 lm, `distance` 8 m
  - flikkering: intensiteit x (0,80 + som van 2 sinussen met onderling ondeelbare frequenties, ca. 7,3 en 13,1 rad/s, plus gladde ruis), amplitude ca. ±15 procent
  - positie-jitter ±1,5 cm, zodat schaduwen leven
- **Schaduwen van het vuur** enkel in `hoog`: een `SpotLight` vanuit de haard de kamer in (hoek 70 tot 80 graden, `penumbra` 1, `mapSize` 512) in plaats van een point-schaduw (1 render in plaats van 6).
- **Bake:** de nachtbake gebruikt de gemiddelde intensiteit van het vuurlicht.
- **Haard met glazen front:** een glasvlak (sectie 8) met een lichte roetgradiënt naar de randen.

### 7.3 Valkuilen

- Vlakke quads tonen hun rand als je ernaast staat. Met de waaier of het cilindrische billboard en een zacht masker aan de zijkanten valt dat weg.
- Flikkering op willekeurige ruis per frame schokt en hangt af van de framerate. Altijd een gladde functie van de tijd gebruiken, en in capture-modus de vaste frametijd.
- Vuur dat buiten beeld blijft animeren, kost nutteloos. Update enkel als het in het frustum zit.

---

## 8. Glas

- **Ramen, glazen balustrades, douchewanden:** geen transmission, want die verdubbelt het opake werk [27]. Een goedkoop model dat reflecties op volle sterkte houdt:
  - `MeshStandardMaterial({ color: 0x000000, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.08 tot 0.15, depthWrite: false, side: DoubleSide })`
  - met `blending: CustomBlending`, `blendSrc: OneFactor`, `blendDst: OneMinusSrcAlphaFactor`
  - de uitvoer is dan de spiegeling (env plus lampen) opgeteld bij de achtergrond die met (1 - alpha) verzwakt is
  - bij gewone `NormalBlending` worden de reflecties met de opacity mee verzwakt en lijkt het glas er niet te zijn
- Een lichte groenblauwe tint komt uit een iets hogere alpha bij de randen (kopse kant), niet uit de basiskleur.
- **Eén vlak per ruit**, geen dubbelzijdige box: dat voorkomt dubbele reflecties en sorteerproblemen.
- **Reflecties:** binnen de lokale envMap van de ruimte, buiten de hemel-PMREM. 's Nachts weerspiegelen de ruiten de verlichte kamer, wat realistisch is en vanzelf komt uit de lokale envMap.
- `castShadow = false` voor glas, anders geen zonlicht binnen.
- Transmission (`MeshPhysicalMaterial`, `transmission: 1`, `thickness` 0,01 tot 0,05, `ior` 1,5) enkel voor hero-objecten in fotomodus.

---

## 9. Performantie

### 9.1 Draw-call- en geometriebudget

| Doel | Draw calls (incl. schaduwen en post) | Driehoeken in beeld | Textuurgeheugen |
|---|---|---|---|
| Telefoon (`laag`) | ≤ 150 | ≤ 0,5 M | ≤ 80 MiB |
| Laptop met iGPU (`midden`) | ≤ 400 | ≤ 2 M | ≤ 250 MiB |
| Desktop met dGPU (`hoog`) | ≤ 1000 | ≤ 5 M | ≤ 500 MiB |

PlayCanvas noemt 100 tot 200 draw calls als richtwaarde voor zwakke telefoons [35]. Gemeenschapsbronnen noemen onder 100 tot 150 voor brede compatibiliteit en tot enkele honderden op desktop. Meet altijd zelf.

### 9.2 Statische geometrie samenvoegen

- **Per ruimte en per materiaal** samenvoegen met `BufferGeometryUtils.mergeGeometries(geoms, false)`, na het omzetten naar dezelfde attributenset (position, normal, uv, en waar nodig uv1 en color). Per ruimte, niet per verdieping: dan blijven frustum culling, portal-culling (9.4) en per-ruimte envMaps bruikbaar.
- Schatting: 50 ruimtes met ca. 6 tot 10 materialen geeft 300 tot 500 meshes in totaal, waarvan met portal-culling hooguit 40 tot 80 tegelijk zichtbaar zijn.
- Na het mergen: `computeBoundingSphere()` en `computeBoundingBox()`.

### 9.3 Instancing en batching

- **`InstancedMesh`** voor identieke herhaling: balusters, trapleuningstijlen, boeken (enkele varianten), stoelen rond een tafel, inbouwspots-armaturen, dakpannen of leien, houtblokken in de houtopslag. Roep `computeBoundingSphere()` op na het zetten van de matrices, anders wordt alles of niets gecold.
- **`BatchedMesh`** voor veel verschillende kleine meubelgeometrieën met hetzelfde materiaal. Heeft `perObjectFrustumCulled` (standaard aan) en gebruikt multi-draw; zonder `WEBGL_multi_draw` valt het terug op een tragere route [34].
- Vuistregel [34]: uniek en statisch → mergen; één vorm vaak herhaald → `InstancedMesh`; veel unieke vormen die apart zichtbaar of cullbaar moeten blijven → `BatchedMesh`.
- `SceneOptimizer` (r187 addons, experimenteel auto-batching): niet gebruiken. We sturen het mergen zelf vanuit de spec.

### 9.4 Culling, LOD en lazy building

- **Portal-culling op basis van de spec:** de ruimtegraaf (ruimtes plus doorgangen, vides, trapgaten) geeft per ruimte de set ruimtes die zichtbaar kunnen zijn: de huidige ruimte plus buren via open doorgangen (diepte 2) plus alles rond een vide. Al de rest `visible = false`. Dat is de grootste winst in een gebouw met 50 ruimtes.
- **LOD:** in de walkthrough staat alles dichtbij, dus weinig nood. Voor poppenhuis en exterieur een `detailKlasse`-vlag per object (decoratie, boeken, kleine accessoires) die verborgen wordt als de camera verder dan ca. 8 m staat. Klassieke `LOD`-objecten enkel voor zware meubels (stoelen met spijlen) en de bergsilhouetten.
- **Lazy building:**
  1. Spec parsen.
  2. De startverdieping in een Web Worker genereren (Vite: `new Worker(new URL('./bouw.worker.ts', import.meta.url), { type: 'module' })`) en typed arrays als transferables terugsturen.
  3. Uploaden en `compileAsync`, dan tonen.
  4. De andere verdiepingen in idle-tijd opbouwen.
  5. Probe-bake progressief, met de huidige ruimte eerst.
- Alles blijft in geheugen (3 verdiepingen is beheersbaar). `dispose()` enkel bij een scenario- of variantwissel.

### 9.5 Assets: KTX2, Draco, HDRI

- **Draco/meshopt:** niet nodig, we laden geen meshes.
- **KTX2:** zie 5.3, voorlopig niet.
- **HDRI:** `@pmndrs/assets@1.7.0` (CC0-1.0) bevat 18 Poly Haven-HDRI's als EXR met DWAB-compressie, ca. 512 x 256 px, 130 tot 420 kB als base64-module, dynamisch te importeren zodat Vite ze afsplitst [48]. Ideaal voor IBL, te laag van resolutie als zichtbare achtergrond. Kandidaten: `sky` en `sunrise` voor exterieur-IBL, `apartment` of `lobby` als tijdelijke binnenreflectie. Voor de zichtbare lucht gebruiken we de `Sky`-addon (12).
- **De three.js examples-map** op GitHub bevat grotere HDR's (bijv. 1k- en 2k-varianten). Controleer per bestand de licentie vóór gebruik.

### 9.6 Adaptieve pixel ratio en render-on-demand

- Meet het voortschrijdend gemiddelde van de frametijd over 1 s. Boven 20 ms: `pixelRatio` -0,1 (ondergrens 0,75 telefoon, 1,0 laptop). Onder 12 ms: +0,1 tot het profielmaximum. Hysterese 2 s om pendelen te voorkomen.
- Tijdens camera-overgangen mag de ratio tijdelijk 0,25 lager, en bij stilstand gaat hij terug omhoog.
- **Render on demand:** niet renderen als niets verandert (camera stil, geen vuur, water of overgang in beeld). Spaart batterij op laptops en telefoons.

### 9.7 Monitoring

- `renderer.info.render.calls` en `.triangles`, `renderer.info.memory.geometries` en `.textures`, `renderer.info.programs.length`. Met een composer: `renderer.info.autoReset = false` en één `reset()` per frame, zodat alle passes meetellen.
- Debug-HUD achter `?debug=1` met die cijfers, het actieve profiel, de pixel ratio, de actieve ruimte en het aantal actieve lampen en grids.
- `stats-gl@4` (MIT) voor GPU-tijd via timer queries, enkel in dev. Spector.js voor framecaptures bij debugging.
- Budgetten uit 9.1 als automatische test in de headless pipeline: een vast camerapad per verdieping, en de build faalt als de draw calls het budget overschrijden.

### 9.8 Valkuilen

- Vergeten `dispose()` bij geometrie- of textuurwissels geeft groeiend geheugengebruik (`renderer.info.memory`).
- Shadercompilatie bij de eerste aanblik van een nieuw materiaal (haperingen): `compileAsync` per verdieping vooraf.
- Een iOS-tab die crasht bij te veel GPU-geheugen: op telefoons strikt binnen budget blijven, en de schaduwkaart van 4096 (64 MB) daar vermijden.

---

## 10. Walkthrough-navigatie (Matterport-achtig)

Matterport kent drie modi (binnen lopen, poppenhuis, plattegrond) en overgangen "fly", "fade" en "instant" [36]. In three.js bestaat geen kant-en-klare Matterport-kloon. Het patroon is: poses per hotspot, interpolatie van positie en oriëntatie, en quaternions voor rotatie [37]. Wij bouwen het uit de spec.

### 10.1 Navigatiemodel: 2D-loopzones met hoogteveld

**Waarom geen 3D-physics.** Het officiële `games_fps` (Octree plus Capsule) haakt in hoeken en kan door dunne geometrie glippen [39]. Een split-level gebouw met een exacte plattegrond leent zich beter tot een 2D-model per verdieping.

**Data (afgeleid uit de spec, in `src/nav/`):**

- `LoopZone`: polygoon per vloerdeel met een hoogtefunctie. Vlakke ruimtes hebben een constante hoogte. Trappen en split-level-bordessen zijn hellende zones: `h = lerp(h0, h1, t)`, met `t` de projectie op de trapas gedeeld door de traplengte.
- `Portaal`: gedeelde rand tussen twee zones (deuropening, trapaanzet). Enkel via portalen mag je van zone wisselen.
- `Botssegment`: muursegmenten met de deuropeningen uitgespaard, plus vide-randen, balustrades, zwembadrand, en de voetafdruk van grote meubels (rechthoek of cirkel uit de meubelgenerator).
- Ruimtelijke hash (cellen van 1 m) voor de segmenten.

**Speler:**

- cirkel met straal 0,25 m, ooghoogte 1,60 m
- loopsnelheid 1,4 m/s, Shift 2,8 m/s, versnelling met tijdsconstante 0,12 s
- geen head-bob (bewegingsziekte)

**Collision per frame:**

1. Gewenste verplaatsing opdelen in substappen van maximaal 0,1 m.
2. Per substap voor elk nabij segment het dichtste punt zoeken. Als de afstand kleiner is dan r, wegduwen langs de normaal. 2 tot 3 iteraties lossen hoeken op.
3. Bepalen in welke zone het nieuwe punt ligt (point-in-polygon in de huidige zone en haar buren via portalen). In geen enkele zone: positie terugzetten (je loopt niet van een vide-rand).
4. Hoogte: doelhoogte `h(x, z) + 1.60` met een kritisch gedempte veer (ca. 0,15 s). Traptreden voelen zo als een vloeiende helling.

### 10.2 Hotspots en raycast

- **Plaatsing automatisch uit de spec:** het visuele centrum van elke ruimte (pole of inaccessibility, polylabel-principe), een raster om de 2,5 tot 3 m in grote ruimtes, drempels van deuren (0,8 m ervoor en erna), boven- en onderkant van trappen. Minimum 0,6 m van muren. Optioneel per hotspot een "beste kijkrichting" in de spec.
- **Raycast analytisch:** straal snijden met de vlakken van de loopzones (hoogte bekend) plus point-in-polygon. Geen raycast tegen de detailgeometrie. Controleer met een 2D-segmenttest tussen camera en doel of er een muur tussen zit. Als terugvaloptie: een vereenvoudigde onzichtbare "navigatievloer"-mesh op een eigen layer, desnoods met `three-mesh-bvh` [52].
- **Cursor:** een ring van 0,35 m die over de vloer meeschuift (Matterport-stijl). Verbergen boven niet-beloopbare zones. Hotspot-schijven lichten op bij hover.

### 10.3 Vloeiende overgangen

- **Duur:** `t = clamp(0.6 + 0.15 · afstand, 0.8, 2.2)` s, easing `easeInOutCubic`.
- **Positie:**
  - Doel in rechte lijn zichtbaar: rechte lijn op ooghoogte.
  - Anders: A* over de graaf van hotspots en portalen, afgevlakt met `CatmullRomCurve3` (centripetaal), met hoogtes uit de zones.
- **Oriëntatie:** yaw en pitch apart interpoleren via de kortste hoek (geen roll, horizon blijft recht), of `Quaternion.slerpQuaternions` op een quaternion zonder roll. Maximale hoeksnelheid ca. 120 graden per seconde.
  - Behoud de kijkrichting van de gebruiker, tenzij de hotspot een voorkeursrichting heeft.
  - Bij lange paden eerst in de looprichting draaien.
- **Fade** (0,25 s uit, teleport, 0,25 s in) voor verdiepingswissels over grote afstand en als `prefers-reduced-motion` aan staat.
- **Poppenhuis:** `camera-controls@3` (MIT) met `setLookAt(..., true)` voor vloeiende overgangen; timing via de demping [38].

### 10.4 Vrij rondkijken en lopen

- **Desktop:**
  - Standaard drag-to-look zonder pointer lock: 0,15 graden per pixel, gedempt, pitch begrensd op ±80 graden.
  - Optionele "loopmodus" met WASD en `PointerLockControls` (Esc om te stoppen). Pointer lock verwart toevallige bezoekers, dus niet standaard.
  - Pijltjestoetsen en Tab-navigatie tussen hotspots voor toegankelijkheid.
- **Mobiel:**
  - Linkerhelft is een virtuele joystick (eigen implementatie met Pointer Events, ca. 150 regels; `nipplejs@1` (MIT) als alternatief [40]), rechterhelft is swipe-look.
  - Tik op de vloer is een hotspot-sprong. Pinch past de FOV aan, begrensd tussen 50 en 75 graden.
  - Viewport-meta zonder zoom. Gyroscoop optioneel (vraagt toestemming op iOS).
- **FOV:** verticaal 60 graden in landschap. In portret verticaal 75 graden, zodat het horizontale beeld niet te smal wordt.

### 10.5 Verdiepingen, lift, minimap en poppenhuis

- **Verdiepingswissel:** knoppen per niveau (met de split-levels als halve niveaus). Onder ca. 25 m looppad volgt een gewone overgang langs de trap, anders een fade.
- **Lift (als de spec er een bevat):** de cabine is een bewegende zone. Deuren dicht (0,8 s), cabine en camera bewegen aan 0,8 tot 1 m/s met ease, deuren open. Invoer geblokkeerd tijdens de rit.
- **Minimap:** SVG gegenereerd uit de planpolygonen van de spec. Scherp op elke resolutie, geen extra render, klikbare ruimtes met labels (toegankelijk), stip plus kijkkegel die met de yaw meedraait, enkel het huidige niveau. Een orthografische render gebruiken we enkel om één keer een "gerenderde plattegrond" voor de brochure te maken.
- **Poppenhuis en doorsnede:**
  - Camera naar buiten (overgang 1,2 tot 1,5 s), dak en verdiepingen boven het gekozen niveau `visible = false`.
  - Doorsnede: `renderer.clippingPlanes = [new Plane(new Vector3(0, -1, 0), niveauHoogte + 1.2)]` (globaal, geen `localClippingEnabled` nodig).
  - Snijvlakken ogen massief met de backface-truc: muren `side: DoubleSide`, en in `onBeforeCompile` bij `!gl_FrontFacing` een effen snijkleur.
  - Echte stencil-doppen zoals `webgl_clipping_stencil` [41] zijn een optie voor de fotomodus. `ClippingGroup` werkt enkel met WebGPU.
  - In het poppenhuis: grids per verdieping (2.2), zonschaduw aan, N8AO aan, portal-culling uit.

### 10.6 Valkuilen

- Overgangen met `lookAt` per frame geven rare draaiingen bij een doel recht boven of onder. Interpoleer yaw en pitch.
- Trappen als echte treden in de collision geven schokken. Daarom hellende zones.
- Deuren die in de spec dicht staan, moeten ook in de botssegmenten dicht zijn. Houd ze voor de walkthrough open, of maak ze klikbaar met een animatie en een segment dat meebeweegt.

---

## 11. Screenshots en video

### 11.1 Headless rendering: geverifieerd in deze omgeving [M1]

- Systeem-Chrome (`/usr/bin/google-chrome`, Chrome for Testing 158) met de globale Playwright 1.63 geeft in headless een WebGL2-context via ANGLE op SwiftShader (Vulkan, CPU). Gemeten: `MAX_TEXTURE_SIZE` 8192, `MAX_SAMPLES` 4, `MAX_TEXTURE_IMAGE_UNITS` 32, `EXT_color_buffer_float` aanwezig.
- Dat werkte zelfs zonder flags. Toch geven we ze expliciet mee voor voorspelbaarheid en omdat Chromium de automatische SwiftShader-terugval afbouwt: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` [42][43]. Volgens de Chromium-documentatie is `--use-angle=swiftshader-webgl` de WebGL-specifieke variant; beide werkten hier.
- In `tools/screenshots.mjs`: `chromium.launch({ executablePath: '/usr/bin/google-chrome', args: [...] })`, en wacht op `window.__klaar === true`. De app zet die vlag na `compileAsync`, na de probe-bake en na het laden van de texturen.
- **Determinisme in capture-modus (`?capture=1`):**
  - vaste seed
  - vaste tijd per frame `t = frame / fps`, nooit `performance.now()`
  - adaptieve pixel ratio en oogadaptatie uit
  - `preserveDrawingBuffer: true`, render-on-demand uit
- Op Arm-hosts is SwiftShader-WebGL soms uitgeschakeld [42]. Deze omgeving is x86, dus het werkt hier.

### 11.2 Stills en fotomodus

- **Kleine screenshots:** direct na `render()` in dezelfde taak `canvas.toBlob('image/png')` (of `toDataURL` voor Playwright). Zonder `preserveDrawingBuffer` kan de buffer leeg zijn als je later leest [44].
- **Hoge resolutie:**
  - Renderen naar een eigen `WebGLRenderTarget` (bijv. 3840 x 2160 of 6000 x 4000, `HalfFloatType`), met de composer daarop ingesteld en `camera.aspect` aangepast, daarna `readRenderTargetPixels` en PNG-codering.
  - Alternatief: tijdelijk `setPixelRatio(2 tot 3)` op een vast canvasformaat. Eenvoudiger, maar begrensd door de maximale canvasgrootte; in Firefox werkt het formaat wisselen niet altijd [45].
  - Boven 8192 px (SwiftShader-limiet) of bij geheugenfouten: tegels renderen met `camera.setViewOffset` en daarna aaneennaaien [45].
- **Kwaliteit in fotomodus:** accumulatie van 32 tot 64 subpixel-verschoven frames (AA en zachtere randen), N8AO "Ultra", schaduwkaart 4096 tot 8192, `cubemapSize` 32 voor de probes, en desgewenst transmission voor hero-glas.
- **Schermruimte-effecten schalen met de resolutie:** controleer bloomradius en AO-radius (N8AO werkt in wereldeenheden, dus stabiel; bloom is relatief tot de resolutie).

### 11.3 Video

- **Framegewijs:** per frame `page.evaluate(i => window.renderFrame(i), i)`, dan `canvas.toDataURL('image/png')` naar Node, weggeschreven als `export/frames/f_00001.png`. Sneller alternatief: ruwe RGBA via `readRenderTargetPixels` naar de stdin van ffmpeg (`-f rawvideo -pix_fmt rgba -s 1920x1080`); let op de verticale flip.
- **Codering** (ffmpeg staat op `/usr/bin/ffmpeg`): `ffmpeg -framerate 30 -i export/frames/f_%05d.png -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart export/walkthrough.mp4`.
- **Camerapad:** dezelfde hotspot- en `CatmullRomCurve3`-logica als in 10.3, met tijd vast per frame. Snelheid max. 0,8 tot 1,0 m/s en draaiing max. 30 graden per seconde voor rustige architectuurbeelden.
- **Rekentijd [M2]:** 1080p kostte 0,31 s per frame zonder post en 1,58 s met GTAO en SMAA in SwiftShader op 4 vCPU. Een volledige chaletscène is zwaarder. Reken op 1 tot 5 s per frame, dus een clip van 60 s aan 30 fps (1.800 frames) duurt 0,5 tot 2,5 uur.
- **Motion blur** optioneel: 4 subframes per frame middelen (4 keer duurder).

---

## 12. Dag, schemering, nacht en omgeving

### 12.1 Zonpositie Megève (45,857 N, 6,617 O)

Eigen implementatie van de NOAA-benadering (ca. 40 regels, nauwkeurigheid ca. 0,5 graad), met als controle `suncalc` (BSD) [47]. Berekende waarden [M6]:

| Datum, lokale tijd | Zonshoogte | Azimut (vanaf N, met de klok) |
|---|---|---|
| 21 dec, 12:30 | 20,7 graden | 180 graden |
| 21 dec, 15:30 | 9,8 graden | 221 graden |
| 15 feb, 10:00 | 20,4 graden | 136 graden |
| 15 feb, 13:00 | 31,4 graden | 184 graden |
| 15 feb, 16:30 | 13,1 graden | 236 graden |
| 15 feb, 17:30 | 4,0 graden | 247 graden |
| 21 jun, 13:30 | 67,6 graden | 177 graden |
| 21 jun, 20:00 | 12,5 graden | 291 graden |

- De noordrichting komt uit de spec (noordpijl op de plannen) en roteert de zonazimut naar scènecoördinaten.
- **Bergen schermen de lage zon af:** een horizonprofiel (36 hoogtes, één per 10 graden azimut) uit de silhouetringen (12.3). Als de zonshoogte onder de horizon voor die azimut zakt, gaat de zon uit (de hemel blijft helder). Megève ligt in een dal: de zon verdwijnt in de winter merkbaar vroeger dan de astronomische zonsondergang.

### 12.2 Hemel

- **`Sky`-addon** (WebGL): parameters `turbidity` (standaard 2), `rayleigh` (standaard 1), `mieCoefficient` (0,005), `mieDirectionalG` (0,8), `sunPosition`. In r187 ook wolken (`cloudCoverage`, `cloudDensity`, ...) en `showSunDisc` [46].
  - Voor heldere berglucht: `turbidity` 2 tot 3, `rayleigh` 1 tot 1,5, `mieCoefficient` 0,003 tot 0,005, `mieDirectionalG` 0,75.
  - Zet uniforms via `.value`, vervang het uniforms-object niet [46].
- **Hemel als cube-textuur:** render de `Sky` bij elke zonwijziging (niet elk frame) met een `CubeCamera` naar een cube-textuur. Gebruik die als `scene.background` met `backgroundIntensity = kalibratie · k`, en via `pmrem.fromCubemap` als exterieur-`environment`. Zo werkt pre-exposure ook voor de hemel, en zien de probes de lucht door de ramen.
- **Schemering ("blauw uur"):** zon 4 tot 8 graden onder de horizon, `Sky` levert dan een donkerblauwe gradiënt. Alle lampen aan, EV100 ca. 4 tot 4,5. Dit is het klassieke verkoopbeeld van een chalet.
- **Nacht:** maanlicht als `DirectionalLight` van 0,1 tot 0,3 lx, blauwig, met schaduw. Donkere gradiënt-hemel plus sterren als `Points` (2.000 tot 4.000, deterministische seed). Warme ramen van buitenaf dankzij emissive en de lampen binnen.

### 12.3 Sneeuwlandschap en bergen

- **Terrein:** een heightmap-mesh van ca. 400 x 400 m rond het chalet (fbm plus ridged noise, plateau van ca. 30 m rond het gebouw uit de spec), LOD in 2 ringen. Sneeuw:
  - albedo 0,85 tot 0,9, roughness 0,6 tot 0,8
  - fijne glinstering via hoogfrequente ruis in roughness en specular
  - blauwe tint in de schaduw komt vanzelf uit de hemel-IBL
- **Bergen:** 2 tot 3 silhouetringen (cilinderstroken op ca. 2, 5 en 12 km) met een procedureel bergprofiel (ridged multifractal), verder weg lichter en blauwer (luchtperspectief in de ringshader zelf). Een herkenbaar massief op de juiste azimut (de Mont Blanc-groep ligt grofweg oostelijk van Megève) is een mooie toets. Te verifiëren met een kaart, want online DEM-data is hier niet bereikbaar.
- **Mist:** geen globale `scene.fog` op binnenmaterialen (`material.fog = false` binnen). Atmosferische mist enkel in terrein- en ringshaders, of `FogExp2` met dichtheid 0,0003 tot 0,0006 /m enkel voor exterieurmaterialen.

### 12.4 Valkuilen

- Een HDRI als zichtbare achtergrond met een andere zonrichting dan de `DirectionalLight` geeft tegenstrijdige schaduwen. Daarom de `Sky` als bron van waarheid.
- Een zonwijziging vraagt: hemel-capture opnieuw, PMREM opnieuw, schaduwkaart opnieuw, en de probe-bake van het scenario opnieuw. Bundel die en toon een korte overgang.
- Sneeuw van 0,9 albedo in de probe-bake brengt veel blauwwit licht binnen. Dat is correct, maar stem de exposure op het interieur af.

---

## Beslissingen in één oogopslag

| Onderwerp | Beslissing | Richtwaarden |
|---|---|---|
| Renderer | `WebGLRenderer` r187, herzieningspunt WebGPU na prototype verdieping 0 | three vastgepind op `0.187.x` |
| Kleurbeheer | lineaire workflow, sRGB-uitvoer | `colorSpace = SRGBColorSpace` op alle kleurtexturen, ook procedurele |
| Tone mapping | AgX standaard, Neutral als materiaalmodus | contrast +0,05, saturatie +0,05 tot +0,10 |
| Lichteenheden | fysiek in de spec, pre-exposure per scenario | dag EV100 9 (k ca. 0,0016), nacht EV100 4 (k ca. 0,05) |
| Schaduwen | `PCFShadowMap` (PCFSoft bestaat niet meer), statisch, schaduwproxy op eigen layer | zon 4096/2048, `normalBias` 0,02 tot 0,03, `radius` 2 tot 3; max. 3 tot 4 kaarten |
| GI | `LightProbeGridWebGL` per ruimte, progressieve bake, aparte bake per scenario | 0,75 tot 1 m afstand, 2 lagen, `cubemapSize` 16, 1 bounce, 4 actieve grids |
| Reflecties | lokale `CubeCamera` naar PMREM per ruimte, hemel-PMREM buiten | 128 tot 256 px |
| Lampen | vaste licht-pool per ruimte, de rest emissive plus bake | 8 point en 4 spot (telefoon 4 en 2), `distance` 5 tot 8 m |
| AO | procedurele hoek-AO en contactdecals overal, N8AO op laptop en desktop | `aoRadius` 0,6, `distanceFalloff` 1, `intensity` 2, Medium half-res |
| Post | pmndrs `postprocessing` 6.39 (terugvaloptie three `EffectComposer`) | HalfFloat, bloom-drempel 1,0 en intensiteit 0,4, SMAA High |
| AA | SMAA met AO, MSAA 4 zonder AO, accumulatie in fotomodus | 32 tot 64 frames voor stills |
| Materialen | Standard standaard, Physical enkel voor sheen, clearcoat en anisotropy | transmission enkel in fotomodus |
| UV's | box-mapping in wereldmeters in de generator, triplanair enkel voor steen en terrein | 1024² standaard, 2048² hero, anisotropy 8 op vloeren |
| Texturen | procedureel op GPU (RTT) en canvas, ORM gepakt, geen KTX2 | ≤ 250 MiB laptop, ≤ 80 MiB telefoon |
| Water | eigen shader op Standard: fresnel, analytische diepte-kleur, gefakete caustics; `Reflector` enkel op hoog | F0 0,02, `normalScale` 0,15 tot 0,3 |
| Vuur | ruis-shader op waaier-quads, vonken als `Points`, flikkerende `PointLight` | 400 tot 800 lm, ca. 1900 K, ±15 procent flikkering |
| Glas | dun vlak, premultiplied blending, geen transmission, geen schaduw | opacity 0,08 tot 0,15, roughness 0,02 |
| Performantie | merge per ruimte en materiaal, Instanced en Batched waar zinvol, portal-culling, lazy per verdieping | ≤ 150 / 400 / 1000 draw calls |
| Navigatie | 2D-zones met hoogteveld, cirkel-tegen-segment, analytische hotspot-raycast | straal 0,25 m, oog 1,60 m, 1,4 m/s, overgang 0,8 tot 2,2 s |
| Poppenhuis | bovenste niveaus verbergen, globale clipping plane, backface-snijkleur | `camera-controls` voor de baan |
| Minimap | SVG uit de planpolygonen | |
| Capture | Playwright met systeem-Chrome en SwiftShader, vaste tijd, ffmpeg | `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, crf 16 |
| Hemel | `Sky`-addon naar cube-textuur, eigen zonberekening, horizonprofiel | `turbidity` 2 tot 3, `rayleigh` 1 tot 1,5 |
| HDRI | `@pmndrs/assets` (CC0) enkel voor IBL | `sky`, `sunrise`, `apartment` |

## Open punten om in het prototype te verifiëren

1. Lekt de per-ruimte probe-grid echt niet door muren, en hoe ziet de overgang in deuropeningen eruit? (afleiding uit de shader, nog niet visueel getest met twee kamers)
2. Textuur-units op een echte iPhone en een Android-middenklasser met 4 grids en 4 schaduwkaarten.
3. Bake-tijd van ca. 1.500 probes op een laptop-iGPU (verwachting: enkele seconden).
4. Is de licht-pool met `distance`-begrenzing visueel aanvaardbaar, of is WebGPU light linking nodig (0.1)?
5. Kalibratie van de exposure tegen een referentiefoto van een gelijkaardig chalet (daglicht en blauw uur).
6. Of pmndrs `postprocessing` een versie met `three@0.188` uitbrengt voor we willen upgraden.

## M. Eigen metingen (11 december 2026, deze bouwomgeving)

Omgeving: headless Chrome for Testing 158 via Playwright 1.63, ANGLE op SwiftShader (Vulkan op CPU, 4 vCPU), three r187 uit `node_modules`. Testpagina's en scripts stonden in de scratchpad, niet in de repo.

- **[M1]** WebGL2 beschikbaar met en zonder SwiftShader-flags. `MAX_TEXTURE_SIZE` 8192, `MAX_SAMPLES` 4, `MAX_TEXTURE_IMAGE_UNITS` 32, `EXT_color_buffer_float` ja.
- **[M2]** 1920 x 1080, 300 kubussen, zon met 2048-schaduw, 6 point lights, AgX: 312 ms per frame direct. Met `EffectComposer` plus `GTAOPass`, `SMAAPass` en `OutputPass`: 1580 ms per frame.
- **[M3]** `LightProbeGridWebGL` 10 x 3 x 5 (150 probes), `cubemapSize` 16, 1 bounce in een kamer van 10 x 3 x 5 m: bake 1,06 s. Frametijd 1280 x 720 ging van 75 naar 163 ms (CPU-rasterizer). Duidelijk zichtbare indirecte verlichting.
- **[M4]** Exposure-kalibratie in die kamer, zie de tabel in 1.3, inclusief de foutcase met een ongeschaduwd hemellicht van 10.000 lx (gemiddelde 225 in plaats van 139).
- **[M5]** `WebGPURenderer`: standaard in headless de WebGL2-backend, met `--enable-unsafe-webgpu` de WebGPU-backend (SwiftShader-adapter), maar `page.screenshot` gaf dan een wit beeld. `material.lightsNode = lights([...])` (light linking) werkt correct op de WebGL2-backend.
- **[M6]** Zonposities voor Megève met een eigen NOAA-benadering (tabel 12.1).

## Bronnen

1. three.js manual, Color management: https://threejs.org/manual/en/color-management
2. Don McCurdy, Color management in three.js: https://www.donmccurdy.com/2020/06/17/color-management-in-threejs/
3. three.js forum, Updates to Color Management in three.js r152: https://discourse.threejs.org/t/updates-to-color-management-in-three-js-r152/50791
4. three.js forum, Updates to lighting in three.js r155: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733
5. three.js wiki, Migration Guide: https://github.com/mrdoob/three.js/wiki/Migration-Guide
6. three.js forum, Tone Mapping Overview: https://discourse.threejs.org/t/tone-mapping-overview/75204
7. three.js forum, Is AgX tonemapping implemented correctly?: https://discourse.threejs.org/t/is-agx-tonemapping-implemented-correctly/60609
8. three.js example webgl_tonemapping: https://threejs.org/examples/#webgl_tonemapping
9. three.js example webgl_lights_physical (bron): https://github.com/mrdoob/three.js/blob/dev/examples/webgl_lights_physical.html
10. Google Filament, Physically Based Rendering in Filament (exposure, pre-exposed lights): https://google.github.io/filament/Filament.html
11. Nathan Reed, Artist-Friendly HDR With Exposure Values: https://www.reedbeta.com/blog/artist-friendly-hdr-with-exposure-values/
12. three.js forum, Shadow Pixelation Issue in Three.js 0.182.0: https://discourse.threejs.org/t/shadow-pixelation-issue-in-three-js-0-182-0/88746
13. three.js forum, Max texture units in threejs r182: https://discourse.threejs.org/t/max-texture-units-in-threejs-r182/88721
14. three.js docs, LightProbeGridWebGL: https://threejs.org/docs/pages/LightProbeGridWebGL.html
15. three.js example webgl_lightprobes_sponza: https://threejs.org/examples/#webgl_lightprobes_sponza (bron: https://github.com/mrdoob/three.js/blob/dev/examples/webgl_lightprobes_sponza.html)
16. three.js forum, Achieving realistic ambience in architectural Three.js scenes: https://discourse.threejs.org/t/achieving-realistic-ambience-in-architectural-three-js-scenes/89753
17. Maverickframe, baked lighting in three.js (arch-viz build log): https://maverickframe.com/blog/baked-lighting-three-js/
18. three.js docs, RectAreaLight: https://threejs.org/docs/pages/RectAreaLight.html
19. three.js forum, Point lights and performance, revisited: https://discourse.threejs.org/t/point-lights-and-performance-revisited/49316
20. three.js forum, Optimizing Point Lights: https://discourse.threejs.org/t/optimizing-point-lights/36153
21. three.js docs, GTAOPass: https://threejs.org/docs/pages/GTAOPass.html en example https://threejs.org/examples/#webgl_postprocessing_gtao
22. N8AO (N8python), README: https://github.com/N8python/n8ao
23. pmndrs postprocessing: https://github.com/pmndrs/postprocessing
24. pmndrs postprocessing, tone mapping: https://pmndrs.github.io/postprocessing/manual/demos/color-grading/tone-mapping en forum https://discourse.threejs.org/t/pmndrs-post-processing-tone-mapping-guidance/59374
25. three.js forum, Performance of different antialiasing techniques: https://discourse.threejs.org/t/performance-of-different-antialiasing-techniques/56740
26. three.js example webgl_postprocessing_unreal_bloom_selective: https://threejs.org/examples/#webgl_postprocessing_unreal_bloom_selective
27. three.js forum, Transmission effect pbr material performance: https://discourse.threejs.org/t/transmission-effect-pbr-material-performance/59274 en PR 28423: https://github.com/mrdoob/three.js/pull/28423
28. three.js forum, Triplanar mapping for straight walls: https://discourse.threejs.org/t/triplanar-mapping-for-straight-walls/71420
29. Evan Wallace, Rendering Realtime Caustics in WebGL: https://medium.com/@evanwallace/rendering-realtime-caustics-in-webgl-2a99a29a0b2c en demo https://madebyevan.com/webgl-water
30. Martin Renou, Real-time rendering of water caustics: https://medium.com/@martinRenou/real-time-rendering-of-water-caustics-59cda1d74aa
31. three.js forum, Water2 breaks performance on mobile: https://discourse.threejs.org/t/water2-breaks-performance-on-mobile/24780
32. Don McCurdy, Choosing texture formats for WebGL and WebGPU applications: https://www.donmccurdy.com/2024/02/11/web-texture-formats/
33. Khronos, KTX Artist Guide: https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md
34. three.js forum, How to choose between InstancedMesh and BatchedMesh?: https://discourse.threejs.org/t/how-to-choose-between-instancedmesh-and-batchedmesh/81221
35. PlayCanvas, Optimization guidelines: https://developer.playcanvas.com/user-manual/optimization/guidelines/
36. Matterport SDK, Camera reference (transities fly, fade, instant): https://matterport.github.io/developer-docs/reference/camera/
37. three.js forum, Virtual tour like Matterport using three js: https://discourse.threejs.org/t/virtual-tour-like-matterport-using-three-js-and-react-js/32915
38. camera-controls (yomotsu): https://github.com/yomotsu/camera-controls
39. three.js example games_fps: https://threejs.org/examples/#games_fps en gamedev.net over hoekproblemen: https://gamedev.net/forums/topic/712684-how-can-i-fix-this-wall-jittering-in-capsule-to-octree-collision/5449451
40. nipplejs: https://github.com/yoannmoinet/nipplejs
41. three.js example webgl_clipping_stencil: https://threejs.org/examples/#webgl_clipping_stencil
42. Chromium docs, Using Chromium with SwiftShader: https://chromium.googlesource.com/chromium/src/+/da170c2267b2201954efe1c8fa5d2d89ab09f7bf/docs/gpu/swiftshader.md
43. blink-dev, Intent to Remove: SwiftShader Fallback: https://groups.google.com/a/chromium.org/g/blink-dev/c/yhFguWS_3pM
44. three.js manual, Tips (screenshots van het canvas): https://threejs.org/manual/en/tips.html
45. three.js forum, Exporting high-resolution images of the canvas: https://discourse.threejs.org/t/exporting-high-resolution-images-of-the-canvas/89030
46. three.js example webgl_shaders_sky: https://threejs.org/examples/#webgl_shaders_sky en forum https://discourse.threejs.org/t/sky-shader-example/13653
47. SunCalc (Vladimir Agafonkin): https://github.com/mourner/suncalc
48. @pmndrs/assets: https://github.com/pmndrs/assets
49. three.js example webgl_shadow_contact: https://threejs.org/examples/#webgl_shadow_contact
50. three.js releases: https://github.com/mrdoob/three.js/releases
51. drei, MeshTransmissionMaterial: https://drei.docs.pmnd.rs/shaders/mesh-transmission-material
52. three-mesh-bvh: https://github.com/gkjohnson/three-mesh-bvh
53. three.js broncode, lighting-addons (LightProbeGridWebGL, ClusteredLighting, LightMapper): https://github.com/mrdoob/three.js/tree/dev/examples/jsm/lighting
