/* Massetto by Halcyon: rows 6 and 6b, the Map's pins arrive.
 *
 * On a laptop only (a fine pointer, 1024 px and wider, motion allowed, Less
 * motion off), once: each pin of the owner's Map drops onto its place when
 * the reader can see it land, each over 500 ms on the house curve, falling
 * 24 px and fading in over its first 40 percent. Then still, and the
 * picture is the plain capture again.
 *
 *   When the first screen's window has landed flat, every pin whose place
 *   (the foot of its mark) is on the screen lands then, north to south, 22 ms
 *   apart for every degree of latitude between them (row 6's wave).
 *   Every other pin waits, and lands when its place has come LINE px above
 *   the bottom edge of the screen as the reader scrolls. Pins that come into
 *   view together land north to south, at least GAP ms apart, so it reads as
 *   a wave following the scroll, never as one pop.
 *   A pin lands once. Scrolling back plays nothing again. When the last has
 *   landed the canvas fades in 200 ms and goes, leaving the picture.
 *
 * Never a pin missing: when the window has left the screen (a fast scroll, a
 * jump by a nav link) the canvas is taken away at once and every pin is
 * simply there, as in the picture. And after REST ms with the page at rest,
 * any pin still waiting with a part of it on the screen lands; a pin wholly
 * below the fold goes on waiting for the scroll, unseen.
 *
 * How: the window's picture stays exactly as it is (it is the first
 * screen's largest picture and is never touched). Over it, a canvas the
 * picture's size draws, from one small sprite cut by tools/pins-cut.mjs
 * from the app's own Map: under each pin, the Map with every marker hidden
 * (its edges faded into the picture), and each pin alone with its own soft
 * shadow and name. The canvas covers the pins before the window is first
 * seen; the pins fall on it.
 *
 * The machine in transit takes no part: its dot, halo and dotted path are
 * the picture's own, never covered, never moved, and the top line keeps
 * "1 in transit" as the capture has it.
 *
 * Nothing happens, and the plain capture stands as today, on a phone or a
 * tablet, under reduced motion, under Less motion, with no script, without
 * GSAP, and whenever the sprite is not ready before the window starts to
 * rise (no pin is ever seen and then taken away).
 *
 * For checking frames (with motion.js's ?t, which holds the entrance):
 *   ?pt=ms    the pins' own clock held at ms after the window landed; it
 *             moves only by window.Massetto.pins.tick(ms). The scroll still
 *             wakes the pins, on the held clock.
 *   ?t or ?ht without ?pt: nothing armed, the plain capture, so every
 *             earlier row's held frames read as they did
 * window.Massetto.pins: { state(), tick(ms), pins() } for frames and clips.
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var fig = document.querySelector('[data-pins]');
  var shot = fig && fig.querySelector('.window-shot');
  if (!shot) return;
  var laptop = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
  if (!laptop.matches || html.classList.contains('reduce') || !window.HTMLCanvasElement) return;

  var params = new URLSearchParams(window.location.search);
  function num(k) { var v = params.get(k); return v === null || v === '' || isNaN(+v) ? null : +v; }
  var holdP = num('pt');
  // motion.js's ?t or ?ht alone (every earlier row's frames): the plain
  // capture, as before this row
  if ((num('t') !== null || num('ht') !== null) && holdP === null) return;
  var held = holdP !== null;

  /* tools/pins-cut.mjs, from .scratch/row-6/cut (the app's next at cbfedde,
     row P's map at 18 Nov 2026 13:40 India time). In the picture's own
     pixels (2352 by 1752): where each piece stands (x, y, w, h), its place
     in the sprite (sx; the grounds on the top row, the pins on the row at
     py), its stacking order (z) and how many degrees of latitude it stands
     south of the northernmost pin. Each piece has 32 px of room above its
     mark and 52 below (the shadow): the mark's foot, its place on the Map,
     is at y + h - 52. */
  var PIC_W = 2352, ROOM_TOP = 32, ROOM_FOOT = 52;
  var CUT = { sw: 3002, sh: 484, py: 244, pins: [
    { x: 928, y: 326, w: 490, h: 230, sx: 0, z: 5, south: 0 },       // Drelma Store Building
    { x: 950, y: 686, w: 444, h: 240, sx: 494, z: 4, south: 4.23 },  // 2 places, by Pune
    { x: 1816, y: 788, w: 482, h: 230, sx: 942, z: 3, south: 5.28 }, // Baravel Warehouse 3
    { x: 1228, y: 802, w: 594, h: 230, sx: 1428, z: 2, south: 5.44 },// Trelvin OSD Block
    { x: 1320, y: 1210, w: 444, h: 230, sx: 2026, z: 0, south: 10.1 },// 8 places, Bengaluru
    { x: 1168, y: 1386, w: 528, h: 240, sx: 2474, z: 1, south: 12.23 }// 3 places, the south
  ] };
  var EACH = 500, PER_DEG = 22, FALL = 24, FADE = 200;
  // Row 6b: a waiting pin lands when its place is LINE px above the bottom
  // edge; pins that wake together start at least GAP ms apart; after REST ms
  // at rest, a waiting pin with a part on the screen lands.
  var LINE = 120, GAP = 90, REST = 3000;
  var byZ = CUT.pins.slice().sort(function (a, b) { return a.z - b.z; });
  CUT.pins.forEach(function (p) { p.start = null; });

  var state = 'loading';
  var sprite = new Image();
  var q = (window.devicePixelRatio || 1) >= 1.5 ? 1 : 0.5; // the sprite's scale
  var base = '/massetto/assets/img/map-pins-' + (q === 1 ? '2352' : '1176');
  var ready = false;
  sprite.decoding = 'async';
  try { sprite.fetchPriority = 'low'; } catch (e) { /* older browsers */ }
  sprite.onload = function () {
    (sprite.decode ? sprite.decode() : Promise.resolve()).then(function () { ready = true; }, function () { ready = true; });
  };
  sprite.onerror = function () {
    if (sprite.src.indexOf('.avif') > 0) sprite.src = base + '.webp'; else off();
  };
  // Asked for only once the first screen's entrance has begun (motion.js
  // starts it when the fonts and the Map's picture are in and decoded), so
  // it never shares the line or the decoder with the Map's own picture.
  // Measured on a throttled laptop: fetched with the page, or as soon as
  // the picture had loaded, it put the Map's first showing 250 to 300 ms
  // later. It then has the half second before the window rises to arrive;
  // if it does not, nothing happens.
  function fetchSprite() { if (state === 'loading' && !sprite.src) sprite.src = base + '.avif'; }

  var canvas = null, ctx = null, cssW = 0, cssH = 0, ease = null;
  var t0 = 0, clock = 0, lastMove = 0, lastStart = -Infinity, fadeFrom = null;
  var frame = 0, restTimer = 0, firstLook = true;

  function now() { return held ? clock : window.performance.now() - t0; }

  function off() {
    state = state === 'wave' ? 'done' : 'off';
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    canvas = null;
    window.removeEventListener('scroll', moved);
    if (frame) window.cancelAnimationFrame(frame);
    if (restTimer) window.clearTimeout(restTimer);
    frame = 0; restTimer = 0;
  }

  function size() {
    if (!canvas) return;
    cssW = shot.offsetWidth; cssH = shot.offsetHeight;
    var dpr = window.devicePixelRatio || 1;
    canvas.style.left = shot.offsetLeft + 'px';
    canvas.style.top = shot.offsetTop + 'px';
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    draw(state === 'wave' ? now() : -Infinity);
  }

  // One frame at clock t: the grounds, then each pin that has started, in
  // its stacking order.
  function draw(t) {
    if (!ctx) return;
    var k = cssW / PIC_W;
    ctx.clearRect(0, 0, cssW, cssH);
    CUT.pins.forEach(function (p) {
      ctx.drawImage(sprite, p.sx * q, 0, p.w * q, p.h * q, p.x * k, p.y * k, p.w * k, p.h * k);
    });
    byZ.forEach(function (p) {
      if (p.start === null) return;
      var u = Math.max(0, Math.min(1, (t - p.start) / EACH));
      if (u <= 0) return;
      var e = ease ? ease(u) : u;
      ctx.globalAlpha = Math.min(1, u / 0.4);
      ctx.drawImage(sprite, p.sx * q, CUT.py * q, p.w * q, p.h * q, p.x * k, p.y * k - FALL * (1 - e), p.w * k, p.h * k);
      ctx.globalAlpha = 1;
    });
  }

  function cover() {
    canvas = document.createElement('canvas');
    canvas.className = 'pins-layer';
    canvas.setAttribute('aria-hidden', 'true');
    fig.appendChild(canvas);
    state = 'covered';
    size();
    window.addEventListener('resize', function () {
      if (!canvas) return;
      if (!laptop.matches) { off(); return; }
      size();
      kick();
    });
  }

  // Wakes the pins whose time has come, north to south, and starts each at
  // least GAP ms after the last one started (the first batch, when the
  // window lands, keeps row 6's 22 ms for every degree of latitude).
  function wake(list, t) {
    if (!list.length) return;
    list.sort(function (a, b) { return a.south - b.south; });
    var from = list[0].south;
    list.forEach(function (p) {
      p.start = Math.max(t + (p.south - from) * PER_DEG, lastStart + GAP);
      lastStart = p.start;
    });
  }

  // One look at the page: has the window left, which pins wake, what to
  // draw. Returns true while something is moving.
  function step() {
    if (state !== 'wave') return false;
    if (html.classList.contains('reduce')) { off(); return false; }
    var t = now();
    var r = shot.getBoundingClientRect();
    var vh = window.innerHeight;
    // the window has left the screen: every pin simply there
    if (r.bottom <= 0 || r.top >= vh) { off(); return false; }
    var k = r.width / PIC_W;
    var first = firstLook;
    firstLook = false;
    var atRest = t - lastMove >= REST;
    var fresh = [];
    CUT.pins.forEach(function (p) {
      if (p.start !== null) return;
      var place = r.top + (p.y + p.h - ROOM_FOOT) * k;
      var top = r.top + (p.y + ROOM_TOP) * k;
      if ((first && place <= vh) || place <= vh - LINE || (atRest && top < vh)) fresh.push(p);
    });
    wake(fresh, t);

    var waiting = 0, moving = false, end = -Infinity;
    CUT.pins.forEach(function (p) {
      if (p.start === null) { waiting++; return; }
      end = Math.max(end, p.start + EACH);
      if (t < p.start + EACH) moving = true;
    });
    if (!waiting && t >= end) {
      // every pin landed: the canvas fades and goes, leaving the picture
      if (fadeFrom === null) fadeFrom = t;
      var f = (t - fadeFrom) / FADE;
      if (f >= 1) { off(); return false; }
      draw(end);
      canvas.style.opacity = String(1 - f);
      return true;
    }
    draw(t);
    // asleep: wake again at REST, unless the page is at rest already (then
    // only the scroll wakes the pins still below the fold)
    if (!moving && waiting && !held && !atRest) rest(t);
    return moving;
  }

  // Live: a frame at a time while something moves; otherwise asleep until
  // the page scrolls or REST ms have passed at rest.
  function loop() {
    frame = 0;
    if (step()) frame = window.requestAnimationFrame(loop);
  }
  function kick() {
    if (held) { step(); return; }
    if (!frame && state === 'wave') frame = window.requestAnimationFrame(loop);
  }
  function rest(t) {
    if (restTimer) window.clearTimeout(restTimer);
    restTimer = window.setTimeout(function () { restTimer = 0; kick(); }, Math.max(0, REST - (t - lastMove)) + 30);
  }
  function moved() {
    lastMove = now();
    if (restTimer) { window.clearTimeout(restTimer); restTimer = 0; }
    kick();
  }

  function wave(gsap) {
    state = 'wave';
    try { ease = gsap.parseEase('house'); } catch (e) { ease = null; }
    if (!ease) ease = gsap.parseEase('expo.out');
    t0 = window.performance.now();
    // at rest counts from the landing (or from the last scroll)
    clock = 0; lastMove = 0;
    window.addEventListener('scroll', moved, { passive: true });
    kick();
    if (held && holdP) { clock = holdP; step(); }
  }

  // Waits frame by frame: covers the pins once the sprite is ready, if the
  // window has not begun to rise (motion.js's entrance raises it from
  // 500 ms); starts the wave when the entrance is done and the window flat.
  function watch() {
    if (state === 'off' || state === 'done') return;
    var gsap = window.gsap;
    var tl = window.__first;
    if (html.classList.contains('reduce')) { off(); return; }
    if (html.classList.contains('settled') && !tl) { off(); return; }
    if (state === 'loading') {
      if (tl) fetchSprite();
      if (ready) {
        if (!tl || tl.time() <= 0.5 || held) cover();
        else { off(); return; }
      } else if (tl && tl.time() > 0.5 && !held) { off(); return; }
    }
    if (state === 'covered' && tl && gsap && tl.progress() >= 1) { wave(gsap); return; }
    window.requestAnimationFrame(watch);
  }
  window.requestAnimationFrame(watch);

  window.Massetto = window.Massetto || {};
  window.Massetto.pins = {
    state: function () { return state; },
    // the held clock (?pt): move it to ms after the window landed
    tick: function (ms) { clock = ms; step(); },
    // each pin: 'waiting', 'landing' or 'landed' at this moment
    pins: function () {
      var t = now();
      return CUT.pins.map(function (p) {
        if (state === 'done' || state === 'off') return 'landed';
        return p.start === null ? 'waiting' : t >= p.start + EACH ? 'landed' : 'landing';
      });
    },
    line: LINE, gap: GAP, rest: REST
  };
})();
