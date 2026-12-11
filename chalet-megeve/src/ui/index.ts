// Interfacelaag van Chalet Megève: DOM en 2D-canvas boven de 3D-scène.
// Alle 3D-acties lopen via UIHooks (zie contract.ts); de scène geeft haar toestand via update().
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import './style.css';
import './ui.css';

import type {
  CreateUI,
  FloorId,
  FloorInfo,
  FloorView,
  LightMode,
  NavMode,
  RoomInfo,
  UIData,
  UIHandle,
  UIHooks,
  UIState,
} from './contract';
import { ICON } from './icons';
import { Minimap } from './minimap';
import { FLOOR_ORDER, FLOOR_SHORT, LIGHT_LABEL, NAV_LABEL, fmtArea, fmtLevel, slug } from './format';

export type { UIData, UIHooks, UIHandle, UIState } from './contract';
export { buildUIData } from './data';

type Quality = 'hoog' | 'midden' | 'laag';

/** kleurstaal per materiaal (uit de design bible) */
const SWATCH: [RegExp, string][] = [
  [/oud eiken|vieux bois/i, '#7d5e40'],
  [/lariks/i, '#a9774b'],
  [/kalkpleister/i, '#e4dacb'],
  [/bourgogne|kalksteen/i, '#d8cdb8'],
  [/leisteen/i, '#3e4144'],
  [/lauze/i, '#5e5f5c'],
  [/brons/i, '#8a6a44'],
  [/staal/i, '#4a4541'],
  [/boucl/i, '#e9e2d3'],
  [/linnen/i, '#e2d8c3'],
  [/wol/i, '#c2a782'],
  [/cognac|leer/i, '#9a5b2e'],
  [/schapenvacht/i, '#f1ebdd'],
  [/travertijn|wellnesssteen/i, '#d9c9ae'],
  [/mozaïek|mozaiek/i, '#6d7a74'],
  [/breuksteen/i, '#7f786c'],
];
const swatch = (m: string) => SWATCH.find(([re]) => re.test(m))?.[1] ?? '#9c7448';

const FLOOR_TEXT: Record<FloorView, { style: string; chips: string[] }> = {
  RDC: {
    style: 'Ontvangst, wellness en sport, verdeeld over drie peilen in de helling.',
    chips: ['Pierre de Bourgogne kalksteen', 'Lariks', 'Travertijn-achtige wellnesssteen'],
  },
  R1: {
    style: 'Vijf slaapkamers, elk met een eigen badkamer, verdeeld over twee halve verdiepingen.',
    chips: ['Oud eiken', 'Kalkpleister', 'Linnen', 'Gekookte wol'],
  },
  R2: {
    style: 'De leefverdieping onder het dak: salon, eetkamer, keuken, bibliotheek en loggia.',
    chips: ['Oud eiken', 'Lauze', 'Bouclé', 'Cognac leer'],
  },
  buiten: {
    style: 'Een gevel in verweerd lariks en oud hout op een sokkel van breuksteen, onder twee daken in lauze.',
    chips: ['Lauze', 'Lariks', 'Oud eiken', 'Breuksteen'],
  },
};

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function levelSpan(f: FloorInfo | undefined): string {
  if (!f || !f.levels.length) return '';
  const lo = f.levels[0], hi = f.levels[f.levels.length - 1];
  return lo === hi ? fmtLevel(lo) : `${fmtLevel(lo)} · ${fmtLevel(hi)}`;
}

interface Seg<T extends string> {
  el: HTMLElement;
  set(v: T | null): void;
}

function seg<T extends string>(
  cls: string,
  opts: { v: T; html: string; tip?: string; label?: string }[],
  pick: (v: T) => void,
): Seg<T> {
  const el = h('div', 'cm-seg ' + cls);
  el.setAttribute('role', 'group');
  const btns = opts.map((o) => {
    const b = h('button', '', o.html);
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    if (o.tip) b.dataset.tip = o.tip;
    if (o.label) b.setAttribute('aria-label', o.label);
    b.addEventListener('click', () => pick(o.v));
    el.appendChild(b);
    return b;
  });
  let cur: T | null = null;
  return {
    el,
    set(v) {
      if (v === cur) return;
      cur = v;
      opts.forEach((o, i) => btns[i].setAttribute('aria-pressed', String(o.v === v)));
    },
  };
}

export const createUI: CreateUI = (root: HTMLElement, data: UIData, hooks: UIHooks): UIHandle => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const debug = params.has('debug');
  const roomById = new Map<string, RoomInfo>(data.rooms.map((r) => [r.id, r]));
  const floorById = new Map<FloorId, FloorInfo>(data.floors.map((f) => [f.id, f]));
  const listed = data.rooms.filter((r) => r.listed);

  const st: UIState = {
    roomId: null,
    floor: 'RDC',
    nav: 'orbit',
    light: 'dag',
    cam: { x: 0, z: 0, y: 0, yaw: 0 },
    fps: 0,
    moving: false,
    tourIndex: null,
    nearLift: false,
  };
  let started = false;
  let isReady = false;
  let photo = false;
  let helpOpen = false;
  let listOpen = false;
  let quality: Quality | null = null;
  let mobile = false;

  const ui = h('div', 'cm-ui');
  ui.setAttribute('lang', 'nl');
  root.appendChild(ui);

  // ---------------------------------------------------------------- introscherm
  const intro = h('div', 'cm-intro');
  intro.setAttribute('role', 'dialog');
  intro.setAttribute('aria-label', 'Chalet Megève');
  intro.appendChild(planSvg(data));
  intro.appendChild(h('div', 'cm-intro-veil'));
  const allLevels = new Set<number>();
  data.floors.forEach((f) => f.levels.forEach((l) => allLevels.add(l)));
  const facts = [`${data.floors.length} verdiepingen`, `${allLevels.size} peilen`, `${listed.length} ruimtes`];
  const inner = h(
    'div',
    'cm-intro-inner',
    `<div class="cm-label">Megève · Haute-Savoie</div>
     <h1 class="cm-intro-title">Chalet Megève</h1>
     <div class="cm-intro-rule"></div>
     <div class="cm-intro-load" role="status" aria-live="polite">
       <div class="cm-progress"><i></i></div>
       <div class="cm-intro-msg"><span class="cm-msg">Laden</span><span class="cm-num cm-pct">0%</span></div>
     </div>
     <div class="cm-intro-ready">
       <p class="cm-intro-sub">Een rondgang door een hedendaags chalet van hout, steen en licht.</p>
       <div class="cm-intro-facts">${facts.map((f) => `<span>${f}</span>`).join('<i></i>')}</div>
       <ul class="cm-legend"></ul>
       <div class="cm-cta-wrap"><button type="button" class="cm-cta">${ICON.play}<span>Start de rondleiding</span></button></div>
     </div>`,
  );
  intro.appendChild(inner);
  intro.appendChild(
    h(
      'div',
      'cm-intro-foot',
      '<span>Indicatieve ontwerpvisualisatie</span><span>Plan-boven wijst naar het noordoosten</span>',
    ),
  );
  ui.appendChild(intro);
  const bar = inner.querySelector<HTMLElement>('.cm-progress i')!;
  const msgEl = inner.querySelector<HTMLElement>('.cm-msg')!;
  const pctEl = inner.querySelector<HTMLElement>('.cm-pct')!;
  const legend = inner.querySelector<HTMLElement>('.cm-legend')!;
  const cta = inner.querySelector<HTMLButtonElement>('.cm-cta')!;
  cta.addEventListener('click', () => start());

  const kbd = (k: string) => `<span class="cm-kbd">${k}</span>`;
  const leg = (k: string, t: string, sub: string) =>
    `<span class="cm-leg-k">${k}</span><span class="cm-leg-t">${t}</span><span class="cm-leg-s">${sub}</span>`;
  const legendDesktop = [
    leg(['W', 'A', 'S', 'D'].map(kbd).join(''), 'Wandelen', 'of de pijltjes'),
    leg(ICON.mouse, 'Kijken', 'muis slepen'),
    leg(kbd('Scroll'), 'Zoomen', 'muiswiel'),
    leg(ICON.target, 'Erheen gaan', 'klik op de vloer'),
    leg(['1', '2', '3', '0'].map(kbd).join(''), 'Verdiepingen', '0 is buiten'),
  ];
  const legendMobile = [
    leg(ICON.joystick, 'Wandelen', 'joystick links'),
    leg(ICON.drag, 'Kijken', 'vegen'),
    leg(ICON.target, 'Erheen gaan', 'tik op de vloer'),
  ];

  // ---------------------------------------------------------------- chrome
  const chrome = h('div', 'cm-chrome');
  ui.appendChild(chrome);

  // bovenbalk
  const top = h('header', 'cm-top');
  chrome.appendChild(top);

  const left = h('div', 'cm-panel cm-left');
  left.innerHTML = `<div class="cm-brand"><span class="cm-brand-name">Chalet Megève</span><span class="cm-brand-sub">Interactieve rondgang</span></div>`;
  const listToggle = h(
    'button',
    'cm-rooms-toggle',
    `${ICON.list}<span>Ruimtes</span><span class="cm-count cm-num">${listed.length}</span><span class="cm-kbd cm-key">M</span><span class="cm-chev">${ICON.chevron}</span>`,
  );
  listToggle.type = 'button';
  listToggle.setAttribute('aria-expanded', 'false');
  listToggle.addEventListener('click', () => toggleList());
  left.appendChild(listToggle);
  const collapse = h('div', 'cm-collapse');
  const collapseInner = h('div');
  collapse.appendChild(collapseInner);
  left.appendChild(collapse);
  top.appendChild(left);

  const floorSeg = seg<FloorView>(
    'cm-floors cm-panel',
    (['RDC', 'R1', 'R2', 'buiten'] as FloorView[]).map((f) => ({
      v: f,
      html: `<span class="cm-floor-name">${FLOOR_SHORT[f]}</span><span class="cm-floor-lv cm-num">${
        f === 'buiten' ? 'Exterieur' : levelSpan(floorById.get(f))
      }</span>`,
      label: f === 'buiten' ? 'Buiten' : floorById.get(f)?.name,
    })),
    (f) => setFloor(f),
  );
  floorSeg.el.setAttribute('aria-label', 'Verdieping');
  top.appendChild(floorSeg.el);

  const modes = h('div', 'cm-panel cm-modes');
  const navSeg = seg<NavMode>(
    'cm-nav',
    (['wandel', 'orbit', 'doorsnede'] as NavMode[]).map((m) => ({
      v: m,
      html: `${ICON[m]}<span class="cm-nav-name">${NAV_LABEL[m]}</span>`,
      label: NAV_LABEL[m],
    })),
    (m) => setNav(m),
  );
  navSeg.el.setAttribute('aria-label', 'Navigatie');
  const lightSeg = seg<LightMode>(
    'cm-light is-icons',
    (['dag', 'schemering', 'nacht'] as LightMode[]).map((m) => ({
      v: m,
      html: `${ICON[m]}<span class="cm-light-name">${LIGHT_LABEL[m]}</span>`,
      tip: `${LIGHT_LABEL[m]}  (L)`,
      label: LIGHT_LABEL[m],
    })),
    (m) => setLight(m),
  );
  lightSeg.el.setAttribute('aria-label', 'Licht');
  const navLabel = h('div', 'cm-label cm-seg-label', 'Navigatie');
  const lightLabel = h('div', 'cm-label cm-seg-label', 'Licht');
  modes.append(navLabel, navSeg.el, h('div', 'cm-divider'), lightLabel, lightSeg.el);
  top.appendChild(modes);

  const menuBtn = h('button', 'cm-panel cm-menu-btn', ICON.sliders);
  menuBtn.type = 'button';
  menuBtn.setAttribute('aria-label', 'Weergave');
  menuBtn.addEventListener('click', () => openSheet(menuSheet));
  top.appendChild(menuBtn);

  // ruimtelijst
  const roomList = h('div', 'cm-roomlist');
  roomList.setAttribute('role', 'list');
  const roomBtns = new Map<string, HTMLButtonElement>();
  for (const fid of FLOOR_ORDER) {
    const f = floorById.get(fid);
    const rooms = listed.filter((r) => r.floor === fid);
    if (!f || !rooms.length) continue;
    const g = h('div', 'cm-group');
    g.appendChild(
      h('div', 'cm-group-head', `<span class="cm-group-name">${esc(f.name)}</span><span class="cm-group-fr">${esc(f.nameFr)}</span>`),
    );
    const levels = [...new Set(rooms.map((r) => r.level))].sort((a, b) => a - b);
    for (const lv of levels) {
      g.appendChild(h('div', 'cm-sub cm-num', `Peil ${fmtLevel(lv)}`));
      for (const r of rooms.filter((x) => x.level === lv).sort((a, b) => b.area - a.area)) {
        const b = h(
          'button',
          'cm-room',
          `<span class="cm-room-nl">${esc(r.name)}</span><span class="cm-room-fr">${esc(r.nameFr)}</span><span class="cm-room-area cm-num">${fmtArea(
            r.area,
          )}<small>m²</small></span>`,
        );
        b.type = 'button';
        b.setAttribute('role', 'listitem');
        b.addEventListener('click', () => {
          hooks.goToRoom(r.id);
          if (mobile) closeSheets();
        });
        roomBtns.set(r.id, b);
        g.appendChild(b);
      }
    }
    roomList.appendChild(g);
  }
  collapseInner.appendChild(roomList);

  // minimap
  const mapPanel = h('section', 'cm-panel cm-map');
  mapPanel.setAttribute('aria-label', 'Plattegrond');
  const mapHead = h(
    'div',
    'cm-map-head',
    `<div class="cm-map-title"><span class="cm-label cm-map-short">RDC</span><span class="cm-map-floor"></span></div>
     <div class="cm-compass" title="Noorden"><div class="cm-compass-rot" style="transform: rotate(${-data.northBearingDeg}deg)">${ICON.north}<span class="cm-compass-n">N</span></div></div>`,
  );
  mapPanel.appendChild(mapHead);
  const mapBody = h('div', 'cm-map-body');
  mapPanel.appendChild(mapBody);
  const mapFoot = h('div', 'cm-map-foot', `<span class="cm-map-hover"></span><span class="cm-map-scale cm-num"><i></i>5 m</span>`);
  mapPanel.appendChild(mapFoot);
  chrome.appendChild(mapPanel);
  const mapShort = mapHead.querySelector<HTMLElement>('.cm-map-short')!;
  const mapFloorName = mapHead.querySelector<HTMLElement>('.cm-map-floor')!;
  const mapHover = mapFoot.querySelector<HTMLElement>('.cm-map-hover')!;
  const mapScale = mapFoot.querySelector<HTMLElement>('.cm-map-scale i')!;
  let hovered: RoomInfo | null = null;
  const minimap = new Minimap(
    mapBody,
    data,
    (id) => hooks.goToRoom(id),
    (r) => {
      hovered = r;
      renderMapFoot();
    },
  );
  mapHead.addEventListener('click', () => {
    if (mobile) mapPanel.classList.toggle('is-collapsed');
  });

  // infopaneel
  const info = h('section', 'cm-panel cm-info');
  info.setAttribute('aria-live', 'polite');
  const infoHead = h('div', 'cm-info-head');
  const infoTop = h('div', 'cm-info-top');
  const infoEyebrow = h('span', 'cm-label cm-num');
  const infoArea = h('span', 'cm-info-area cm-num');
  infoTop.append(infoEyebrow, infoArea);
  const infoName = h('h2', 'cm-info-name');
  const infoFr = h('div', 'cm-info-fr');
  const infoChev = h('span', 'cm-info-chev', ICON.chevron);
  infoHead.append(infoTop, infoName, infoFr, infoChev);
  const infoBody = h('div', 'cm-info-body');
  info.append(infoHead, infoBody);
  infoHead.addEventListener('click', () => {
    if (mobile) info.classList.toggle('is-expanded');
  });
  chrome.appendChild(info);

  // dock
  const dock = h('div', 'cm-panel cm-dock');
  const roomsBtn = h('button', 'cm-mobile-only', `${ICON.list}<span class="cm-btn-label">Ruimtes</span>`);
  roomsBtn.type = 'button';
  roomsBtn.setAttribute('aria-label', 'Ruimtes');
  roomsBtn.addEventListener('click', () => toggleList());
  const tourBtn = h('button', 'cm-tour-btn', `<span class="cm-ico-wrap">${ICON.play}</span><span class="cm-btn-label">Rondleiding</span>${kbd('T')}`);
  tourBtn.type = 'button';
  tourBtn.setAttribute('aria-label', 'Begeleide rondleiding');
  tourBtn.addEventListener('click', () => toggleTour());
  const photoBtn = h('button', '', `${ICON.camera}<span class="cm-btn-label">Fotomodus</span>${kbd('P')}`);
  photoBtn.type = 'button';
  photoBtn.setAttribute('aria-label', 'Fotomodus');
  photoBtn.addEventListener('click', () => setPhoto(true));
  const helpBtn = h('button', 'cm-desktop-only', `${ICON.keys}<span class="cm-btn-label">Bediening</span>${kbd('H')}`);
  helpBtn.type = 'button';
  helpBtn.setAttribute('aria-label', 'Bediening');
  helpBtn.addEventListener('click', () => setHelp(!helpOpen));
  dock.append(roomsBtn, tourBtn, photoBtn, helpBtn);
  chrome.appendChild(dock);

  // stapel: meldingen, vertelling, lift
  const stack = h('div', 'cm-stack');
  const toasts = h('div', 'cm-toasts');
  toasts.setAttribute('role', 'status');
  toasts.setAttribute('aria-live', 'polite');
  const caption = h('div', 'cm-panel cm-caption');
  caption.setAttribute('aria-live', 'polite');
  const capMeta = h('div', 'cm-caption-meta cm-label');
  const capText = h('p', 'cm-caption-text');
  const capSteps = h('div', 'cm-progress-steps');
  data.tour.forEach(() => capSteps.appendChild(h('i')));
  caption.append(capMeta, capText, capSteps);
  const lift = h('div', 'cm-panel cm-lift');
  lift.innerHTML = `<span class="cm-label">Lift</span>`;
  const liftDown = h('button', '', `${ICON.liftDown}<span>Asc. RDC</span>`);
  liftDown.type = 'button';
  liftDown.addEventListener('click', () => hooks.lift('RDC'));
  const liftUp = h('button', '', `${ICON.liftUp}<span>Asc. R+2</span>`);
  liftUp.type = 'button';
  liftUp.addEventListener('click', () => hooks.lift('R2'));
  lift.append(liftDown, liftUp);
  stack.append(toasts, caption, lift);
  chrome.appendChild(stack);

  // joystick
  const joy = h('div', 'cm-joy');
  joy.setAttribute('aria-label', 'Joystick: slepen om te wandelen');
  const knob = h('div', 'cm-joy-knob');
  joy.appendChild(knob);
  chrome.appendChild(joy);
  setupJoystick();

  // fps
  const fpsEl = h('div', 'cm-fps cm-num');
  if (debug) chrome.appendChild(fpsEl);

  // mobiele bladen
  const roomsSheet = sheet('Ruimtes');
  const menuSheet = sheet('Weergave');
  const qualityMenu = qualitySeg();
  const menuExtra = h('div', 'cm-sheet-extra');
  const menuHelp = h('button', '', `${ICON.keys}<span>Bediening</span>`);
  menuHelp.type = 'button';
  menuHelp.addEventListener('click', () => {
    closeSheets();
    setHelp(true);
  });
  menuExtra.appendChild(menuHelp);
  const menuQualityWrap = h('div', '');
  menuQualityWrap.style.padding = '0 16px 4px';
  const ql = h('div', 'cm-label cm-seg-label', 'Beeldkwaliteit');
  ql.style.display = 'block';
  ql.style.padding = '12px 2px 6px';
  qualityMenu.el.style.border = '1px solid var(--cm-line-soft)';
  qualityMenu.el.style.borderRadius = 'var(--cm-r)';
  menuQualityWrap.append(ql, qualityMenu.el);
  [...qualityMenu.el.children].forEach((b) => ((b as HTMLElement).style.flex = '1'));
  menuSheet.body.append(menuQualityWrap, menuExtra);

  // fotomodus
  const photoBar = h('div', 'cm-panel cm-photobar');
  const saveBtn = h('button', 'cm-save', `${ICON.download}<span>Foto bewaren</span>`);
  saveBtn.type = 'button';
  saveBtn.addEventListener('click', () => void savePhoto());
  const exitBtn = h('button', 'cm-close', ICON.close);
  exitBtn.type = 'button';
  exitBtn.setAttribute('aria-label', 'Fotomodus sluiten');
  exitBtn.dataset.tip = 'Sluiten  (Esc)';
  exitBtn.dataset.tipUp = '';
  photoBar.append(saveBtn, exitBtn);
  exitBtn.addEventListener('click', () => setPhoto(false));
  ui.appendChild(photoBar);
  const flash = h('div', 'cm-flash');
  ui.appendChild(flash);

  // hulp
  const help = h('div', 'cm-help');
  const helpCard = h('div', 'cm-panel cm-help-card');
  helpCard.setAttribute('role', 'dialog');
  helpCard.setAttribute('aria-label', 'Bediening');
  helpCard.tabIndex = -1;
  helpCard.innerHTML = `
    <div class="cm-label">Chalet Megève</div>
    <h2 class="cm-help-title">Bediening</h2>
    <div class="cm-help-grid">
      <section><h3 class="cm-label">Muis en toetsenbord</h3><dl>
        <div><dt>${['W', 'A', 'S', 'D'].map(kbd).join('')} ${['↑', '←', '↓', '→'].map(kbd).join('')}</dt><dd>Wandelen</dd></div>
        <div><dt>${kbd('Slepen')}</dt><dd>Rondkijken</dd></div>
        <div><dt>${kbd('Scroll')}</dt><dd>Zoomen</dd></div>
        <div><dt>${kbd('Klik')}</dt><dd>Op de vloer: erheen gaan</dd></div>
      </dl></section>
      <section><h3 class="cm-label">Tablet en telefoon</h3><dl>
        <div><dt>${kbd('Joystick')}</dt><dd>Links onderaan: wandelen</dd></div>
        <div><dt>${kbd('Vegen')}</dt><dd>Rondkijken</dd></div>
        <div><dt>${kbd('Tik')}</dt><dd>Op de vloer: erheen gaan</dd></div>
        <div><dt>${kbd('Knijpen')}</dt><dd>Zoomen</dd></div>
      </dl></section>
      <section><h3 class="cm-label">Sneltoetsen</h3><dl>
        <div><dt>${['1', '2', '3'].map(kbd).join('')} ${kbd('0')}</dt><dd>RDC, R+1, R+2 en buiten</dd></div>
        <div><dt>${kbd('L')}</dt><dd>Licht: dag, schemering, nacht</dd></div>
        <div><dt>${kbd('M')} ${kbd('T')} ${kbd('P')}</dt><dd>Ruimtes, rondleiding, fotomodus</dd></div>
        <div><dt>${kbd('H')} ${kbd('Esc')}</dt><dd>Deze hulp, sluiten</dd></div>
      </dl></section>
    </div>
    <div class="cm-help-foot"><span class="cm-label">Beeldkwaliteit</span></div>`;
  const helpClose = h('button', 'cm-help-close', ICON.close);
  helpClose.type = 'button';
  helpClose.setAttribute('aria-label', 'Sluiten');
  helpClose.addEventListener('click', () => setHelp(false));
  helpCard.appendChild(helpClose);
  const qualityHelp = qualitySeg();
  helpCard.querySelector('.cm-help-foot')!.appendChild(qualityHelp.el);
  help.appendChild(helpCard);
  help.addEventListener('click', (e) => {
    if (e.target === help) setHelp(false);
  });
  ui.appendChild(help);

  // knoppen na een muisklik loslaten, zodat het toetsenbord naar de scène blijft gaan
  ui.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b && (e as MouseEvent).detail > 0) b.blur();
  });

  // ---------------------------------------------------------------- acties
  function start() {
    if (started || !isReady) return;
    started = true;
    ui.classList.add('is-started');
    hooks.start();
    sizeLayout();
  }

  function setFloor(f: FloorView) {
    st.floor = f;
    hooks.setFloor(f);
    render();
  }
  function setNav(m: NavMode) {
    st.nav = m;
    hooks.setNav(m);
    render();
  }
  function setLight(m: LightMode) {
    st.light = m;
    hooks.setLightMode(m);
    render();
  }
  function setQuality(q: Quality) {
    quality = q;
    hooks.setQuality(q);
    qualityHelp.set(q);
    qualityMenu.set(q);
    toast(`Beeldkwaliteit: ${q}`);
  }
  function cycleLight() {
    const order: LightMode[] = ['dag', 'schemering', 'nacht'];
    const next = order[(order.indexOf(st.light) + 1) % order.length];
    setLight(next);
    toast(LIGHT_LABEL[next]);
  }
  function toggleTour() {
    const on = st.tourIndex === null;
    hooks.tour(on);
    st.tourIndex = on ? 0 : null;
    render();
  }
  function toggleList(force?: boolean) {
    if (mobile) {
      if (roomsSheet.el.classList.contains('is-open') && force !== true) closeSheets();
      else openSheet(roomsSheet);
      return;
    }
    listOpen = force ?? !listOpen;
    left.classList.toggle('is-open', listOpen);
    listToggle.setAttribute('aria-expanded', String(listOpen));
    if (listOpen) scrollCurrentIntoView();
  }
  function setHelp(on: boolean) {
    helpOpen = on;
    ui.classList.toggle('is-help', on);
    if (on) helpCard.focus({ preventScroll: true });
  }
  function setPhoto(on: boolean) {
    if (photo === on) return;
    photo = on;
    if (on) {
      setHelp(false);
      closeSheets();
    }
    ui.classList.toggle('is-photo', on);
    hooks.setPhotoMode(on);
    joyRelease();
  }
  async function savePhoto() {
    flash.classList.remove('is-on');
    void flash.offsetWidth;
    flash.classList.add('is-on');
    try {
      const url = await hooks.snapshot();
      const r = st.roomId ? roomById.get(st.roomId) : undefined;
      const name = r ? r.name : st.floor === 'buiten' ? 'buiten' : floorById.get(st.floor as FloorId)?.name ?? 'chalet';
      const a = document.createElement('a');
      a.href = url;
      a.download = `chalet-megeve-${slug(name) || 'chalet'}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('Foto bewaard');
    } catch {
      toast('De foto kon niet bewaard worden');
    }
  }

  function toast(msg: string) {
    const t = h('div', 'cm-toast');
    t.textContent = msg;
    toasts.appendChild(t);
    while (toasts.children.length > 3) toasts.firstElementChild!.remove();
    window.setTimeout(() => {
      t.classList.add('is-out');
      window.setTimeout(() => t.remove(), 280);
    }, 2500);
  }

  // ---------------------------------------------------------------- bladen
  function sheet(title: string) {
    const el = h('div', 'cm-panel cm-sheet');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', title);
    const head = h('div', 'cm-sheet-head', `<span class="cm-sheet-title">${title}</span>`);
    const close = h('button', 'cm-sheet-close', ICON.close);
    close.type = 'button';
    close.setAttribute('aria-label', 'Sluiten');
    close.addEventListener('click', () => closeSheets());
    head.appendChild(close);
    const body = h('div', 'cm-sheet-body');
    el.append(head, body);
    chrome.appendChild(el);
    return { el, body };
  }
  function openSheet(s: { el: HTMLElement }) {
    closeSheets();
    s.el.classList.add('is-open');
    if (s === roomsSheet) scrollCurrentIntoView();
  }
  function closeSheets() {
    roomsSheet.el.classList.remove('is-open');
    menuSheet.el.classList.remove('is-open');
  }

  function qualitySeg(): Seg<Quality> {
    return seg<Quality>(
      'cm-quality',
      (['hoog', 'midden', 'laag'] as Quality[]).map((q) => ({ v: q, html: q.charAt(0).toUpperCase() + q.slice(1) })),
      (q) => setQuality(q),
    );
  }

  // ---------------------------------------------------------------- joystick
  let joyActive = false;
  let joyId = -1;
  let jx = 0;
  let jy = 0;
  let joyRaf = 0;
  function setupJoystick() {
    joy.addEventListener('pointerdown', (e) => {
      joyActive = true;
      joyId = e.pointerId;
      joy.setPointerCapture(e.pointerId);
      joy.classList.add('is-active');
      joyMove(e);
      e.preventDefault();
      if (!joyRaf) joyLoop();
    });
    joy.addEventListener('pointermove', (e) => {
      if (joyActive && e.pointerId === joyId) joyMove(e);
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId === joyId) joyRelease();
    };
    joy.addEventListener('pointerup', end);
    joy.addEventListener('pointercancel', end);
    joy.addEventListener('lostpointercapture', end);
  }
  function joyMove(e: PointerEvent) {
    const r = joy.getBoundingClientRect();
    const R = r.width / 2 - 14;
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const L = Math.hypot(dx, dy);
    if (L > R) {
      dx = (dx / L) * R;
      dy = (dy / L) * R;
    }
    jx = dx / R;
    jy = -dy / R;
    // kleine dode zone
    if (Math.hypot(jx, jy) < 0.08) jx = jy = 0;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  function joyLoop() {
    if (!joyActive) {
      joyRaf = 0;
      return;
    }
    hooks.joystick(jx, jy);
    joyRaf = requestAnimationFrame(joyLoop);
  }
  function joyRelease() {
    if (!joyActive) return;
    joyActive = false;
    joyId = -1;
    jx = jy = 0;
    joy.classList.remove('is-active');
    knob.style.transform = '';
    if (joyRaf) cancelAnimationFrame(joyRaf);
    joyRaf = 0;
    hooks.joystick(0, 0);
  }

  // ---------------------------------------------------------------- toetsenbord
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    if (!started) {
      if ((e.key === 'Enter' || e.key === ' ') && isReady && document.activeElement !== cta) start();
      return;
    }
    if (e.key === 'Escape') {
      if (photo) setPhoto(false);
      else if (helpOpen) setHelp(false);
      else if (roomsSheet.el.classList.contains('is-open') || menuSheet.el.classList.contains('is-open')) closeSheets();
      else if (listOpen) toggleList(false);
      return;
    }
    if (e.repeat) return;
    const code = e.code;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (photo && k !== 'p') return;
    if (code === 'Digit1' || code === 'Numpad1' || k === '1') setFloor('RDC');
    else if (code === 'Digit2' || code === 'Numpad2' || k === '2') setFloor('R1');
    else if (code === 'Digit3' || code === 'Numpad3' || k === '3') setFloor('R2');
    else if (code === 'Digit0' || code === 'Numpad0' || k === '0') setFloor('buiten');
    else if (k === 'l') cycleLight();
    else if (k === 'm') toggleList();
    else if (k === 'p') setPhoto(!photo);
    else if (k === 't') toggleTour();
    else if (k === 'h') setHelp(!helpOpen);
  });

  // ---------------------------------------------------------------- weergave
  const mqNarrow = window.matchMedia('(max-width: 820px)');
  const mqCoarse = window.matchMedia('(pointer: coarse)');
  function applyLayout() {
    const m = mqNarrow.matches || mqCoarse.matches;
    if (m !== mobile || !ui.dataset.layout) {
      mobile = m;
      ui.dataset.layout = m ? 'mobile' : 'desktop';
      ui.classList.toggle('cm-mobile', m);
      closeSheets();
      if (m) {
        roomsSheet.body.appendChild(roomList);
        menuSheet.body.prepend(modes);
        left.classList.remove('is-open');
        listOpen = false;
      } else {
        collapseInner.appendChild(roomList);
        top.insertBefore(modes, menuBtn);
        info.classList.remove('is-expanded');
        mapPanel.classList.remove('is-collapsed');
      }
      legend.innerHTML = (m ? legendMobile : legendDesktop).map((x) => `<li>${x}</li>`).join('');
    }
    sizeLayout();
  }
  function sizeLayout() {
    // ruimtelijst niet over de minimap laten lopen
    const listTop = collapse.getBoundingClientRect().top;
    const mapTop = mapPanel.getBoundingClientRect().top || window.innerHeight - 260;
    ui.style.setProperty('--cm-list-max', Math.max(160, mapTop - listTop - 16) + 'px');
    ui.style.setProperty('--cm-sheet-h', (mobile ? info.offsetHeight : 0) + 'px');
    mapScale.style.width = Math.max(8, minimapPxPerM() * 5) + 'px';
  }
  function minimapPxPerM() {
    const b = data.bounds;
    const w = mapBody.clientWidth || 300;
    const hgt = w * minimap.aspect;
    return Math.min(w / (b.x1 - b.x0 + 2.4), hgt / (b.z1 - b.z0 + 2.4));
  }
  mqNarrow.addEventListener('change', applyLayout);
  mqCoarse.addEventListener('change', applyLayout);
  window.addEventListener('resize', () => sizeLayout());
  new ResizeObserver(() => sizeLayout()).observe(info);
  applyLayout();

  function scrollCurrentIntoView() {
    const b = st.roomId ? roomBtns.get(st.roomId) : undefined;
    if (b) requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest' }));
  }

  function mapFloor(): FloorId {
    const room = st.roomId ? roomById.get(st.roomId) : undefined;
    if (st.nav === 'wandel' && room) return room.floor;
    if (st.floor !== 'buiten') return st.floor;
    if (room) return room.floor;
    if (st.nav === 'wandel') return st.cam.y < 3.3 ? 'RDC' : st.cam.y < 5.9 ? 'R1' : 'R2';
    return 'RDC';
  }

  function renderMapFoot() {
    const r = hovered ?? (st.roomId ? roomById.get(st.roomId) : undefined) ?? null;
    mapHover.textContent = r ? `${r.name} · ${fmtArea(r.area)} m²` : 'Klik op een ruimte';
    mapHover.style.opacity = hovered ? '1' : '0.7';
  }

  let infoKey = '';
  function renderInfo() {
    const room = st.roomId ? roomById.get(st.roomId) : undefined;
    const key = room ? room.id : 'floor:' + st.floor;
    if (key === infoKey) return;
    const first = infoKey === '';
    infoKey = key;
    let eyebrow: string, name: string, fr: string, area: string, chips: string[], style: string;
    if (room) {
      eyebrow = `${FLOOR_SHORT[room.floor]} · peil ${fmtLevel(room.level)}`;
      name = room.name;
      fr = room.nameFr;
      area = `${fmtArea(room.area)}<small>m²</small>`;
      chips = room.materials;
      style = room.style;
    } else if (st.floor === 'buiten') {
      eyebrow = 'Buiten · terrein';
      name = 'Het chalet';
      fr = 'Extérieur';
      area = '';
      chips = FLOOR_TEXT.buiten.chips;
      style = FLOOR_TEXT.buiten.style;
    } else {
      const f = floorById.get(st.floor)!;
      const sum = listed.filter((r) => r.floor === f.id).reduce((s, r) => s + r.area, 0);
      eyebrow = `${FLOOR_SHORT[f.id]} · peil ${levelSpan(f).replace(' · ', ' tot ')}`;
      name = f.name;
      fr = f.nameFr;
      area = `${fmtArea(sum).replace(/,\d$/, '')}<small>m²</small>`;
      chips = FLOOR_TEXT[f.id].chips;
      style = FLOOR_TEXT[f.id].style;
    }
    infoEyebrow.textContent = eyebrow;
    infoArea.innerHTML = area;
    infoName.textContent = name;
    infoFr.textContent = fr;
    infoBody.innerHTML = chips.length
      ? `<div class="cm-chips">${chips.map((c) => `<span class="cm-chip"><i style="background:${swatch(c)}"></i>${esc(c)}</span>`).join('')}</div><p class="cm-info-style">${esc(style)}</p>`
      : `<p class="cm-info-style">${esc(style)}</p>`;
    if (!first && !reduced.matches && started) {
      const ease = 'cubic-bezier(0.22, 0.7, 0.2, 1)';
      infoHead.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: ease });
      infoBody.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], {
        duration: 320,
        delay: 60,
        easing: ease,
        fill: 'backwards',
      });
    }
    sizeLayout();
  }

  let curRoom: string | null | undefined;
  let curMapFloor: FloorId | null = null;
  let curTour: number | null | undefined;
  let curLift: boolean | undefined;
  let curFps = -1;
  function render() {
    floorSeg.set(st.floor);
    navSeg.set(st.nav);
    lightSeg.set(st.light);
    ui.classList.toggle('is-walk', st.nav === 'wandel');
    if (st.nav !== 'wandel') joyRelease();
    renderInfo();

    if (st.roomId !== curRoom) {
      if (curRoom) roomBtns.get(curRoom)?.classList.remove('is-current');
      curRoom = st.roomId;
      if (curRoom) {
        const b = roomBtns.get(curRoom);
        b?.classList.add('is-current');
        if (b && (listOpen || roomsSheet.el.classList.contains('is-open'))) b.scrollIntoView({ block: 'nearest' });
      }
      renderMapFoot();
    }

    const mf = mapFloor();
    if (mf !== curMapFloor) {
      curMapFloor = mf;
      const f = floorById.get(mf);
      mapShort.textContent = FLOOR_SHORT[mf];
      mapFloorName.textContent = f ? f.name : '';
    }
    minimap.set(mf, st.roomId, st.cam);

    const ti = st.tourIndex;
    if (ti !== curTour) {
      curTour = ti;
      const on = ti !== null && ti >= 0 && ti < data.tour.length;
      caption.classList.toggle('is-on', on);
      tourBtn.classList.toggle('is-on', ti !== null);
      tourBtn.querySelector('.cm-ico-wrap')!.innerHTML = ti !== null ? ICON.stop : ICON.play;
      tourBtn.querySelector('.cm-btn-label')!.textContent = ti !== null ? 'Stop rondleiding' : 'Rondleiding';
      if (on) {
        const stop = data.tour[ti];
        const r = roomById.get(stop.roomId);
        const n = data.tour.length;
        capMeta.innerHTML = `<span>Rondleiding</span><span class="cm-sep"></span><span class="cm-num">${String(ti + 1).padStart(2, '0')} / ${String(
          n,
        ).padStart(2, '0')}</span>${r ? `<span class="cm-sep"></span><span class="cm-caption-room">${esc(r.name)}</span>` : ''}`;
        capText.textContent = stop.text;
        [...capSteps.children].forEach((c, i) => {
          c.classList.toggle('is-done', i < ti);
          c.classList.toggle('is-now', i === ti);
        });
        if (!reduced.matches)
          capText.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'cubic-bezier(0.22, 0.7, 0.2, 1)' });
      }
    }

    const showLift = st.nearLift;
    if (showLift !== curLift) {
      curLift = showLift;
      lift.classList.toggle('is-on', showLift);
    }

    if (debug && st.fps !== curFps) {
      curFps = st.fps;
      fpsEl.textContent = `${st.fps} fps`;
    }
  }
  render();

  // ---------------------------------------------------------------- handle
  return {
    update(s: UIState) {
      st.roomId = s.roomId;
      st.floor = s.floor;
      st.nav = s.nav;
      st.light = s.light;
      st.cam = s.cam;
      st.fps = s.fps;
      st.moving = s.moving;
      st.tourIndex = s.tourIndex;
      st.nearLift = s.nearLift;
      render();
    },
    setLoading(p: number, msg: string) {
      const v = Math.max(0, Math.min(1, p));
      bar.style.transform = `scaleX(${v})`;
      msgEl.textContent = msg;
      pctEl.textContent = `${Math.round(v * 100)}%`;
    },
    ready() {
      if (isReady) return;
      bar.style.transform = 'scaleX(1)';
      pctEl.textContent = '100%';
      window.setTimeout(
        () => {
          isReady = true;
          ui.classList.add('is-ready');
        },
        reduced.matches ? 0 : 320,
      );
    },
    toast,
  };
};

/** vage plattegrond van de leefverdieping als achtergrond van het introscherm */
function planSvg(data: UIData): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const b = data.bounds;
  const pad = 3;
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', 'cm-intro-plan');
  s.setAttribute('viewBox', `${b.x0 - pad} ${b.z0 - pad} ${b.x1 - b.x0 + 2 * pad} ${b.z1 - b.z0 + 2 * pad}`);
  s.setAttribute('aria-hidden', 'true');
  const d = (ring: [number, number][]) => 'M' + ring.map((p) => `${p[0].toFixed(3)} ${p[1].toFixed(3)}`).join('L') + 'Z';
  const floor = data.floors.find((f) => f.id === 'R2') ?? data.floors[0];
  const zones = document.createElementNS(NS, 'path');
  zones.setAttribute(
    'd',
    data.rooms
      .filter((r) => r.floor === floor.id)
      .map((r) => d(r.poly))
      .join(''),
  );
  zones.setAttribute('fill', 'rgba(199,164,106,0.025)');
  zones.setAttribute('stroke', 'rgba(199,164,106,0.16)');
  zones.setAttribute('stroke-width', '0.025');
  const walls = document.createElementNS(NS, 'path');
  walls.setAttribute('d', floor.outline.map(d).join(''));
  walls.setAttribute('fill', 'rgba(199,164,106,0.13)');
  walls.setAttribute('stroke', 'rgba(199,164,106,0.18)');
  walls.setAttribute('stroke-width', '0.02');
  s.append(zones, walls);
  return s;
}
