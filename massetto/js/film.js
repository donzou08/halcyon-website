/* Massetto's sales film at #time (15 Dec 2026, his word "make that page
 * look amazing"). Fetched by demo.js once the visitor reaches the details
 * step, after demo.js has drawn the browser's own player, so the film plays
 * even if this file never comes or fails.
 *
 * - The stage: the film's own drawn company standing around the player, on
 *   its slab, drawn here in the film's colours and laid out from the
 *   player's own box at every width; nothing of it is cut by the screen's
 *   edge (a piece without the room is left out).
 * - Our own player: play and pause, the time, one bar made of the eight
 *   parts, captions, speed, sound, full screen. Never starts by itself. The
 *   controls are a strip under the picture (round 2: the film's own
 *   captions are at its foot), there once the film moves and staying while
 *   it is in the page; in full screen they lie at the foot and go after
 *   2.5 s without movement while playing, back on movement, touch or a key.
 * - The start (16 Dec 2026, an iPhone: "doesn't play immediately"): two
 *   bytes of the file are asked for at the details step, so the server has
 *   it at hand, and nothing more before the press; Safari alone takes the
 *   film's head when its step opens (Chrome would take 4 to 6 MB for it,
 *   measured). From the press until the film's first picture the cover
 *   stays and its button says it is loading, and no further tap stops it:
 *   one press is enough.
 * - The lights: while the film plays and is in view, the page dims to a deep
 *   ocean dark in 700 ms and the film steps forward, the one bright thing;
 *   on pause, at the end, or once the visitor goes to the times, they come
 *   up again.
 * - On a phone, a quiet "Pick a time" at the foot of the screen while the
 *   calendar's heading is out of view or the film plays, until the
 *   calendar is in view.
 * Nothing here is counted or sent anywhere. */
(function () {
  'use strict';
  var D = window.MassettoDemo;
  if (!D || !D.film) return;
  var F = D.film(), V = F.v, reduce = F.reduce;
  var stage = document.querySelector('[data-film]');
  var box = document.querySelector('[data-video="sales"]');
  var vid = box && box.querySelector('video');
  if (!V || !stage || !vid) return;
  var html = document.documentElement, doc = document;
  var EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
  var ART = '/massetto/assets/film/';
  var NS = 'http://www.w3.org/2000/svg';
  var parts = (V.chapters || []).slice(), LEN = V.length || 361;
  var frame, ui, track, segs = [], tip, timeEl, partEl, list = [], dark, pick, world, slab, pieces = [], touchy = false;
  var lastK = -1, btn = {}, step = F.step, inView = true, calSeen = false, kbd = false, idleT = 0, waitT = 0, want = null, seen = [], best = [];
  // begun: its first picture was shown; pressed: play was pressed; broken: it
  // failed before any press (asked for again at the press)
  var begun = false, pressed = false, broken = false, wantFull = false, lateT = 0, saver = !!(navigator.connection || {}).saveData, safari = 'webkitSupportsPresentationMode' in vid;
  var $ = function (s, c) { return (c || doc).querySelector(s); };

  function el(tag, cls, attrs, inner) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (inner != null) e.innerHTML = inner;
    return e;
  }
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function len() { return isFinite(vid.duration) && vid.duration > 0 ? vid.duration : LEN; }
  function partAt(t) { var k = 0; parts.forEach(function (p, i) { if (t >= p.at - 0.05) k = i; }); return k; }
  function partEnd(i) { return i + 1 < parts.length ? parts[i + 1].at : len(); }

  /* ------------------------------------------------------------ icons */
  var I = {
    play: '<path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10.2-6.4a.8.8 0 0 0 0-1.4L9.7 4.9a.8.8 0 0 0-1.2.7z"/>',
    pause: '<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>',
    cc: '<rect x="3" y="5.5" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.6 10.3a2.3 2.3 0 1 0 0 3.4M16.6 10.3a2.3 2.3 0 1 0 0 3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    sound: '<path d="M4 9.4h3.4L12 5.6v12.8l-4.6-3.8H4a1 1 0 0 1-1-1v-3.2a1 1 0 0 1 1-1z"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6M18.1 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    mute: '<path d="M4 9.4h3.4L12 5.6v12.8l-4.6-3.8H4a1 1 0 0 1-1-1v-3.2a1 1 0 0 1 1-1z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    full: '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    small: '<path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    down: '<path d="M12 5v13M6.5 12.5 12 18l5.5-5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">' + I[k] + '</svg>'; }
  function pic(name, widths, sizes, alt, cls) {
    var s = function (x) { return widths.map(function (w) { return ART + name + '-' + w + '.' + x + ' ' + w + 'w'; }).join(', '); };
    return '<picture' + (cls ? ' class="' + cls + '"' : '') + '><source type="image/avif" srcset="' + s('avif') + '" sizes="' + sizes + '"><img src="' + ART + name + '-' + widths[0] + '.webp" srcset="' + s('webp') + '" sizes="' + sizes + '" alt="' + alt + '" decoding="async"></picture>';
  }

  /* The cover: V.cover from 768 px wide, V.coverNear (if set) under it and
     on a phone held sideways. */
  var NEAR = '(max-width: 767px), (max-height: 520px)';
  function cover() {
    var W3 = [720, 1280, 1920], set = function (b, x) { return W3.map(function (w) { return b + '-' + w + '.' + x + ' ' + w + 'w'; }).join(', '); };
    var big = V.cover || ART + 'cover', near = V.coverNear || big, sz = '(min-width: 1200px) 1120px, (min-width: 768px) 92vw, 100vw';
    return '<picture>' +
      // (a phone held sideways too: the close-up, its button under the pins)
      (near !== big ? '<source media="' + NEAR + '" type="image/avif" srcset="' + set(near, 'avif') + '" sizes="100vw"><source media="' + NEAR + '" type="image/webp" srcset="' + set(near, 'webp') + '" sizes="100vw">' : '') +
      '<source type="image/avif" srcset="' + set(big, 'avif') + '" sizes="' + sz + '"><img src="' + big + '-1280.webp" srcset="' + set(big, 'webp') + '" sizes="' + sz + '" alt="" decoding="async"></picture>';
  }

  /* ----------------------------------------------------------- player */
  function player() {
    frame = $('.video-frame', box);
    frame.classList.add('film-frame');
    frame.setAttribute('data-state', 'cover');
    vid.removeAttribute('controls');
    vid.removeAttribute('poster');
    vid.setAttribute('tabindex', '-1');
    var tr = $('track', vid);
    if (tr) tr.removeAttribute('default');
    // the picture's things in one layer the picture's size; under the
    // picture, the strip of controls (it never lies on the picture)
    frame.insertAdjacentHTML('beforeend',
      '<div class="film-pic">' +
        '<div class="film-cover" data-cover>' + cover() + '</div>' +
        '<button class="film-play" type="button" data-film-play><span class="film-disc">' + icon('play') + '</span><span class="film-say">Play the film</span><span class="film-len">6 min</span></button>' +
        '<button class="film-resume" type="button" data-resume aria-label="Play" title="Play"><span class="film-disc">' + icon('play') + '</span></button>' +
        '<div class="film-ring" data-ring aria-hidden="true"></div>' +
        '<div class="film-card film-end" data-end hidden><div class="film-card-in"><button class="btn btn-primary btn-lg" type="button" data-skip>Pick a time</button><button class="btn btn-line btn-lg" type="button" data-again>Play it again</button></div></div>' +
        '<div class="film-card film-fail" data-fail hidden role="alert"><div class="film-card-in"><p>The film did not load.</p><button class="btn btn-line btn-lg" type="button" data-retry>Try again</button></div></div>' +
      '</div>' +
      '<div class="film-ui" data-ui><div class="film-ui-in">' +
        '<div class="film-track" role="slider" tabindex="0" aria-label="Time" aria-valuemin="0" data-track><div class="film-segs"></div><span class="film-tip" aria-hidden="true"></span></div>' +
        '<div class="film-row">' +
          '<button class="film-b" type="button" data-c="play"></button>' +
          '<span class="film-time" data-time></span>' +
          '<span class="film-part" data-part-now></span>' +
          '<span class="film-gap"></span>' +
          (V.captions ? '<button class="film-b" type="button" data-c="cc" aria-label="Captions" title="Captions" aria-pressed="false">' + icon('cc') + '</button>' : '') +
          '<button class="film-b film-speed" type="button" data-c="speed" title="Speed"></button>' +
          '<button class="film-b" type="button" data-c="mute" aria-pressed="true"></button>' +
          '<button class="film-b" type="button" data-c="full" aria-pressed="false"></button>' +
        '</div>' +
      '</div></div>');
    ui = $('[data-ui]', frame); track = $('[data-track]', frame); tip = $('.film-tip', frame);
    timeEl = $('[data-time]', frame); partEl = $('[data-part-now]', frame);
    ['play', 'cc', 'speed', 'mute', 'full'].forEach(function (k) { btn[k] = $('[data-c="' + k + '"]', frame); });
    var sg = $('.film-segs', track);
    segs = parts.map(function (p, i) {
      var s = el('span', 'film-seg', null, '<i></i>');
      s.style.flexGrow = Math.max(1, partEnd(i) - p.at);
      sg.appendChild(s);
      return s;
    });
    // the caption file stays off (and unfetched) until the button turns it on
    if (tr) tr.track.mode = 'disabled';
    // the part list: one line on a laptop, a row that slides on a phone
    var ol = el('ol', 'film-parts', { 'aria-label': 'The eight parts' });
    parts.forEach(function (p, i) {
      var li = el('li'), b = el('button', 'film-pt', { type: 'button' });
      b.innerHTML = '<span class="film-still">' + pic('part-' + (i + 1), [240, 400], '(min-width: 768px) 132px, 150px', '') + '<i class="film-got"><b></b></i></span><span class="film-pn"></span>';
      $('.film-pn', b).textContent = p.title;
      b.addEventListener('click', function () { go(p.at); poke(); });
      li.appendChild(b); ol.appendChild(li);
      list.push(b);
      seen.push(false); best.push(0);
    });
    box.appendChild(ol);
    // holds the player's place in the page while it takes a sideways
    // phone's whole screen
    hold = el('div', 'film-hold', { 'aria-hidden': 'true' });
    hold.hidden = true;
    box.insertBefore(hold, frame);
    sync(); speedSay(); muteSay(); fullSay();
    events();
  }

  /* Play, from where it is or from t. */
  function go(t) {
    if (t != null) { if (vid.readyState >= 1) vid.currentTime = t; else want = t; }
    pressed = true;
    vid.preload = 'auto';
    // (its head failed before the press: asked for again)
    if (broken) { broken = false; vid.load(); }
    show(begun ? 'playing' : 'loading');
    late();
    var p = vid.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') state(); });
  }
  /* While it loads a press only asks again: it never stops the start. */
  function toggle() {
    if (frame.getAttribute('data-state') === 'loading') { var p = vid.play(); if (p && p.catch) p.catch(function () {}); return; }
    if (vid.paused || vid.ended) go(vid.ended ? 0 : null); else vid.pause();
  }
  /* The film's first picture is on the screen: the cover goes, the strip
     comes and stays, the lights go down. */
  function begin() {
    if (begun || vid.paused) return;
    begun = true;
    clearTimeout(lateT);
    frame.setAttribute('data-started', '');
    state();
  }
  /* No picture 20 s after the press: it says so, and "Try again" goes on
     from what has come. */
  function late() {
    clearTimeout(lateT);
    if (!begun) lateT = setTimeout(function () { if (!begun && frame.getAttribute('data-state') === 'loading') { vid.pause(); fail(); } }, 20000);
  }
  function show(n) {
    var l = n === 'loading';
    frame.setAttribute('data-state', n);
    frame.setAttribute('aria-busy', String(l));
    $('.film-say', frame).textContent = l ? 'Loading the film...' : 'Play the film';
  }
  function state() {
    var s = frame.getAttribute('data-state');
    if (s === 'failed') return;
    var n = vid.ended ? 'ended' : !vid.paused ? (begun ? 'playing' : 'loading') : begun ? 'paused' : 'cover';
    show(n);
    $('[data-end]', frame).hidden = n !== 'ended';
    btn.play.innerHTML = icon(n === 'playing' ? 'pause' : 'play');
    btn.play.setAttribute('aria-label', n === 'playing' ? 'Pause' : 'Play');
    btn.play.title = n === 'playing' ? 'Pause' : 'Play';
    if (n !== 'playing') awake(); else poke();
    bigly();
    lights();
  }
  function sync() {
    var t = scrub != null ? scrub : want != null ? want : vid.currentTime || 0, L = len(), k = partAt(t);
    segs.forEach(function (s, i) {
      var a = parts[i].at, e = partEnd(i);
      s.firstChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, (t - a) / (e - a))) + ')';
      s.classList.toggle('on', i === k);
    });
    // the time and the length both to the nearest second, so the end reads
    // "6:01 / 6:01"
    timeEl.textContent = clock(Math.round(vid.ended ? L : Math.min(t, L))) + ' / ' + clock(Math.round(L));
    partEl.textContent = parts[k] ? parts[k].title : '';
    track.setAttribute('aria-valuemax', Math.round(L));
    track.setAttribute('aria-valuenow', Math.round(t));
    track.setAttribute('aria-valuetext', clock(t) + ' of ' + clock(Math.round(L)) +(parts[k] ? ', ' + parts[k].title : ''));
    // the list: the part that plays marked (and in view, where the row
    // slides); how much of each was seen
    if (k !== lastK && frame.getAttribute('data-state') !== 'cover') {
      lastK = k;
      var ol = list[0] && list[0].closest('ol'), li = list[k] && list[k].parentNode;
      if (ol && li && ol.scrollWidth > ol.clientWidth + 4) {
        var x = li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2;
        ol.scrollTo({ left: Math.max(0, x), behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    if (begun && !vid.paused && scrub == null) {
      best[k] = Math.max(best[k], (t - parts[k].at) / (partEnd(k) - parts[k].at));
      if (best[k] > 0.92) seen[k] = true;
    }
    list.forEach(function (b, i) {
      var started = frame.getAttribute('data-state') !== 'cover';
      if (i === k && started) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      b.classList.toggle('seen', seen[i]);
      b.querySelector('.film-got b').style.transform = 'scaleX(' + (seen[i] ? 1 : Math.min(1, best[i])) + ')';
    });
  }
  function speedSay() {
    var r = vid.playbackRate, s = (r === 1 ? '1' : String(r)) + '×';
    btn.speed.textContent = s;
    btn.speed.setAttribute('aria-label', 'Speed, ' + (r === 1 ? '1' : r));
  }
  function muteSay() {
    btn.mute.innerHTML = icon(vid.muted ? 'mute' : 'sound');
    btn.mute.setAttribute('aria-label', 'Sound');
    btn.mute.title = 'Sound';
    btn.mute.setAttribute('aria-pressed', String(!vid.muted));
  }
  function isFull() { return (doc.fullscreenElement || doc.webkitFullscreenElement) === frame; }
  // full screen, or the whole screen of a phone held sideways
  function whole() { return isFull() || big; }
  function fullSay() {
    var f = isFull();
    btn.full.innerHTML = icon(f || big ? 'small' : 'full');
    btn.full.setAttribute('aria-label', 'Full screen');
    btn.full.title = 'Full screen';
    btn.full.setAttribute('aria-pressed', String(f || big));
    frame.classList.toggle('is-full', f);
    if (f || big) poke(); else awake();
    bigly();
  }
  function full() {
    // the whole screen of a phone held sideways: the button returns to the page
    if (big) { bigOff = true; bigly(); return; }
    if (doc.fullscreenElement || doc.webkitFullscreenElement) { (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); return; }
    var r = frame.requestFullscreen || frame.webkitRequestFullscreen;
    // iPhone: Safari's own player (it has no full screen for a box)
    if (r && (doc.fullscreenEnabled || doc.webkitFullscreenEnabled)) { var p = r.call(frame); if (p && p.catch) p.catch(function () {}); }
    else if (vid.webkitEnterFullscreen) { if (vid.readyState < 1) { wantFull = true; go(); } else own(); }
  }
  // (Safari refuses it before the film's head is there)
  function own() { wantFull = false; try { vid.webkitEnterFullscreen(); } catch (e) { /* it stays in the page */ } }
  /* A phone held sideways (a screen in landscape under 500 px high): while
     the film plays, or is paused after it has played, the player takes the
     whole screen on the plain dark, the picture as large as fits, the strip
     over its foot (it goes after 2.5 s without a touch while playing). The
     page under it holds its place. Turned upright, "Skip to the times", the
     full screen button and the end bring the page's player back, at the
     same second. */
  var bigMq = window.matchMedia ? matchMedia('(orientation: landscape) and (max-height: 500px)') : null, big = false, bigOff = false, hold = null;
  // where the page stood upright (kept while upright only: the turn itself
  // moves it), and where it stood when the player took the whole screen
  var keepY = null, enterY = null;
  addEventListener('scroll', function () { if (!big && !(bigMq && bigMq.matches)) keepY = scrollY; }, { passive: true });
  function bigly() {
    if (!frame || !hold) return;
    var s = frame.getAttribute('data-state');
    var want = !!bigMq && bigMq.matches && !bigOff && !isFull() && frame.hasAttribute('data-started') &&
      // (not while he is at the times, the film scrolled away)
      (s === 'playing' || s === 'paused') && step === 'time' && !stage.hidden && inView;
    if (want === big) return;
    if (want) { hold.style.height = frame.offsetHeight + 'px'; hold.hidden = false; enterY = scrollY; }
    big = want;
    frame.classList.toggle('is-big', big);
    html.classList.toggle('film-big', big);
    // back in the page: the page where it stood (not after "Skip to the
    // times", which goes to the calendar)
    if (!big) {
      hold.hidden = true;
      var y = enterY == null ? null : bigMq && bigMq.matches ? enterY : keepY != null ? keepY : enterY;
      requestAnimationFrame(function () { layout(); if (y != null) scrollTo(0, y); });
    }
    fullSay();
    lights();
  }
  function captions() {
    var t = vid.textTracks && vid.textTracks[0];
    if (!t || !btn.cc) return;
    t.mode = t.mode === 'showing' ? 'disabled' : 'showing';
    btn.cc.setAttribute('aria-pressed', String(t.mode === 'showing'));
    // the file's lines stand at the top, clear of the film's own at its foot
    var up = function () { [].forEach.call(t.cues || [], function (c) { c.snapToLines = true; c.line = 1; }); };
    up();
    var tr = $('track', vid);
    if (tr) tr.addEventListener('load', up, { once: true });
  }

  /* In the page the strip stays. In full screen it goes after 2.5 s without
     movement while playing. */
  function awake() { clearTimeout(idleT); frame.removeAttribute('data-idle'); }
  function poke() {
    awake();
    if (frame.getAttribute('data-state') !== 'playing' || !whole()) return;
    idleT = setTimeout(function () {
      // (a mouse resting on the strip keeps it; a touch leaves no hover)
      if (vid.paused || (kbd && frame.contains(doc.activeElement) && doc.activeElement !== vid) || !touchy && frame.matches(':hover') && ui.matches(':hover')) return;
      frame.setAttribute('data-idle', '');
    }, 2500);
  }

  /* The bar: a tap or a drag seeks; the part's name above it. */
  var scrub = null, dragging = false;
  function at(x) { var r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / r.width)) * len(); }
  function tipAt(t, x) {
    var k = partAt(t), r = track.getBoundingClientRect();
    tip.textContent = parts[k] ? parts[k].title : '';
    var w = tip.offsetWidth, left = x == null ? (segs[k].offsetLeft + segs[k].offsetWidth / 2) : x - r.left;
    tip.style.left = Math.max(w / 2, Math.min(r.width - w / 2, left)) + 'px';
    track.classList.add('tip');
  }

  function events() {
    vid.addEventListener('play', state);
    vid.addEventListener('pause', state);
    vid.addEventListener('ended', function () { state(); seen[parts.length - 1] = true; sync(); });
    vid.addEventListener('playing', function () {
      wait(false);
      if (!begun && vid.requestVideoFrameCallback) vid.requestVideoFrameCallback(begin);
      state();
    });
    // (where no picture is reported, the film's clock moving says it)
    var t1 = null;
    vid.addEventListener('timeupdate', function () {
      if (!begun && !vid.paused && !vid.seeking) { if (t1 != null && vid.currentTime > t1) begin(); t1 = vid.currentTime; }
      sync();
    });
    vid.addEventListener('seeked', sync);
    vid.addEventListener('durationchange', sync);
    vid.addEventListener('loadedmetadata', function () { if (want != null) { vid.currentTime = want; want = null; } if (wantFull) own(); sync(); });
    vid.addEventListener('waiting', function () { wait(true); });
    vid.addEventListener('seeking', function () { if (!vid.paused) wait(true); });
    vid.addEventListener('canplay', function () { wait(false); });
    vid.addEventListener('ratechange', speedSay);
    vid.addEventListener('volumechange', muteSay);
    vid.addEventListener('error', fail);
    var src = $('source', vid);
    if (src) src.addEventListener('error', fail);
    // turned upright again: the page's player, and the next turn sideways
    // takes the whole screen again
    if (bigMq) {
      var turned = function () { if (!bigMq.matches) bigOff = false; bigly(); };
      if (bigMq.addEventListener) bigMq.addEventListener('change', turned); else if (bigMq.addListener) bigMq.addListener(turned);
    }
    // "Skip to the times" and "Pick a time" bring the page back
    doc.addEventListener('click', function (e) { if (big && e.target.closest && e.target.closest('[data-skip]')) { bigOff = true; enterY = null; bigly(); } }, true);
    doc.addEventListener('fullscreenchange', fullSay);
    doc.addEventListener('webkitfullscreenchange', fullSay);
    vid.addEventListener('webkitendfullscreen', state);

    frame.addEventListener('click', function (e) {
      var t = e.target, b = t.closest('button');
      if (b && b.hasAttribute('data-skip')) return; // demo.js: to the times
      if (b) {
        var c = b.getAttribute('data-c');
        if (b.hasAttribute('data-film-play') ||b.hasAttribute('data-resume') || c === 'play') toggle();
        else if (b.hasAttribute('data-again')) go(0);
        else if (b.hasAttribute('data-retry')) retry();
        else if (c === 'cc') captions();
        else if (c === 'speed') vid.playbackRate = vid.playbackRate === 1 ? 1.25 : vid.playbackRate === 1.25 ? 1.5 : 1;
        else if (c === 'mute') vid.muted = !vid.muted;
        else if (c === 'full') full();
        poke();
        return;
      }
      if (t.closest('[data-ui]') || t.closest('.film-card')) return;
      // a press on the picture plays and pauses; in full screen a touch
      // while the strip is away only brings it back
      if (touchy && wasIdle) { poke(); return; }
      toggle(); poke();
    });
    frame.addEventListener('dblclick', function (e) { if (!touchy && !e.target.closest('[data-ui],button')) full(); });
    var wasIdle = false;
    var lastPd = 0;
    frame.addEventListener('pointerdown', function (e) { lastPd = Date.now(); touchy = e.pointerType === 'touch'; wasIdle = frame.hasAttribute('data-idle'); kbd = false; poke(); });
    // (a browser that sends a touch without a pointer event)
    frame.addEventListener('touchstart', function () { if (Date.now() - lastPd < 400) return; touchy = true; wasIdle = frame.hasAttribute('data-idle'); kbd = false; poke(); }, { passive: true });
    frame.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') poke(); });
    frame.addEventListener('pointerleave', function () { if (frame.getAttribute('data-state') === 'playing' && !kbd && whole()) { clearTimeout(idleT); idleT = setTimeout(function () { if (!vid.paused && whole()) frame.setAttribute('data-idle', ''); }, 900); } });
    frame.addEventListener('focusin', function () { if (kbd) awake(); });
    // (a button that loses its focus because the strip went away does not
    // bring the strip back)
    frame.addEventListener('focusout', function () { setTimeout(function () { if (!frame.hasAttribute('data-idle')) poke(); }, 0); });

    track.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      dragging = true; track.setPointerCapture(e.pointerId);
      scrub = at(e.clientX); sync(); tipAt(scrub, e.clientX);
      e.preventDefault();
    });
    track.addEventListener('pointermove', function (e) {
      if (dragging) { scrub = at(e.clientX); sync(); }
      if (dragging || e.pointerType !== 'touch') tipAt(at(e.clientX), e.clientX);
    });
    var drop = function () {
      if (!dragging) return;
      dragging = false;
      var t = scrub; scrub = null;
      if (vid.readyState >= 1) vid.currentTime = t; else go(t);
      if (frame.getAttribute('data-state') === 'cover') go(t);
      sync(); track.classList.remove('tip'); poke();
    };
    track.addEventListener('pointerup', drop);
    track.addEventListener('pointercancel', drop);
    track.addEventListener('pointerleave', function () { if (!dragging && doc.activeElement !== track) track.classList.remove('tip'); });
    track.addEventListener('focus', function () { if (kbd) tipAt(vid.currentTime || 0); });
    track.addEventListener('blur', function () { track.classList.remove('tip'); });
    track.addEventListener('keydown', function (e) {
      var k = e.key, t = vid.currentTime || 0, n = null;
      if (k === 'ArrowLeft' || k === 'ArrowDown') n = t - 5;
      else if (k === 'ArrowRight' || k === 'ArrowUp') n = t + 5;
      else if (k === 'PageDown') n = t - 30;
      else if (k === 'PageUp') n = t + 30;
      else if (k === 'Home') n = 0;
      else if (k === 'End') n = len() - 1;
      if (n == null) return;
      e.preventDefault(); e.stopPropagation();
      seek(n); tipAt(Math.max(0, Math.min(len(), n)));
    });

    // the keys, while the film's step is open: Space or K, the arrows, M, F, C
    doc.addEventListener('keydown', function (e) {
      kbd = true;
      if (step !== 'time' || e.altKey || e.ctrlKey || e.metaKey || stage.hidden) return;
      var t = e.target, inFrame = frame.contains(t), loose = t === doc.body || t === doc.documentElement || t === vid || t === frame;
      if (!inFrame && !loose) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      var k = e.key.toLowerCase(), onBtn = t.tagName === 'BUTTON';
      if (k === ' ' && onBtn) return;
      if (k === ' ' || k === 'k') { e.preventDefault(); toggle(); }
      else if (k === 'arrowleft' && t !== track) { e.preventDefault(); seek((vid.currentTime || 0) - 5); }
      else if (k === 'arrowright' && t !== track) { e.preventDefault(); seek((vid.currentTime || 0) + 5); }
      else if (k === 'm') vid.muted = !vid.muted;
      else if (k === 'f') full();
      else if (k === 'c') captions();
      else return;
      poke();
    });
    doc.addEventListener('pointerdown', function () { kbd = false; }, true);
    doc.addEventListener('touchstart', function () { kbd = false; }, { capture: true, passive: true });
  }
  function seek(n) {
    n = Math.max(0, Math.min(len() - 0.2, n));
    if (vid.readyState >= 1) vid.currentTime = n; else { want = n; if (frame.getAttribute('data-state') === 'cover') { vid.preload = 'metadata'; vid.load(); } }
    sync();
  }
  // (the ring is for a film that has begun; before that the cover's button
  // says it is loading)
  function wait(on) {
    clearTimeout(waitT);
    if (!on || !begun) { frame.removeAttribute('data-wait'); return; }
    waitT = setTimeout(function () { frame.setAttribute('data-wait', ''); }, 260);
  }
  function fail() {
    wait(false);
    clearTimeout(lateT);
    // nothing was pressed yet: the cover stays, the press asks for it again
    if (!pressed) { broken = true; return; }
    show('failed');
    $('[data-fail]', frame).hidden = false;
    $('[data-end]', frame).hidden = true;
    lights();
  }
  function retry() {
    var t = want != null ? want : vid.currentTime || 0;
    $('[data-fail]', frame).hidden = true;
    show('cover');
    // (what has come of it already is kept)
    if (vid.error || vid.readyState < 1) { begun = false; vid.load(); }
    go(t || null);
  }

  /* ---------------------------------------------------------- the lights */
  function lights() {
    var down = !!frame && step === 'time' && !stage.hidden && !vid.paused && !vid.ended && inView && frame.getAttribute('data-state') === 'playing';
    html.classList.toggle('film-dim', down);
    picky();
  }
  /* "Pick a time" at a phone's foot: not on arrival (the calendar's heading
     stands on the first screen); it comes when that heading is out of view
     or while the film plays, and goes when the calendar is in view: with the
     lights up as soon as the calendar's card comes in, so it never lies on
     it; in the dark, where the card is not seen, once a part of it is in. */
  function picky() {
    if (!pick) return;
    var h = doc.querySelector('[data-time-h]'), r = h && h.getBoundingClientRect();
    var out = !!r && (r.bottom > innerHeight - 4 || r.bottom < 0);
    var low = innerHeight - (html.classList.contains('film-dim') ? 96 : 0);
    calSeen = [].some.call(doc.querySelectorAll('[data-cal],[data-cal-fail]'), function (x) {
      var c = !x.hidden && x.getBoundingClientRect();
      return c && c.height > 0 && c.top < low && c.bottom > 0;
    });
    var on = step === 'time' && !stage.hidden && !calSeen && (frame.getAttribute('data-state') === 'playing' || out);
    pick.classList.toggle('on', on);
    pick.setAttribute('aria-hidden', String(!on));
    pick.tabIndex = on ? 0 : -1;
  }

  /* --------------------------------------------------------- the stage
     Drawn in the stage's own pixels from the player's box: the film's slab
     (its ground white with the film's grid, its edge the three coats: the
     ocean top coat, the amber primer, the concrete) with its front corner
     low under the parts (its edges clear of their words), melting into the
     light behind and fading out before "Pick a time."; the film's drawn
     company at either side, where the room is. Iso at 30 degrees, as the
     film. */
  var K = Math.tan(Math.PI / 6);
  function svg(tag, attrs) { var e = doc.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function drawWorld() {
    world = el('div', 'film-world', { 'aria-hidden': 'true' });
    slab = svg('svg', { class: 'film-slab', focusable: 'false' });
    world.appendChild(slab);
    // the two groups of the film's company (tools/film-assets.mjs): at
    // their own width in the art, 1005 by 1333 and 1114 by 540
    // (their pictures are asked for only where the screen has the room:
    // at once on a wide screen, else when first shown; never on a phone)
    pieces = [
      { k: 'left', w: 1005, h: 1333, e: el('div', 'film-art film-art-l'), art: pic('company-left', [300, 560], '300px', '') },
      { k: 'right', w: 1114, h: 540, e: el('div', 'film-art film-art-r'), art: pic('company-right', [330, 620], '330px', '') }
    ];
    pieces.forEach(function (p) { p.e.hidden = true; world.appendChild(p.e); if (innerWidth >= 1100) draw(p); });
    stage.insertBefore(world, stage.firstChild);
  }
  function draw(p) { if (!p.e.firstChild) p.e.innerHTML = p.art; }
  var lastW = 0, lastH = 0;
  function layout() {
    // (while the player takes a sideways phone's whole screen, the stage
    // under it waits as it stood)
    if (!world || stage.hidden || big) return;
    // the player's box, read from its holder (the player itself is scaled
    // while the lights are down)
    var S = stage.getBoundingClientRect(), B = box.getBoundingClientRect();
    if (!S.width || !B.width) return;
    var W = S.width, H = S.height;
    var x0 = B.left - S.left, y0 = B.top - S.top, P = B.width, Hp = P * 9 / 16, Hf = frame.offsetHeight || Hp;
    // (the screen's width, as the style sheet reads it, scroll bar and all)
    var phone = innerWidth < 768;
    // the player steps forward while the lights are down: on a phone to the
    // screen's full width, on a laptop about 3 percent
    frame.style.setProperty('--grow', phone ? (W / P).toFixed(4) : '1.03');
    // "Pick a time." about 120 px under the parts' words on a laptop (48 on
    // a phone, where its top stands on the first screen)
    var ol = stage.querySelector('.film-parts'), ob = ol ? ol.getBoundingClientRect().bottom - S.top : y0 + Hf;
    var hh = doc.querySelector('[data-time-h]'), ht = hh ? hh.getBoundingClientRect().top - S.top : H;
    var pad = parseFloat(getComputedStyle(stage).paddingBottom) || 0;
    var under = Math.round(Math.max(16, pad + (phone ? 48 : 120) - (ht - ob)));
    if (Math.abs(under - pad) > 1) { stage.style.setProperty('--film-under', under + 'px'); H += under - pad; }
    // the light at the calendar comes in under the stage's foot
    stage.parentNode.style.setProperty('--floor-top', Math.round(stage.offsetTop + H - (phone ? 80 : 150)) + 'px');
    // the slab: its front corner under the player's middle, low enough that
    // its two edges pass outside the row of parts (out of the screen on a
    // phone, where the row runs to its edges), so no line crosses a word
    var cx = x0 + P / 2, hw = phone ? W / 2 + 12 : P / 2 + 30;
    var fy = Math.max(y0 + Hf + 60, ob + hw * K + (phone ? 4 : 8));
    var T = Math.max(14, Math.min(56, P * 0.042));
    var far = Math.max(W, 1600) * 1.4;
    var g = Math.max(36, P * 0.092);
    slab.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    slab.setAttribute('width', W); slab.setAttribute('height', H);
    var Lx = cx - far, Ly = fy - far * K, Rx = cx + far, Ry = fy - far * K;
    var top = svg('g', { mask: 'url(#film-fade)' });
    slab.innerHTML = '';
    var defs = svg('defs', {});
    // the slab melts into the light above the player's lower third
    defs.innerHTML = '<linearGradient id="film-fade-g" gradientUnits="userSpaceOnUse" x1="0" y1="' + (y0 + Hp * (phone ? 0.2 : 0.12)) + '" x2="0" y2="' + (y0 + Hp * (phone ? 0.75 : 0.62)) + '"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>' +
      '<radialGradient id="film-side-g" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + fy + '" r="' + Math.max(W * 0.62, P * 0.95) + '"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<mask id="film-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="url(#film-fade-g)"/></mask>' +
      '<mask id="film-side" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="url(#film-side-g)"/></mask>' +
      // under the parts the slab fades out, its corner never seen, before
      // "Pick a time."
      '<linearGradient id="film-foot-g" gradientUnits="userSpaceOnUse" x1="0" y1="' + (ob - (phone ? 16 : 6)) + '" x2="0" y2="' + Math.max(ob + 20, H - 8) + '"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="film-foot" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><rect width="' + W + '" height="' + H + '" fill="url(#film-foot-g)"/></mask>';
    slab.appendChild(defs);
    var foot = svg('g', { mask: 'url(#film-foot)' });
    var all = svg('g', { mask: 'url(#film-side)' });
    foot.appendChild(all);
    // its edge: the three coats under the two front edges
    var bands = [[0, 0.13, '#9ACADA', '#76AFC3'], [0.13, 0.2, '#E7D6A9', '#D2C18F'], [0.2, 1, '#E3E4E1', '#CDCFCD']];
    bands.forEach(function (b) {
      var a = T * b[0], z = T * b[1];
      all.appendChild(svg('polygon', { points: [Lx, Ly + a, cx, fy + a, cx, fy + z, Lx, Ly + z].join(' '), fill: b[2] }));
      all.appendChild(svg('polygon', { points: [cx, fy + a, Rx, Ry + a, Rx, Ry + z, cx, fy + z].join(' '), fill: b[3] }));
    });
    all.appendChild(svg('line', { x1: cx, y1: fy, x2: cx, y2: fy + T, stroke: '#fff', 'stroke-opacity': '.5', 'stroke-width': 1 }));
    // its ground and the film's grid, melting above
    top.appendChild(svg('polygon', { points: [Lx, Ly, cx, fy, Rx, Ry, cx, fy - 2 * far * K].join(' '), fill: '#F9FAF7' }));
    var grid = '';
    for (var i = 1; i * g < far; i++) {
      // lines along each edge, every g along the other
      var dx = i * g * Math.cos(Math.PI / 6), dy = i * g * 0.5;
      grid += 'M' + (cx - dx) + ' ' + (fy - dy) + 'L' + (cx - dx + far * Math.cos(Math.PI / 6)) + ' ' + (fy - dy - far * 0.5);
      grid += 'M' + (cx + dx) + ' ' + (fy - dy) + 'L' + (cx + dx - far * Math.cos(Math.PI / 6)) + ' ' + (fy - dy - far * 0.5);
    }
    top.appendChild(svg('path', { d: grid, stroke: '#DCE3E6', 'stroke-width': 1, fill: 'none', 'vector-effect': 'non-scaling-stroke' }));
    // the top coat's gloss along the front edges
    top.appendChild(svg('polyline', { points: [Lx, Ly, cx, fy, Rx, Ry].join(' '), stroke: '#fff', 'stroke-width': 1.5, fill: 'none' }));
    all.appendChild(top);
    // the player's own shadow on the slab
    var sh = svg('ellipse', { cx: cx, cy: y0 + Hf + 6, rx: P * 0.5, ry: Math.max(10, P * 0.03), fill: '#163445', 'fill-opacity': phone ? '.10' : '.13', filter: 'url(#film-blur)' });
    defs.innerHTML += '<filter id="film-blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="' + Math.max(6, P * 0.014) + '"/></filter>';
    all.appendChild(sh);
    slab.appendChild(foot);

    // the company: each group beside the player, part of it behind, its
    // foot on the slab and its top under the player's top; left out where
    // the screen has not the room (never cut by the screen's edge)
    var lroom = x0, rroom = W - x0 - P;
    // the words beside the player (a short laptop screen): no room at its left
    var hd = stage.querySelector('.film-h').getBoundingClientRect();
    if (hd.right - S.left < x0 + 4) lroom = 0;
    // one scale for the whole company (the art's pixels to the screen's),
    // from the player's size and the room at its sides
    var sc = Math.min(0.27, P * 0.00024, (rroom - 14) / (1114 * 0.78), lroom ? (lroom - 14) / (1005 * 0.7) : 1);
    pieces.forEach(function (p) {
      var L = p.k === 'left', tuck = L ? 0.3 : 0.22;
      var w = p.w * sc, h = p.h * sc, ok = !phone && sc >= 0.15 && w * (1 - tuck) <= (L ? lroom : rroom) - 14;
      var left = L ? x0 - w * (1 - tuck) : x0 + P - w * tuck;
      var ex = L ? left + w * 0.04 : left + w * 0.96;
      var edge = fy - Math.abs(ex - cx) * K;
      var base = Math.min(y0 + Hp * (L ? 0.82 : 0.86), edge - 16);
      if (base - h < y0 + Hp * 0.05) ok = false;
      p.e.hidden = !ok;
      if (!ok) return;
      draw(p);
      p.e.style.cssText = 'left:' + left.toFixed(1) + 'px;top:' + (base - h).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px';
    });
    picky();
  }

  /* The arrival, once a time the step opens: the light, the slab rising
     into place, then the company, under 1.2 s, on the site's one curve.
     The player is there from the first frame. */
  function arrive() {
    if (reduce || !world) return;
    var o = { easing: EASE, fill: 'both' };
    var go = function (e, kf, dur, delay) { if (e && !e.hidden) e.animate(kf, Object.assign({ duration: dur, delay: delay }, o)).finished.then(function (a) { a.cancel(); }, function () {}); };
    go(slab, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 900, 0);
    pieces.forEach(function (p, i) { go(p.e, [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], 800, 200 + i * 90); });
    go(stage.querySelector('.film-parts'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 700, 300);
  }

  /* ------------------------------------------------------------- start */
  function watch() {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { es.forEach(function (e) { inView = e.intersectionRatio >= 0.5; }); lights(); }, { threshold: [0, 0.5, 1] }).observe(frame);
    var cal = new IntersectionObserver(function () { picky(); });
    [].forEach.call(doc.querySelectorAll('[data-cal],[data-cal-fail]'), function (x) { cal.observe(x); });
    addEventListener('scroll', picky, { passive: true });
  }
  var opened = false;
  function stepTo(s) {
    var was = step;
    step = s;
    if (s !== 'time' && frame && !vid.paused) vid.pause();
    if (s === 'time' && was !== 'time') opened = false;
    if (s === 'time' && !stage.hidden) {
      // the film's head, so the press starts it: Safari only (see the top)
      if (!pressed && !saver && safari) vid.preload = 'metadata';
      // laid out at once, so nothing under the stage moves after the first frame
      layout();
      requestAnimationFrame(function () { layout(); if (!opened) { opened = true; arrive(); } });
    }
    lights();
  }

  function init() {
    try {
      player();
    } catch (err) {
      // anything of ours fails: the browser's own controls, so the film plays
      vid.controls = true;
      if (V.poster) vid.poster = V.poster;
      if (window.console) console.error(err);
      return;
    }
    try {
      drawWorld();
      // the dark stands beside the film, in the page's main part: whatever
      // layers the page makes of that part, the film stays above it (16 Dec
      // 2026: it lay under it)
      dark = el('div', 'film-dark', { 'aria-hidden': 'true' });
      (stage.closest('main') || doc.body).appendChild(dark);
      pick = el('button', 'film-pick', { type: 'button', 'data-skip': '', 'aria-hidden': 'true', tabindex: '-1' }, '<span>Pick a time</span>' + icon('down'));
      addEventListener('resize', picky);
      doc.body.appendChild(pick);
      watch();
      if ('ResizeObserver' in window) new ResizeObserver(function () { var r = stage.getBoundingClientRect(); if (Math.abs(r.width - lastW) > 0.5 || Math.abs(r.height - lastH) > 0.5) { lastW = r.width; lastH = r.height; layout(); } }).observe(stage);
      addEventListener('resize', layout);
      if (step === 'time') stepTo('time');
      // the server's first ask for a new file takes it seconds: made now
      else if (window.fetch && !saver) fetch($('source', vid).src, { headers: { Range: 'bytes=0-1' } }).catch(function () {});
    } catch (err) { if (window.console) console.error(err); }
  }
  window.MassettoFilm = { step: stepTo, layout: function () { layout(); } };
  init();
})();
