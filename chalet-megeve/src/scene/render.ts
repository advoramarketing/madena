// Renderer en nabewerking: N8AO (ambient occlusion), bloom, Neutral-tonemapping, SMAA.
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, SMAAEffect, SMAAPreset, VignetteEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';

// Een spiegelend vlak (glas, gepolijste steen) vlak bij een lamp geeft pieken boven het bereik van de
// half-float beeldbuffer (65504). Die worden oneindig, de bloom verspreidt ze en het hele beeld wordt zwart.
// Daarom begrenst elke standaardshader zijn uitvoer ruim onder die grens.
THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace(
  'gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
  'gl_FragColor = vec4( min( outgoingLight, vec3( 8000.0 ) ), diffuseColor.a );',
);

export type Quality = 'hoog' | 'midden' | 'laag';

export function detectQuality(): Quality {
  const q = new URLSearchParams(location.search).get('q');
  if (q === 'hoog' || q === 'midden' || q === 'laag') return q;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600;
  return mobile ? 'laag' : 'hoog';
}

export class Renderer {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  ao: any;
  bloom: BloomEffect;
  tone: ToneMappingEffect;
  vignette!: VignetteEffect;
  exposure = 1;
  private renderPass: RenderPass;

  constructor(container: HTMLElement, public scene: THREE.Scene, public camera: THREE.PerspectiveCamera, public quality: Quality) {
    const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false, depth: true, preserveDrawingBuffer: false });
    const pr = quality === 'hoog' ? Math.min(window.devicePixelRatio, 1.5) : quality === 'midden' ? Math.min(window.devicePixelRatio, 1.25) : 1;
    r.setPixelRatio(pr);
    this.basePR = pr;
    r.setSize(container.clientWidth, container.clientHeight);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.localClippingEnabled = true;
    container.appendChild(r.domElement);
    this.renderer = r;

    const composer = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
    this.renderPass = new RenderPass(scene, camera);
    composer.addPass(this.renderPass);
    if (quality !== 'laag') {
      const w = container.clientWidth, h = container.clientHeight;
      const ao = new N8AOPostPass(scene, camera, w, h);
      ao.configuration.aoRadius = 0.9;
      ao.configuration.distanceFalloff = 0.5;
      ao.configuration.intensity = 2.2;
      ao.configuration.aoSamples = quality === 'hoog' ? 16 : 8;
      ao.configuration.denoiseSamples = quality === 'hoog' ? 8 : 4;
      ao.configuration.denoiseRadius = 10;
      ao.configuration.halfRes = quality !== 'hoog';
      ao.configuration.gammaCorrection = false;
      ao.configuration.color = new THREE.Color('#1a1410');
      composer.addPass(ao);
      this.ao = ao;
    }
    // optellen i.p.v. 'screen': screen met HDR-waarden boven 1 geeft roze kringen rond lampen
    this.bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, luminanceThreshold: 1.6, luminanceSmoothing: 0.4, intensity: 0.3, mipmapBlur: true, radius: 0.65 });
    // Khronos PBR Neutral: kleurtrouw voor materialen (AgX vlakt warme interieurs grijs af)
    this.tone = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });
    const vignette = new VignetteEffect({ offset: 0.32, darkness: 0.38 });
    this.vignette = vignette;
    composer.addPass(new EffectPass(camera, this.bloom, this.tone, vignette));
    composer.addPass(new EffectPass(camera, new SMAAEffect({ preset: quality === 'hoog' ? SMAAPreset.HIGH : SMAAPreset.MEDIUM })));
    this.composer = composer;
  }

  private basePR = 1;
  private photoOn = false;

  /** kwaliteit tijdens het gebruik bijstellen: pixelverhouding en ambient occlusion */
  setQuality(q: Quality) {
    this.quality = q;
    const dpr = window.devicePixelRatio;
    this.basePR = q === 'hoog' ? Math.min(dpr, 1.5) : q === 'midden' ? Math.min(dpr, 1.25) : Math.min(dpr, 0.85);
    this.applyPR();
    if (this.ao) {
      this.ao.enabled = q !== 'laag';
      this.ao.configuration.aoSamples = q === 'hoog' ? 16 : 8;
      this.ao.configuration.denoiseSamples = q === 'hoog' ? 8 : 4;
      this.ao.configuration.halfRes = q !== 'hoog';
    }
  }

  /** fotomodus: hogere resolutie en meer AO-stalen */
  setPhoto(on: boolean) {
    this.photoOn = on;
    this.applyPR();
    if (this.ao) {
      this.ao.configuration.aoSamples = on ? 32 : this.quality === 'hoog' ? 16 : 8;
      this.ao.configuration.denoiseSamples = on ? 12 : this.quality === 'hoog' ? 8 : 4;
      this.ao.configuration.halfRes = on ? false : this.quality !== 'hoog';
    }
  }

  private applyPR() {
    const pr = this.photoOn ? Math.min(2, window.devicePixelRatio * 1.5) : this.basePR;
    this.renderer.setPixelRatio(pr);
    const el = this.renderer.domElement.parentElement!;
    this.resize(el.clientWidth || window.innerWidth, el.clientHeight || window.innerHeight);
  }

  setExposure(e: number) {
    this.exposure = e;
    // de tonemapping in postprocessing gebruikt renderer.toneMappingExposure
    this.renderer.toneMappingExposure = e;
  }

  resize(w: number, h: number) {
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  render(dt: number) {
    this.composer.render(dt);
  }
}
