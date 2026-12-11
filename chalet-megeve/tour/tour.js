// Fotorealistische wandeling: toont per ruimte een of meer renders, met doorklikpunten, plattegrond en rondleiding.
(() => {
  const T = window.TOUR;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const app = $('#app'), viewer = $('#viewer'), loader = $('#loader');
  const layers = [$('#layerA'), $('#layerB')].map((root) => ({
    root, stage: $('.stage', root), img: $('img', root), video: $('video', root), hots: $('.hots', root),
    px: 0, py: 0, walk: null, arrive: null, born: 0, view: null,
  }));
  const rooms = T.rooms, byId = new Map(rooms.map((r) => [r.id, r]));
  const floorName = new Map(T.floors.map((f) => [f.id, f.name]));
  const order = T.order.filter((id) => byId.has(id));
  const AR = T.aspect || 16 / 9;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUR_HOLD = 9000;

  let cur = 0, state = { room: null, view: 0 }, busy = false, queued = null;
  let W = 1, H = 1, dw = 1, dh = 1;
  let pointer = { x: 0.5, y: 0.5, active: false }, drag = null, userPanned = false;
  let touring = false, tourIdx = 0, tourStart = 0, tourTimer = 0;

  // ---------------------------------------------------------------- beeldopbouw
  // Een staande telefoon toont van een liggend beeld maar een kwart van de breedte. Daarom draait de hele wandeling
  // daar een kwartslag: je kantelt het toestel en ziet het volledige beeld. Met de knop kan je terug naar staand.
  let rotPref = true;
  const small = () => W < 720 || app.classList.contains('rot');
  function applyRot() {
    const w = window.innerWidth, h = window.innerHeight;
    const phone = w < 620 && w / h < 0.72;
    const on = phone && rotPref;
    app.classList.toggle('can-rot', phone);
    app.classList.toggle('rot', on);
    app.style.width = on ? h + 'px' : '';
    app.style.height = on ? w + 'px' : '';
  }
  function layout() {
    applyRot();
    W = viewer.clientWidth; H = viewer.clientHeight;
    if (W / H >= AR) { dw = W; dh = W / AR; } else { dh = H; dw = H * AR; }
    for (const L of layers) { L.stage.style.width = dw + 'px'; L.stage.style.height = dh + 'px'; }
  }
  const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));

  function frame(now) {
    for (const L of layers) {
      if (!L.view) continue;
      const age = (now - L.born) / 1000;
      // trage zoom en lichte beweging, zodat het beeld leeft
      let s = L.view.top ? 1 : calm ? 1.02 : 1.025 + 0.02 * Math.sin(age / 7 + L.phase);
      const slackX = (dw * s - W) / 2, slackY = (dh * s - H) / 2;
      let tx, ty;
      if (L === layers[cur] && !L.walk) {
        if (drag || userPanned) { tx = L.px; ty = L.py; }
        else if (slackX > 80) { tx = calm ? 0 : 0.55 * Math.sin(age / 11 + L.phase); ty = 0; L.px = tx; L.py = ty; }
        else { tx = pointer.active ? (0.5 - pointer.x) * 1.6 : 0; ty = pointer.active ? (0.5 - pointer.y) * 1.6 : 0; }
        L.cx += (Math.max(-1, Math.min(1, tx)) - L.cx) * 0.06;
        L.cy += (Math.max(-1, Math.min(1, ty)) - L.cy) * 0.06;
      }
      let x = (W - dw * s) / 2 + L.cx * slackX, y = (H - dh * s) / 2 + L.cy * slackY;
      if (L.arrive) {
        const k = ease((now - L.arrive.t0) / 1500);
        const z = 1 + 0.09 * (1 - k);
        x = W / 2 + z * (x - W / 2); y = H / 2 + z * (y - H / 2); s *= z;
        if (k >= 1) L.arrive = null;
      }
      if (L.walk) {
        const k = ease((now - L.walk.t0) / 1100);
        const z = 1 + 0.55 * k;
        x = L.walk.qx + z * (x - L.walk.qx); y = L.walk.qy + z * (y - L.walk.qy); s *= z;
      }
      L.tx = x; L.ty = y; L.s = s;
      L.stage.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(5)})`;
    }
    if (++cullTick % 12 === 0) cullHots();
    if (touring) {
      const k = Math.min(1, (now - tourStart) / TOUR_HOLD);
      $('#tourbar i').style.width = ((tourIdx + k) / T.route.length) * 100 + '%';
    }
    requestAnimationFrame(frame);
  }

  // een klikpunt dat onder de titel, de tekst, de miniaturen of een pijl valt, verdwijnt: die ruimte staat ook bij de knoppen onder de tekst
  let cullTick = 0;
  function cullHots() {
    const L = layers[cur];
    if (!L || !L.hots.children.length || L.walk || L.arrive) return;
    const zones = [];
    for (const sel of ['#infoFloor', '#infoTitle', '#infoText', '#infoLinks', '#views', '#btnPrev', '#btnNext']) {
      const e = $(sel);
      const r = e && e.getBoundingClientRect();
      if (r && r.width && r.height) zones.push(r);
    }
    const pad = L.view.top ? 12 : 24;
    for (const b of L.hots.children) {
      const d = b.firstElementChild.getBoundingClientRect();
      const x = d.left + d.width / 2, y = d.top + d.height / 2;
      const hit = zones.some((r) => x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad);
      if (b.classList.contains('under') !== hit) { b.classList.toggle('under', hit); b.tabIndex = hit ? -1 : 0; }
    }
  }

  const preloaded = new Map();
  function preload(src) {
    if (!preloaded.has(src)) {
      preloaded.set(src, new Promise((res) => {
        const im = new Image();
        im.onload = () => (im.decode ? im.decode().then(() => res(src), () => res(src)) : res(src));
        im.onerror = () => res(src);
        im.src = src;
      }));
    }
    return preloaded.get(src);
  }

  function buildHots(L, room, view) {
    L.hots.innerHTML = '';
    for (const h of view.hot || []) {
      const to = byId.get(h.to);
      if (!to) continue;
      // naam links van het punt als het punt rechts in beeld staat of als er vlak rechts ervan nog een punt ligt
      const crowded = view.hot.some((g) => g !== h && g.x > h.x && g.x - h.x < 0.24 && Math.abs(g.y - h.y) < 0.08);
      const b = el('button', view.top ? 'hot mini' : 'hot' + (h.x > 0.72 || (crowded && h.x > 0.2) ? ' left' : ''), `<span class="hot-dot"></span><span class="hot-lbl">${h.label || to.name}</span>`);
      b.style.left = h.x * 100 + '%'; b.style.top = h.y * 100 + '%';
      b.title = 'Naar ' + to.name;
      b.addEventListener('click', (e) => { e.stopPropagation(); stopTour(); go(h.to, 0, { from: h }); });
      L.hots.appendChild(b);
    }
    // namen even tonen bij aankomst, daarna alleen bij aanwijzen
    const box = L.hots;
    setTimeout(() => { for (const e of box.children) e.classList.add('show'); }, 1300);
    setTimeout(() => { for (const e of box.children) e.classList.remove('show'); }, 5200);
  }

  /** toont een ruimte; opts.from is het doorklikpunt waar we naartoe lopen */
  // adres per ruimte: enkel letters, cijfers en koppeltekens, bv. #r2-salon-reception of #r2-cuisine-beeld2
  const slugOf = (id) => id.replace(/\+/g, 'plus').replace(/_-$/, '_min').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
  const bySlug = new Map(rooms.map((r) => [slugOf(r.id), r.id]));
  function readHash() {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) { /* laat staan */ }
    const m = /^(.*)-beeld(\d+)$/.exec(h);
    const id = bySlug.get((m ? m[1] : h).toLowerCase()) || (byId.has(h.split('/')[0]) ? h.split('/')[0] : null);
    if (!id) return null;
    const n = m ? +m[2] - 1 : +h.split('/')[1] || 0;
    return { room: id, view: Math.min(Math.max(0, n), byId.get(id).views.length - 1) };
  }
  function writeHash() {
    if (touring || app.classList.contains('is-intro') || !state.room) return;
    const h = slugOf(state.room) + (state.view ? '-beeld' + (state.view + 1) : '');
    if (location.hash.slice(1) === h) return;
    try { location.hash = h; } catch (e) { /* adres is bijzaak */ }
  }
  window.addEventListener('hashchange', () => {
    const t = readHash();
    if (!t || (t.room === state.room && t.view === state.view)) return;
    if (touring) stopTour();
    app.classList.remove('is-intro');
    go(t.room, t.view);
  });

  async function go(roomId, viewIdx = 0, opts = {}) {
    const room = byId.get(roomId);
    if (!room) return;
    if (busy) { queued = [roomId, viewIdx, opts]; return; }
    const view = room.views[Math.max(0, Math.min(room.views.length - 1, viewIdx))];
    if (state.room === room.id && layers[cur].view === view) return;
    busy = true;
    const slow = setTimeout(() => loader.classList.add('on'), 250);
    await preload(view.img);
    clearTimeout(slow); loader.classList.remove('on');

    const now = performance.now();
    const out = layers[cur], inn = layers[1 - cur];
    inn.img.src = view.img;
    inn.view = view; inn.born = now; inn.phase = view.top ? 0 : Math.random() * 6.28; inn.cx = 0; inn.cy = 0; inn.px = 0; inn.py = 0; inn.walk = null;
    inn.arrive = { t0: now };
    buildHots(inn, room, view);
    setVideo(inn, view);
    if (opts.from && out.view) out.walk = { t0: now, qx: out.tx + opts.from.x * dw * out.s, qy: out.ty + opts.from.y * dh * out.s };
    userPanned = false;
    inn.root.classList.add('on'); out.root.classList.remove('on');
    inn.root.style.zIndex = 2; out.root.style.zIndex = 1;
    cur = 1 - cur;
    const sameRoom = state.room === room.id;
    state = { room: room.id, view: room.views.indexOf(view) };
    app.classList.toggle('is-top', !!view.top);
    $('#btnTop').classList.toggle('on', !!view.top);
    if (!sameRoom || opts.text) renderInfo(room, opts.text);
    renderViews(room);
    syncPanel();
    writeHash();
    setTimeout(() => {
      if (out.video) { out.video.pause(); out.video.classList.remove('on'); out.video.removeAttribute('src'); }
      out.walk = null; busy = false;
      // buren alvast laden
      for (const id of [...(room.links || []), nextId(1)]) { const r = byId.get(id); if (r) preload(r.views[0].img); }
      for (const v of room.views) preload(v.img);
      if (queued) { const q = queued; queued = null; go(...q); }
    }, 1150);
  }

  function setVideo(L, view) {
    const v = L.video;
    v.classList.remove('on');
    if (!view.video) { v.removeAttribute('src'); return; }
    v.src = view.video;
    v.onplaying = () => v.classList.add('on');
    v.play().catch(() => {});
  }

  // ---------------------------------------------------------------- tekst en knoppen
  function renderInfo(room, text) {
    const info = $('#info');
    info.classList.add('swap');
    setTimeout(() => {
      const area = room.area ? ' · ' + String(room.area).replace('.', ',') + ' m²' : '';
      $('#infoFloor').textContent = room.kicker || (floorName.get(room.floor) || '') + area;
      $('#infoTitle').textContent = room.name;
      $('#infoText').textContent = text || room.text || '';
      const links = $('#infoLinks');
      links.innerHTML = '';
      if (room.top) links.appendChild(el('span', 'chip chip-here', room.name));
      for (const id of room.links || []) {
        const r = byId.get(id);
        if (!r) continue;
        const c = el('button', 'chip', r.top && r.floor === room.floor ? 'Bovenaanzicht' : r.name);
        c.dataset.to = id;
        c.addEventListener('click', () => { stopTour(); const h = (layers[cur].view.hot || []).find((x) => x.to === id); go(id, 0, h ? { from: h } : {}); });
        links.appendChild(c);
      }
      info.classList.remove('swap');
    }, 380);
  }

  function renderViews(room) {
    const box = $('#views');
    box.innerHTML = '';
    if (room.views.length < 2) return;
    room.views.forEach((v, i) => {
      const b = el('button', 'view-btn' + (i === state.view ? ' on' : ''), v.label ? `<em>${v.label}</em>` : '');
      b.style.backgroundImage = `url("${v.thumb}")`;
      b.title = v.label || 'Standpunt ' + (i + 1);
      b.addEventListener('click', () => { stopTour(); go(room.id, i); });
      box.appendChild(b);
    });
  }

  const nextId = (d) => order[(order.indexOf(state.room) + d + order.length) % order.length];

  // ---------------------------------------------------------------- paneel met plattegrond
  let tab = null;
  function renderPanel(floorId) {
    tab = floorId;
    const tabs = $('#tabs');
    tabs.innerHTML = '';
    for (const f of T.floors) {
      const b = el('button', 'tab' + (f.id === tab ? ' on' : ''), f.name);
      b.addEventListener('click', () => renderPanel(f.id));
      tabs.appendChild(b);
    }
    const plan = $('#plan'), p = T.plans[tab];
    plan.style.display = p ? '' : 'none';
    if (p) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', p.vb.join(' '));
      const o = document.createElementNS(ns, 'path'); o.setAttribute('d', p.outline); o.setAttribute('class', 'outline'); svg.appendChild(o);
      for (const r of p.rooms) {
        const path = document.createElementNS(ns, 'path');
        const has = byId.has(r.id);
        path.setAttribute('d', r.d);
        path.setAttribute('class', 'room' + (has ? '' : ' off') + (r.id === state.room ? ' on' : ''));
        path.dataset.id = r.id;
        if (has) {
          const t = document.createElementNS(ns, 'title'); t.textContent = byId.get(r.id).name; path.appendChild(t);
          path.addEventListener('click', () => { stopTour(); go(r.id); if (small()) togglePanel(false); });
        }
        svg.appendChild(path);
      }
      plan.innerHTML = ''; plan.appendChild(svg);
    }
    const list = $('#list');
    list.innerHTML = '';
    for (const r of rooms.filter((x) => x.floor === tab)) {
      const area = r.top ? 'Alle ruimtes van deze verdieping' : r.area ? String(r.area).replace('.', ',') + ' m²' : (r.views.length > 1 ? r.views.length + ' beelden' : '');
      const b = el('button', 'item' + (r.id === state.room ? ' on' : ''), `<i style="background-image:url('${r.views[0].thumb}')"></i><span><b>${r.top ? 'Bovenaanzicht' : r.name}</b><small>${area}</small></span>`);
      b.dataset.id = r.id;
      b.addEventListener('click', () => { stopTour(); go(r.id); if (small()) togglePanel(false); });
      list.appendChild(b);
    }
  }
  function syncPanel() {
    const room = byId.get(state.room);
    if (!room) return;
    if ($('#panel').classList.contains('on') && room.floor !== tab) renderPanel(room.floor);
    else for (const e of document.querySelectorAll('#panel [data-id]')) e.classList.toggle('on', e.dataset.id === state.room);
  }
  function togglePanel(on) {
    const p = $('#panel');
    const open = on ?? !p.classList.contains('on');
    if (open) renderPanel(byId.get(state.room)?.floor || T.floors[0].id);
    p.classList.toggle('on', open);
    if (!open && p.contains(document.activeElement)) document.activeElement.blur();
    p.setAttribute('aria-hidden', String(!open));
    $('#btnPlan').classList.toggle('on', open);
  }

  // ---------------------------------------------------------------- rondleiding
  function tourStep() {
    const s = T.route[tourIdx];
    if (!s) return stopTour(true);
    tourStart = performance.now();
    go(s.room, s.view || 0, { text: s.text });
    clearTimeout(tourTimer);
    tourTimer = setTimeout(() => { tourIdx++; tourStep(); }, TOUR_HOLD);
  }
  function startTour() {
    togglePanel(false);
    touring = true; tourIdx = 0;
    app.classList.add('is-touring');
    $('#btnTour').classList.add('on');
    $('#btnTour .lbl').textContent = 'Stop rondleiding';
    tourStep();
  }
  function stopTour(done) {
    if (!touring) return;
    touring = false;
    clearTimeout(tourTimer);
    app.classList.remove('is-touring');
    $('#btnTour').classList.remove('on');
    $('#btnTour .lbl').textContent = 'Rondleiding';
    const room = byId.get(state.room);
    if (room) renderInfo(room);
    if (done) go(T.start);
  }

  // ---------------------------------------------------------------- bediening
  function begin(withTour) {
    app.classList.remove('is-intro');
    if (withTour) startTour();
    else {
      const hint = $('#hint');
      hint.textContent = app.classList.contains('rot') ? 'Tik op een punt in het beeld om verder te lopen' : W < 720 ? 'Sleep om rond te kijken, tik op een punt om verder te lopen' : 'Klik op een punt in het beeld om verder te lopen';
      setTimeout(() => hint.classList.add('on'), 900);
      setTimeout(() => hint.classList.remove('on'), 7500);
    }
  }

  viewer.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.hot') || app.classList.contains('rot')) return;
    const L = layers[cur];
    drag = { x: e.clientX, y: e.clientY, cx: L.cx, cy: L.cy, moved: false };
    viewer.setPointerCapture(e.pointerId);
    viewer.classList.add('dragging');
  });
  viewer.addEventListener('pointermove', (e) => {
    pointer = { x: e.clientX / W, y: e.clientY / H, active: e.pointerType === 'mouse' };
    if (!drag) return;
    const L = layers[cur];
    const slackX = Math.max(1, (dw * L.s - W) / 2), slackY = Math.max(1, (dh * L.s - H) / 2);
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    L.px = Math.max(-1, Math.min(1, drag.cx + dx / slackX));
    L.py = Math.max(-1, Math.min(1, drag.cy + dy / slackY));
    L.cx = L.px; L.cy = L.py;
    userPanned = true;
  });
  const endDrag = () => { drag = null; viewer.classList.remove('dragging'); if ((dw - W) / 2 <= 80) userPanned = false; };
  viewer.addEventListener('pointerup', endDrag);
  viewer.addEventListener('pointercancel', endDrag);
  viewer.addEventListener('pointerleave', () => { pointer.active = false; });

  $('#btnStart').addEventListener('click', () => begin(false));
  $('#btnStartTour').addEventListener('click', () => begin(true));
  $('#btnHome').addEventListener('click', () => { stopTour(); togglePanel(false); go(T.start); app.classList.add('is-intro'); });
  $('#btnTour').addEventListener('click', () => (touring ? stopTour() : startTour()));
  $('#btnPlan').addEventListener('click', () => togglePanel());
  for (const id of ['#btnRot', '#btnUpright']) $(id).addEventListener('click', () => { rotPref = !rotPref; togglePanel(false); layout(); });
  $('#btnTop').addEventListener('click', () => {
    const here = byId.get(state.room);
    const tops = rooms.filter((r) => r.top);
    if (!tops.length) return;
    const t = here && here.top ? tops[(tops.indexOf(here) + 1) % tops.length] : tops.find((r) => here && r.floor === here.floor) || tops[0];
    stopTour(); togglePanel(false); go(t.id);
  });
  $('#btnClose').addEventListener('click', () => togglePanel(false));
  $('#btnPrev').addEventListener('click', () => { stopTour(); go(nextId(-1)); });
  $('#btnNext').addEventListener('click', () => { stopTour(); go(nextId(1)); });
  const full = $('#btnFull');
  if (!document.fullscreenEnabled) full.style.display = 'none';
  full.addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); });

  window.addEventListener('keydown', (e) => {
    if (app.classList.contains('is-intro')) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(false); } return; }
    const room = byId.get(state.room);
    if (e.key === 'ArrowRight') { stopTour(); go(nextId(1)); }
    else if (e.key === 'ArrowLeft') { stopTour(); go(nextId(-1)); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); if (room && room.views.length > 1) { stopTour(); go(room.id, (state.view + (e.key === 'ArrowUp' ? 1 : room.views.length - 1)) % room.views.length); } }
    else if (e.key === ' ') { e.preventDefault(); touring ? stopTour() : startTour(); }
    else if (e.key === 'p' || e.key === 'P' || e.key === 'm' || e.key === 'M') togglePanel();
    else if (e.key === 'Escape') { togglePanel(false); stopTour(); }
  });
  window.addEventListener('resize', layout);

  // ---------------------------------------------------------------- start
  layout();
  requestAnimationFrame(frame);
  $('#introNote').textContent = `${rooms.filter((r) => r.floor !== 'buiten' && !r.top).length} ruimtes · ${rooms.reduce((n, r) => n + r.views.length, 0)} beelden · sfeerbeelden op basis van het plan`;
  const first = readHash();
  if (first) { app.classList.remove('is-intro'); go(first.room, first.view); }
  else go(T.start);
  window.__tour = { go, state: () => state, startTour, stopTour, rooms };
})();
