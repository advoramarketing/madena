# Techkeuze: waarom Three.js + Vite + TypeScript + procedurele assets

Datum: 11 december 2026. Details en bronnen staan in `NOTES/techniek.md`.

## Wat het project vraagt

- Een fotorealistische, interactieve walkthrough van een chalet met ca. 50 ruimtes, plus stills en video.
- De bron van waarheid is een JSON-bouwspecificatie: het model moet meebewegen met elke planwijziging.
- De bouwomgeving bereikt enkel npm, GitHub en raw.githubusercontent.com: geen Poly Haven, ambientCG, Sketchfab of vendor-editors.
- Het resultaat moet draaien op laptops en telefoons, zonder installatie of servers.

## Gekozen: Three.js (r187) + Vite + TypeScript + procedurele assets

- **Three.js:** MIT-licentie, het grootste webecosysteem (N8AO, pmndrs postprocessing, camera-controls), fysieke lichteenheden. Sinds r18x zit er een GPU-gebakken irradiance-probe-grid in (`LightProbeGridWebGL`): realistische indirecte verlichting zonder externe baking-tool. Al in `package.json` (0.187.0).
- **Getest in deze omgeving:** headless Chrome met SwiftShader rendert three.js inclusief probe-bake en post-processing. Stills en video kunnen dus volautomatisch uit dezelfde code komen.
- **Vite:** snelle dev-server, TypeScript zonder configuratie, Web Workers via `new URL(..., import.meta.url)` voor geometriegeneratie, dynamische imports (HDRI's worden apart geladen), statische build voor elke hosting.
- **TypeScript:** de spec krijgt types, zodat fouten in de bouwspecificatie bij het compileren opduiken. Veilig refactoren in een grote procedurele codebase. `@types/three` 0.187 sluit aan.
- **Procedurele assets:**
  - werken met het beperkte netwerk
  - schone licenties (alles eigen werk, plus CC0-HDRI's uit `@pmndrs/assets`)
  - kleine download (code, spec en enkele honderden kB HDRI)
  - varianten voor de klant (andere vloer, andere stof) met één parameter
  - deterministisch via een seed
  - **nadeel:** een realisme-plafond voor organische vormen (planten, plooiende stoffen). Dat vangen we op met goede shading (sheen, AO, probes) en een sobere, luxueuze inrichting.

## Alternatieven en waarom niet

| Alternatief | Sterk in | Waarom niet voor dit project |
|---|---|---|
| **Babylon.js** | alles-in-één (inspector, SSAO2, SSR, node-materialen), TypeScript-first | Zwaardere runtime, en veel van zijn tools (playground, node-editor) zitten op websites die hier niet bereikbaar zijn. Geen wezenlijke winst voor een procedurele pipeline, wel een herstart van de kennis. Blijft een geldig plan B. |
| **PlayCanvas** | sterke engine, goede mobiele prestaties, gaussian splats | De kracht zit in de cloud-editor: niet bereikbaar, en botst met een git- en JSON-gedreven pipeline. Kleinere arch-viz-gemeenschap. |
| **Unreal Pixel Streaming** | topkwaliteit (Lumen, raytracing) | Vraagt een GPU-server per gelijktijdige bezoeker (kosten, latentie, schaalbaarheid). Assets moeten in Unreal geauthord worden: geen procedurele webpipeline, zware toolchain, niet bouwbaar in deze omgeving. Overkill voor een verkoopwalkthrough. |
| **360-panorama's (Matterport-stijl)** | licht, vertrouwd voor kopers | Vereist een bestaand gebouw of vooraf gerenderde panorama's uit een offline renderer. Enkel vaste standpunten, geen vrij lopen, en een dag-nachtwissel betekent alles opnieuw renderen. Kan als aanvulling: we kunnen zelf panorama's uit onze three.js-scène renderen (CubeCamera naar equirect). |
| **Blender-renders (Cycles)** | beste stills (pathtracing) | Niet interactief. Blender is via npm niet te installeren, en de geometrie ontstaat pas in de browser. Later mogelijk als aanvulling: scène exporteren met `GLTFExporter` en hero-stills op een werkstation renderen. |

## Risico's en hoe we ze afdekken

- **WebGPU:** `WebGPURenderer` biedt light linking per materiaal, clustered lighting en een ingebouwde lightmapper. Herzieningspunt na het prototype van verdieping 0. Geometrie, spec en texturen blijven renderer-agnostisch, zodat enkel materialen en post moeten migreren.
- **Versiebinding:** pmndrs `postprocessing` 6.39 ondersteunt three `< 0.188`. Daarom three vastpinnen op 0.187.x en upgrades samen doen.
- **Prestaties op telefoons:** kwaliteitsprofielen, adaptieve pixel ratio, portal-culling per ruimte, en automatische draw-call-budgetten in de headless testpipeline.
