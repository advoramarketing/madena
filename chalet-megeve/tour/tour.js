// Wandeling met rondkijkbeelden: per standpunt een band van 360 graden, met looppunten, plattegrond en rondleiding.
(() => {
  const T = window.TOUR;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const app = $('#app'), viewer = $('#viewer'), loader = $('#loader'), canvas = $('#gl'), hotBox = $('#hots');
  const flat = { root: $('#flat'), stage: $('#flat .flat-stage'), img: $('#flat img'), hots: $('#flat .flat-hots'), x: 0, dw: 1, dh: 1 };
  const strips = [$('#stripA'), $('#stripB')];
  const rooms = T.rooms, byId = new Map(rooms.map((r) => [r.id, r]));
  const floorName = new Map(T.floors.map((f) => [f.id, f.name]));
  const order = T.order.filter((id) => byId.has(id));
  const RAD = Math.PI / 180;
  const BAND = (T.band || 360 * 9 / 21) * RAD;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUR_HOLD = 10000;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const wrap = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

  let W = 1, H = 1, dpr = 1;
  let state = { room: null, view: 0 };
  let cur = null; // { room, view, entry }
  let fade = null; // overgang tussen twee beelden
  let busy = false, queued = null;
  const cam = { yaw: 0, pitch: -3, fov: 98 }; // graden; fov langs de lange zijde van het scherm
  let vel = { yaw: 0, pitch: 0 }, camAnim = null, touched = false, lastMove = 0;
  let touring = false, tourIdx = 0, tourStart = 0, tourTimer = 0;
  let dirty = true;

  // ---------------------------------------------------------------- tekenen met WebGL
  function initGL() {
    const opts = { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' };
    let gl = null, v2 = false;
    try {
      gl = canvas.getContext('webgl2', opts); v2 = !!gl;
      if (!gl) gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts);
    } catch (e) { gl = null; }
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0.0, 1.0); }');
    const fs = sh(gl.FRAGMENT_SHADER, [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
      'varying vec2 v; uniform sampler2D t; uniform vec3 r, u, f; uniform float band, alpha;',
      'void main(){',
      '  vec3 d = normalize(f + v.x * r + v.y * u);',
      '  float uu = fract(atan(d.x, -d.z) / 6.28318530718);',
      '  float vv = clamp(0.5 - asin(clamp(d.y, -1.0, 1.0)) / band, 0.002, 0.998);',
      '  gl_FragColor = vec4(texture2D(t, vec2(uu, vv)).rgb, alpha);',
      '}'].join('\n'));
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const U = {};
    for (const n of ['t', 'r', 'u', 'f', 'band', 'alpha']) U[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(U.t, 0);
    gl.uniform1f(U.band, BAND);
    return { gl, v2, U, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
  }
  let G = initGL();
  if (!G) app.classList.add('no-gl');
  const mem = navigator.deviceMemory || 8;
  const phone = Math.min(window.screen.width, window.screen.height) < 700;
  const canHd = () => !!G && G.max >= 8192 && mem >= 4;
  const budget = () => (phone ? 3.3 : 6.5); // hoeveel beelden in het geheugen blijven (scherp beeld telt dubbel)

  function basis(yaw, pitch) {
    const y = yaw * RAD, p = pitch * RAD;
    const f = [Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
    const r = [Math.cos(y), 0, Math.sin(y)];
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    return { f, r, u };
  }
  /** halve beeldhoeken (tangens) horizontaal en verticaal bij een fov langs de lange zijde */
  function tans(fov) {
    const t = Math.tan((fov * RAD) / 2);
    return W >= H ? [t, (t * H) / W] : [(t * W) / H, t];
  }
  const fovRange = () => (W >= H ? [48, 112] : [58, 118]);
  function limitCam() {
    const [lo, hi] = fovRange();
    cam.fov = clamp(cam.fov, lo, hi);
    const maxP = Math.max(0, (BAND / 2 - Math.atan(tans(cam.fov)[1])) / RAD - 1.2);
    cam.pitch = clamp(cam.pitch, -maxP, maxP);
    cam.yaw = ((cam.yaw % 360) + 360) % 360;
  }
  function drawPano(entry, yaw, pitch, fov, alpha) {
    const { gl, U } = G;
    const b = basis(yaw, pitch), [th, tv] = tans(fov);
    gl.bindTexture(gl.TEXTURE_2D, entry.tex);
    gl.uniform3f(U.r, b.r[0] * th, b.r[1] * th, b.r[2] * th);
    gl.uniform3f(U.u, b.u[0] * tv, b.u[1] * tv, b.u[2] * tv);
    gl.uniform3f(U.f, b.f[0], b.f[1], b.f[2]);
    gl.uniform1f(U.alpha, alpha);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /** schermpositie van een kijkrichting; null als het punt achter de kijker ligt */
  function project(yaw, pitch) {
    if (!G) {
      const k = stripScale();
      return { x: W / 2 + wrap(yaw - cam.yaw) * k, y: H / 2 - (pitch - cam.pitch) * k, z: 1 };
    }
    const b = basis(cam.yaw, cam.pitch), [th, tv] = tans(viewFov());
    const y = yaw * RAD, p = pitch * RAD;
    const d = [Math.sin(y) * Math.cos(p), Math.sin(p), -Math.cos(y) * Math.cos(p)];
    const z = d[0] * b.f[0] + d[1] * b.f[1] + d[2] * b.f[2];
    if (z < 0.12) return null;
    const x = (d[0] * b.r[0] + d[1] * b.r[1] + d[2] * b.r[2]) / z / th, yy = (d[0] * b.u[0] + d[1] * b.u[1] + d[2] * b.u[2]) / z / tv;
    return { x: (W / 2) * (1 + x), y: (H / 2) * (1 - yy), z };
  }
  /** de fov waarmee nu getekend wordt (tijdens het lopen even wijder) */
  function viewFov() {
    if (fade && fade.walk) return cam.fov * (1 + 0.32 * (1 - ease((performance.now() - fade.t0) / fade.dur)));
    return cam.fov;
  }

  // ---------------------------------------------------------------- beelden laden
  const imgCache = new Map();
  function loadImg(src) {
    if (!imgCache.has(src)) {
      imgCache.set(src, new Promise((res, rej) => {
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => (im.decode ? im.decode().then(() => res(im), () => res(im)) : res(im));
        im.onerror = () => { imgCache.delete(src); rej(new Error('beeld laadt niet: ' + src)); };
        im.src = src;
      }));
      if (imgCache.size > 14) imgCache.delete(imgCache.keys().next().value);
    }
    return imgCache.get(src);
  }
  const texCache = new Map(); // src van het gewone beeld -> { tex, hd, used, src }
  function upload(im) {
    const { gl, v2, max } = G;
    let source = im;
    if (im.naturalWidth > max) { // te groot voor dit toestel: verkleinen
      const c = document.createElement('canvas');
      c.width = max; c.height = Math.round((im.naturalHeight * max) / im.naturalWidth);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      source = c;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, v2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  function trimCache() {
    let weight = 0;
    for (const e of texCache.values()) weight += e.hd ? 2.2 : 1;
    const keep = new Set([cur && cur.entry, fade && fade.from && fade.from.entry]);
    const old = [...texCache.values()].filter((e) => !keep.has(e)).sort((a, b) => a.used - b.used);
    while (weight > budget() && old.length) {
      const e = old.shift();
      if (G && e.tex) G.gl.deleteTexture(e.tex);
      texCache.delete(e.src);
      weight -= e.hd ? 2.2 : 1;
    }
  }
  async function entryFor(view) {
    let e = texCache.get(view.img);
    if (!e) {
      const im = await loadImg(view.img);
      e = texCache.get(view.img);
      if (!e) {
        e = { src: view.img, tex: G ? upload(im) : null, hd: false, used: 0 };
        texCache.set(view.img, e);
      }
    }
    e.used = performance.now();
    return e;
  }
  /** vervangt het beeld van het huidige standpunt door de scherpe versie, als het toestel dat aankan */
  let hdTimer = 0;
  function sharpen() {
    clearTimeout(hdTimer);
    if (!cur || cur.view.top || !cur.view.hd || !canHd() || cur.entry.hd) return;
    const mine = cur;
    hdTimer = setTimeout(async () => {
      try {
        const im = await loadImg(mine.view.hd);
        if (cur !== mine || !G || mine.entry.hd) return;
        const tex = upload(im);
        G.gl.deleteTexture(mine.entry.tex);
        mine.entry.tex = tex; mine.entry.hd = true;
        imgCache.delete(mine.view.hd);
        trimCache();
        dirty = true;
      } catch (e) { /* het gewone beeld blijft staan */ }
    }, 700);
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', async () => {
    texCache.clear();
    G = initGL();
    if (cur && !cur.view.top && G) { cur.entry = await entryFor(cur.view); dirty = true; sharpen(); }
  });

  // ---------------------------------------------------------------- noodoplossing zonder WebGL: de band als schuivend beeld
  let stripCur = 0;
  const stripScale = () => (H * 1.9) / (BAND / RAD); // pixels per graad
  function drawStrip() {
    const k = stripScale(), ih = H * 1.9, iw = ih * (21 / 9);
    const s = strips[stripCur];
    s.style.backgroundSize = `${iw}px ${ih}px`;
    s.style.backgroundPosition = `${W / 2 - (cam.yaw / 360) * iw}px ${H / 2 - ih / 2 + cam.pitch * k}px`;
  }

  // ---------------------------------------------------------------- opbouw en lus
  function layout() {
    W = viewer.clientWidth || 1; H = viewer.clientHeight || 1;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (G) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      G.gl.viewport(0, 0, canvas.width, canvas.height);
    }
    // bovenaanzicht: volledig in beeld, op een staand scherm hoog genoeg om te lezen en dan opzij te slepen
    const ar = 16 / 9;
    let dh = Math.min(H, W / ar);
    if (W < H) dh = Math.max(dh, H * 0.6);
    flat.dh = dh; flat.dw = dh * ar;
    flat.stage.style.width = flat.dw + 'px'; flat.stage.style.height = flat.dh + 'px';
    placeFlat();
    limitCam();
    dirty = true;
  }
  function placeFlat() {
    const slack = Math.max(0, (flat.dw - W) / 2);
    flat.x = clamp(flat.x, -slack, slack);
    flat.stage.style.transform = `translate3d(${((W - flat.dw) / 2 + flat.x).toFixed(1)}px, ${((H - flat.dh) / 2).toFixed(1)}px, 0)`;
  }

  let lastT = performance.now(), drawn = '';
  function frame(now) {
    const dt = Math.min(64, now - lastT); lastT = now;
    const isPano = cur && !cur.view.top;
    if (isPano) {
      if (camAnim) {
        const k = ease((now - camAnim.t0) / camAnim.dur);
        cam.yaw = camAnim.y0 + camAnim.dy * k;
        cam.pitch = camAnim.p0 + (camAnim.p1 - camAnim.p0) * k;
        if (k >= 1) { const done = camAnim.done; camAnim = null; if (done) done(); }
      } else if (!drag) {
        if (Math.abs(vel.yaw) > 0.0004 || Math.abs(vel.pitch) > 0.0004) { // uitlopen na het slepen
          cam.yaw += vel.yaw * dt; cam.pitch += vel.pitch * dt;
          const damp = Math.exp(-dt / 260);
          vel.yaw *= damp; vel.pitch *= damp;
        } else if (!calm && !fade && !app.classList.contains('panel-open')) {
          // rustig meedraaien: tijdens de rondleiding, en bij aankomst zolang er niets is aangeraakt
          if (touring) cam.yaw += dt * 0.0042;
          else if (!touched && now - lastMove > 2600) cam.yaw += dt * 0.0016;
        }
      }
      limitCam();
    }
    if (fade && now - fade.t0 >= fade.dur) { fade = null; dirty = true; }
    const sig = isPano ? `${cam.yaw.toFixed(3)},${cam.pitch.toFixed(3)},${cam.fov.toFixed(2)}` : 'top';
    if (dirty || fade || sig !== drawn) {
      drawn = sig; dirty = false;
      if (G && isPano) {
        const { gl } = G;
        if (fade && fade.from) {
          const k = ease((now - fade.t0) / fade.dur);
          drawPano(fade.from.entry, fade.from.yaw, fade.from.pitch, fade.from.fov * (fade.walk ? 1 - 0.38 * k : 1), 1);
          drawPano(cur.entry, cam.yaw, cam.pitch, viewFov(), smooth(k * 1.15));
        } else {
          drawPano(cur.entry, cam.yaw, cam.pitch, viewFov(), 1);
        }
        gl.flush();
      } else if (isPano) drawStrip();
      placeHots();
      turnCone();
    }
    if (touring) $('#tourbar i').style.width = ((tourIdx + Math.min(1, (now - tourStart) / TOUR_HOLD)) / T.route.length) * 100 + '%';
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- looppunten
  let hotEls = [];
  const ICON = { up: 'hot-up', down: 'hot-down', walk: 'hot-walk', out: 'hot-out', door: '' };
  function buildHots(room, view) {
    hotBox.innerHTML = ''; hotEls = [];
    flat.hots.innerHTML = '';
    for (const h of view.hot || []) {
      const to = byId.get(h.to);
      if (!to) continue;
      const name = h.label || (h.to === room.id ? 'Verder' : to.name);
      if (view.top) {
        const b = el('button', 'hot pin', `<span class="hot-dot"></span><span class="hot-lbl">${name}</span>`);
        b.style.left = h.x * 100 + '%'; b.style.top = h.y * 100 + '%';
        b.title = 'Naar ' + to.name;
        b.addEventListener('click', (e) => { e.stopPropagation(); stopTour(); go(h.to, 0); });
        flat.hots.appendChild(b);
        continue;
      }
      const b = el('button', 'hot ' + (ICON[h.kind] || ''), `<span class="hot-dot"></span><span class="hot-lbl">${name}</span>`);
      b.title = 'Naar ' + (h.label || to.name);
      b.addEventListener('click', (e) => { e.stopPropagation(); stopTour(); go(h.to, h.view || 0, { from: h }); });
      hotBox.appendChild(b);
      hotEls.push({ b, h });
    }
    hotBox.classList.remove('on');
    setTimeout(() => hotBox.classList.add('on'), 700);
  }
  function placeHots() {
    if (!hotEls.length) return;
    for (const { b, h } of hotEls) {
      const p = project(h.yaw, h.pitch);
      const vis = !!p && p.x > -40 && p.x < W + 40 && p.y > -40 && p.y < H + 40;
      if (vis) b.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      if (b.classList.contains('off') === vis) { b.classList.toggle('off', !vis); b.tabIndex = vis ? 0 : -1; }
    }
  }

  // ---------------------------------------------------------------- adres per ruimte, bv. #r2-salon-reception of #r2-logia-beeld2
  const slugOf = (id) => id.replace(/\+/g, 'plus').replace(/_-$/, '_min').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
  const bySlug = new Map(rooms.map((r) => [slugOf(r.id), r.id]));
  function readHash() {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) { /* laat staan */ }
    const m = /^(.*)-beeld(\d+)$/.exec(h);
    const id = bySlug.get((m ? m[1] : h).toLowerCase()) || (byId.has(h) ? h : null);
    if (!id) return null;
    return { room: id, view: clamp(m ? +m[2] - 1 : 0, 0, byId.get(id).views.length - 1) };
  }
  function writeHash() {
    if (touring || app.classList.contains('is-intro') || !state.room) return;
    const h = slugOf(state.room) + (state.view ? '-beeld' + (state.view + 1) : '');
    if (location.hash.slice(1) === h) return;
    try { history.replaceState(null, '', '#' + h); } catch (e) { /* adres is bijzaak */ }
  }
  window.addEventListener('hashchange', () => {
    const t = readHash();
    if (!t || (t.room === state.room && t.view === state.view)) return;
    if (touring) stopTour();
    app.classList.remove('is-intro');
    go(t.room, t.view);
  });

  // ---------------------------------------------------------------- van ruimte naar ruimte
  function turnTo(yaw, pitch, dur) {
    return new Promise((res) => {
      vel = { yaw: 0, pitch: 0 };
      camAnim = { t0: performance.now(), dur, y0: cam.yaw, dy: wrap(yaw - cam.yaw), p0: cam.pitch, p1: pitch, done: res };
    });
  }

  /** toont een standpunt; opts.from is het looppunt waar we naartoe lopen, opts.yaw de kijkrichting bij aankomst */
  async function go(roomId, viewIdx = 0, opts = {}) {
    const room = byId.get(roomId);
    if (!room) return;
    if (busy) { queued = [roomId, viewIdx, opts]; return; }
    const view = room.views[clamp(viewIdx, 0, room.views.length - 1)];
    if (cur && cur.view === view) { if (opts.text) renderInfo(room, opts.text); return; }
    busy = true;
    const slow = setTimeout(() => loader.classList.add('on'), 250);
    const wasPano = cur && !cur.view.top;
    const walk = !!opts.from && wasPano && !view.top && !calm;
    const turning = walk ? turnTo(opts.from.yaw, opts.from.pitch * 0.55, 480) : null;
    let entry = null;
    try {
      if (view.top) await loadImg(view.img); else entry = await entryFor(view);
      if (turning) await turning;
    } catch (e) {
      clearTimeout(slow); loader.classList.remove('on'); busy = false;
      return;
    }
    clearTimeout(slow); loader.classList.remove('on');

    const now = performance.now();
    camAnim = null; vel = { yaw: 0, pitch: 0 };
    if (view.top) {
      flat.img.src = view.img; flat.x = 0; placeFlat();
      flat.root.classList.add('on');
      fade = null;
      cur = { room, view, entry: null };
    } else {
      const from = wasPano ? { entry: cur.entry, yaw: cam.yaw, pitch: cam.pitch, fov: cam.fov } : null;
      cur = { room, view, entry };
      cam.yaw = opts.yaw != null ? opts.yaw : walk ? opts.from.ayaw : view.yaw;
      cam.pitch = walk ? cam.pitch * 0.35 : view.pitch != null ? view.pitch : -3;
      limitCam();
      fade = from && G ? { t0: now, dur: walk ? 950 : 1100, from, walk } : null;
      if (!G) { // zonder WebGL: twee lagen die in elkaar overvloeien
        stripCur = 1 - stripCur;
        strips[stripCur].style.backgroundImage = `url("${view.img}")`;
        strips[stripCur].classList.add('on'); strips[1 - stripCur].classList.remove('on');
      }
      flat.root.classList.remove('on');
      touched = false; lastMove = now;
    }
    buildHots(room, view);
    const sameRoom = state.room === room.id;
    state = { room: room.id, view: room.views.indexOf(view) };
    app.classList.toggle('is-top', !!view.top);
    $('#btnTop').classList.toggle('on', !!view.top);
    if (!sameRoom || opts.text) renderInfo(room, opts.text);
    renderViews(room);
    syncPanel();
    renderMini();
    writeHash();
    dirty = true;
    setTimeout(() => {
      busy = false;
      trimCache();
      sharpen();
      // buren alvast ophalen, zodat de volgende stap meteen klaarstaat
      const next = new Set();
      for (const h of view.hot || []) { const r = byId.get(h.to); if (r && next.size < 4) next.add(r.views[h.view || 0].img); }
      const n = byId.get(nextId(1)); if (n) next.add(n.views[0].img);
      for (const src of next) loadImg(src).catch(() => {});
      if (queued) { const q = queued; queued = null; go(...q); }
    }, (fade ? fade.dur : 500) + 60);
  }

  // ---------------------------------------------------------------- tekst en knoppen
  let quietTimer = 0;
  function renderInfo(room, text) {
    const info = $('#info');
    info.classList.add('swap');
    clearTimeout(quietTimer);
    setTimeout(() => {
      const area = room.area ? ' · ' + String(room.area).replace('.', ',') + ' m²' : '';
      $('#infoFloor').textContent = room.kicker || (floorName.get(room.floor) || '') + area;
      $('#infoTitle').textContent = room.name;
      $('#infoText').textContent = text || room.text || '';
      const links = $('#infoLinks');
      links.innerHTML = '';
      for (const id of room.links || []) {
        const r = byId.get(id);
        if (!r) continue;
        const c = el('button', 'chip', r.name);
        c.dataset.to = id;
        c.addEventListener('click', () => { stopTour(); const h = (cur.view.hot || []).find((x) => x.to === id); go(id, h ? h.view || 0 : 0, h && !cur.view.top ? { from: h } : {}); });
        links.appendChild(c);
      }
      info.classList.remove('swap', 'quiet');
    }, 380);
  }
  /** na de eerste beweging maakt de tekst plaats voor het beeld; een tik op de titel haalt hem terug */
  function quiet() {
    if (touring || (cur && cur.view.top)) return;
    $('#info').classList.add('quiet');
  }
  $('#infoTitle').addEventListener('click', () => $('#info').classList.toggle('quiet'));

  function renderViews(room) {
    const box = $('#views');
    box.innerHTML = '';
    if (room.views.length < 2) return;
    room.views.forEach((v, i) => {
      const b = el('button', 'view-btn' + (i === state.view ? ' on' : ''), v.label ? `<em>${v.label}</em>` : '');
      b.style.backgroundImage = `url("${v.thumb}")`;
      b.title = v.label || 'Standpunt ' + (i + 1);
      b.addEventListener('click', () => { stopTour(); const h = (cur.view.hot || []).find((x) => x.to === room.id && x.view === i); go(room.id, i, h ? { from: h } : {}); });
      box.appendChild(b);
    });
  }

  const nextId = (d) => order[(order.indexOf(state.room) + d + order.length) % order.length];

  // ---------------------------------------------------------------- plattegrond: paneel en klein kaartje met kijkrichting
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  let cones = [];
  function planSvg(floorId, clickable) {
    const p = T.plans[floorId];
    if (!p) return null;
    const svg = svgEl('svg', { viewBox: p.vb.join(' ') });
    svg.appendChild(svgEl('path', { d: p.outline, class: 'outline' }));
    for (const r of p.rooms) {
      const has = byId.has(r.id);
      const path = svgEl('path', { d: r.d, class: 'room' + (has ? '' : ' off') + (r.id === state.room ? ' on' : '') });
      path.dataset.id = r.id;
      if (has && clickable) {
        const t = svgEl('title', {}); t.textContent = byId.get(r.id).name; path.appendChild(t);
        path.addEventListener('click', () => { stopTour(); go(r.id); if (W < 720) togglePanel(false); });
      }
      svg.appendChild(path);
    }
    for (const d of p.dots || []) {
      const c = svgEl('circle', { cx: d.x, cy: d.y, r: clickable ? 0.9 : 1.1, class: 'dot' + (d.id === state.room ? ' on' : '') });
      c.dataset.id = d.id;
      if (clickable) {
        const t = svgEl('title', {}); t.textContent = d.name; c.appendChild(t);
        c.addEventListener('click', () => { stopTour(); go(d.id); if (W < 720) togglePanel(false); });
      }
      svg.appendChild(c);
    }
    // waar je staat en waarheen je kijkt
    const room = byId.get(state.room);
    if (room && room.floor === floorId && cur && cur.view.pos) {
      const s = Math.max(p.vb[2], p.vb[3]) / 26;
      const g = svgEl('g', { class: 'here', transform: `translate(${cur.view.pos[0]} ${cur.view.pos[1]})` });
      const cone = svgEl('path', { d: `M0 0L${-1.9 * s} ${-3.4 * s}A${3.9 * s} ${3.9 * s} 0 0 1 ${1.9 * s} ${-3.4 * s}Z`, class: 'cone' });
      g.appendChild(cone);
      g.appendChild(svgEl('circle', { r: 0.42 * s, class: 'me' }));
      svg.appendChild(g);
      cones.push(cone);
    }
    return svg;
  }
  function turnCone() {
    for (const c of cones) c.setAttribute('transform', `rotate(${cam.yaw.toFixed(1)})`);
  }
  function renderMini() {
    const mini = $('#mini');
    cones = cones.filter((c) => c.isConnected && !mini.contains(c));
    mini.innerHTML = '';
    const room = byId.get(state.room);
    const svg = room && !room.top ? planSvg(room.floor, false) : null;
    mini.classList.toggle('on', !!svg);
    if (svg) mini.appendChild(svg);
    turnCone();
  }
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
    const plan = $('#plan');
    cones = cones.filter((c) => c.isConnected && !plan.contains(c));
    plan.innerHTML = '';
    const svg = planSvg(tab, true);
    plan.style.display = svg ? '' : 'none';
    if (svg) plan.appendChild(svg);
    turnCone();
    const list = $('#list');
    list.innerHTML = '';
    for (const r of rooms.filter((x) => x.floor === tab)) {
      const area = r.top ? 'Alle ruimtes van deze verdieping' : r.area ? String(r.area).replace('.', ',') + ' m²' : (r.views.length > 1 ? r.views.length + ' standpunten' : 'Rondkijkbeeld');
      const b = el('button', 'item' + (r.id === state.room ? ' on' : ''), `<i style="background-image:url('${r.views[0].thumb}')"></i><span><b>${r.top ? 'Bovenaanzicht' : r.name}</b><small>${area}</small></span>`);
      b.dataset.id = r.id;
      b.addEventListener('click', () => { stopTour(); go(r.id); if (W < 720) togglePanel(false); });
      list.appendChild(b);
    }
  }
  function syncPanel() {
    const room = byId.get(state.room);
    if (!room) return;
    if ($('#panel').classList.contains('on')) renderPanel(room.floor);
  }
  function togglePanel(on) {
    const p = $('#panel');
    const open = on ?? !p.classList.contains('on');
    if (open) renderPanel(byId.get(state.room)?.floor || T.floors[0].id);
    p.classList.toggle('on', open);
    app.classList.toggle('panel-open', open);
    if (!open && p.contains(document.activeElement)) document.activeElement.blur();
    p.setAttribute('aria-hidden', String(!open));
    $('#btnPlan').classList.toggle('on', open);
  }

  // ---------------------------------------------------------------- rondleiding
  function tourStep() {
    const s = T.route[tourIdx];
    if (!s) return stopTour(true);
    tourStart = performance.now();
    go(s.room, s.view || 0, { text: s.text, yaw: s.yaw });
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
    writeHash();
    if (done) go(T.start);
  }

  // ---------------------------------------------------------------- bediening
  function begin(withTour) {
    app.classList.remove('is-intro');
    if (withTour) startTour();
    else {
      const hint = $('#hint');
      hint.textContent = window.matchMedia('(pointer: coarse)').matches ? 'Veeg om rond te kijken, tik op een punt om verder te lopen' : 'Sleep om rond te kijken, klik op een punt om verder te lopen';
      setTimeout(() => hint.classList.add('on'), 900);
      setTimeout(() => hint.classList.remove('on'), 8000);
      writeHash();
    }
  }

  let drag = null;
  const pts = new Map();
  let pinch = null;
  viewer.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.hot')) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { viewer.setPointerCapture(e.pointerId); } catch (err) { /* niet erg */ }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: cam.fov };
      drag = null;
      return;
    }
    stopTour();
    camAnim = null; vel = { yaw: 0, pitch: 0 };
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, fx: flat.x };
    viewer.classList.add('dragging');
  });
  viewer.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()];
      cam.fov = pinch.fov * (pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)));
      limitCam(); touched = true;
      return;
    }
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now();
    drag.moved += Math.abs(dx) + Math.abs(dy);
    if (cur && cur.view.top) { flat.x += dx; placeFlat(); }
    else {
      const [th, tv] = G ? tans(cam.fov) : [0, 0];
      const kx = G ? (2 * Math.atan(th)) / RAD / W : 1 / stripScale(), ky = G ? (2 * Math.atan(tv)) / RAD / H : 1 / stripScale();
      const dyaw = -dx * kx, dpitch = dy * ky, dt = Math.max(8, now - drag.t);
      cam.yaw += dyaw; cam.pitch += dpitch;
      vel = { yaw: 0.6 * vel.yaw + 0.4 * (dyaw / dt), pitch: 0.6 * vel.pitch + 0.4 * (dpitch / dt) };
      limitCam();
      if (drag.moved > 24) { touched = true; quiet(); }
    }
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
    lastMove = now;
  });
  const endDrag = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (!drag) return;
    if (performance.now() - drag.t > 90) vel = { yaw: 0, pitch: 0 };
    vel.pitch *= 0.5;
    drag = null;
    viewer.classList.remove('dragging');
  };
  viewer.addEventListener('pointerup', endDrag);
  viewer.addEventListener('pointercancel', endDrag);
  viewer.addEventListener('wheel', (e) => {
    if (!cur || cur.view.top) return;
    e.preventDefault();
    cam.fov *= Math.exp(clamp(e.deltaY, -120, 120) * 0.0012);
    limitCam(); touched = true; lastMove = performance.now();
  }, { passive: false });

  $('#btnStart').addEventListener('click', () => begin(false));
  $('#btnStartTour').addEventListener('click', () => begin(true));
  $('#btnHome').addEventListener('click', () => { stopTour(); togglePanel(false); go(T.start); app.classList.add('is-intro'); });
  $('#btnTour').addEventListener('click', () => (touring ? stopTour() : startTour()));
  $('#btnPlan').addEventListener('click', () => togglePanel());
  $('#mini').addEventListener('click', () => togglePanel(true));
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

  /** loopt naar het looppunt dat het dichtst bij het midden van het beeld ligt */
  function walkAhead() {
    let best = null, bd = 1e9;
    for (const { h } of hotEls) {
      const p = project(h.yaw, h.pitch);
      if (!p) continue;
      const d = Math.hypot(p.x - W / 2, p.y - H / 2);
      if (d < bd) { bd = d; best = h; }
    }
    if (best && bd < Math.max(W, H) * 0.45) { stopTour(); go(best.to, best.view || 0, { from: best }); }
  }
  window.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (app.classList.contains('is-intro')) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(false); } return; }
    const pano = cur && !cur.view.top;
    const turn = (dy, dp) => { stopTour(); touched = true; quiet(); turnTo(cam.yaw + dy, clamp(cam.pitch + dp, -60, 60), 320); };
    if (e.key === 'ArrowRight' && pano) { e.preventDefault(); turn(28, 0); }
    else if (e.key === 'ArrowLeft' && pano) { e.preventDefault(); turn(-28, 0); }
    else if (e.key === 'ArrowUp' && pano) { e.preventDefault(); if (e.shiftKey) turn(0, 12); else walkAhead(); }
    else if (e.key === 'ArrowDown' && pano) { e.preventDefault(); if (e.shiftKey) turn(0, -12); else turn(180, 0); }
    else if (e.key === 'PageDown' || e.key === 'n' || e.key === 'N') { e.preventDefault(); stopTour(); go(nextId(1)); }
    else if (e.key === 'PageUp' || e.key === 'b' || e.key === 'B') { e.preventDefault(); stopTour(); go(nextId(-1)); }
    else if (e.key === ' ') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); touring ? stopTour() : startTour(); }
    else if (e.key === 'p' || e.key === 'P' || e.key === 'm' || e.key === 'M') togglePanel();
    else if (e.key === 'Escape') { togglePanel(false); stopTour(); }
  });
  window.addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(layout).observe(viewer);

  // ---------------------------------------------------------------- start
  layout();
  requestAnimationFrame(frame);
  const nPano = rooms.reduce((n, r) => n + r.views.filter((v) => !v.top).length, 0);
  $('#introNote').textContent = `${rooms.filter((r) => r.floor !== 'buiten' && !r.top).length} ruimtes · ${nPano} rondkijkbeelden · sfeerbeelden op basis van het plan`;
  const first = readHash();
  if (first) { app.classList.remove('is-intro'); go(first.room, first.view); }
  else go(T.start);
  window.__tour = { go, state: () => state, startTour, stopTour, rooms, cam, project, gl: () => !!G, busy: () => busy, cur: () => cur };
})();
