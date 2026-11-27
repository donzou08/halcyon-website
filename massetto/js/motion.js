/* Massetto by Halcyon: the page's motion, row 1 (nav, first screen,
 * questions, coats).
 *
 * Loaded in <head> without defer. Its first lines only mark <html> (.js arms
 * the first screen's hidden first frame, .reduce marks reduced motion or Less
 * motion). The work waits for DOMContentLoaded, by which time the deferred
 * GSAP core, SplitText and CustomEase have run; the first screen starts, and
 * the scripts for the rest of the page are fetched after it (row 8, init()
 * below). If they have not run, or anything throws, .settled releases every
 * word and picture; a 3 s failsafe does the same.
 *
 * One curve for every arrival and glide: 0.16, 1, 0.3, 1 ("house"). The two
 * physical exceptions are the coats' bounce (CustomBounce) and the mark's
 * fall (mark.js).
 *
 * Query parameters, for checking frames and for choosing the headline:
 *   ?h=a|b|c   pin one headline, no turning (a by default)
 *   ?t=ms      hold the first screen at ms from its start: the entrance
 *              (settled at 1,600 ms), then the turning headline after it
 *   ?ht=ms     the entrance settled; hold the turning at ms into its round
 *              (a 0 to 4,500, a to b 4,500 to 5,400, b to 6,500 ... see
 *              ROUND below)
 *   ?mt=ms     hold the Made for line at ms into its rise (650 ms)
 *   ?qt=ms     play the questions at once and hold them at ms
 *   ?ct=ms     play the coats at once and hold them at ms
 *   ?ex=0..1   hold the coats' explode at that progress (coats settled)
 *   ?dt=ms     hold every card of the day at ms into its arrival
 *   ?kt=ms     hold the kilo at ms into its entry (settled by 1,800 ms)
 *   ?rt=ms     hold the cards of data, setup, plans and questions at ms
 *              into their rise (settled by 980 ms)
 *   ?zt=ms     hold the close's line and actions at ms into their rise
 *              (settled by 1,700 ms); the mark's float and clap are held
 *              with MassettoMark.floatSeek(ms) and MassettoMark.seek(ms)
 * With ?t or ?ht, Massetto.seek(ms) moves the same hold, for frame-by-frame
 * clips (ms as ?t).
 *
 * Row 5b adds, outside the sections: the phone's bottom bar (bar()) and the
 * footer's Less motion switch (lessSwitch()). Both run with or without
 * GSAP and under reduced motion. The switch keeps its setting in
 * localStorage under massetto.motion ('off' for Less motion, 'on' for
 * motion), read above at load by every motion on the page and by mark.js.
 */
(function () {
  'use strict';
  var html = document.documentElement;
  var params = new URLSearchParams(window.location.search);
  var stored = null;
  try { stored = window.localStorage.getItem('massetto.motion'); } catch (e) { /* private mode */ }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || stored === 'off';
  html.classList.add('js');
  if (reduce) html.classList.add('reduce');
  // mark.js reads this switch as well.
  if (stored === 'off') html.setAttribute('data-motion', 'off');

  function num(k) { var v = params.get(k); return v === null || v === '' || isNaN(+v) ? null : +v; }
  var hold = { t: num('t'), ht: num('ht'), qt: num('qt'), ct: num('ct'), ex: num('ex'), dt: num('dt'), kt: num('kt') };
  var held = hold.t !== null || hold.ht !== null;
  // any frame held, the first screen's or a section's
  var holding = ['mt', 'qt', 'ct', 'ex', 'dt', 'kt', 'rt', 'zt'].some(function (k) { return num(k) !== null; });

  /* The three headlines, ruled 19 Nov: built only for industrial flooring.
     Each is the words before the blue "industrial flooring", a full stop
     after it (c only) and the words after it. (a) is in the page itself;
     b and c are drawn from these as the headline takes turns. */
  var HEADLINES = {
    a: { pre: 'Built only for', dot: '', suf: 'contractors.' },
    b: { pre: 'The one app built for', dot: '', suf: 'companies.' },
    c: { pre: 'Built for', dot: '.', suf: 'Not for builders.' }
  };
  var pin = (params.get('h') || '').toLowerCase();
  if (!HEADLINES[pin]) pin = '';

  window.Massetto = {
    /* Run by the inline script right after the h1, before it is painted:
       adds b and c as drawn text (aria-hidden, the words only in a data
       attribute), so the heading's name and the page's text stay (a). */
    headline: function (h1) {
      if (!h1) return;
      var pre = h1.querySelector('.hl-pre .hl-mask');
      var suf = h1.querySelector('.hl-suf .hl-mask');
      var key = h1.querySelector('.hl-key-in');
      if (!pre || !suf || !key) return;
      var dot = document.createElement('span');
      dot.className = 'hl-dot hl-mask';
      dot.setAttribute('aria-hidden', 'true');
      key.appendChild(dot);
      ['b', 'c'].forEach(function (k) {
        var w = HEADLINES[k];
        [[pre, w.pre], [suf, w.suf], [dot, w.dot]].forEach(function (p) {
          if (!p[1]) return;
          var s = document.createElement('span');
          s.className = 'hl-w hl-alt';
          s.setAttribute('data-k', k);
          s.setAttribute('data-text', p[1]);
          s.setAttribute('aria-hidden', 'true');
          p[0].appendChild(s);
        });
      });
      if (pin) h1.setAttribute('data-show', pin);
    }
  };

  function settle() { html.classList.add('settled'); }
  var failsafe = window.setTimeout(settle, 3000);

  /* Row 8a: from this first line (a page opened on an anchor, reloaded or
     come Back scrolls early), how far down the foot of the screen has
     reached and the last scroll's time and speed. Only a piece never on the
     screen is hidden to arrive (fresh()); a scroll is never stopped: what
     must be measured again waits for rest (still()). */
  var reach = 0, lastScroll = -1e9, looking = false, moving = false;
  // speed: px a ms; ahead: room left at rest when armed mid-scroll
  var lastY = 0, speed = 0, ahead = 0;
  var ends = 'onscrollend' in window;
  function look() {
    looking = false;
    reach = Math.max(reach, window.scrollY + window.innerHeight);
  }
  window.addEventListener('scroll', function () {
    var t = window.performance.now(), y = window.scrollY;
    speed = t - lastScroll < 100 && t > lastScroll ? (y - lastY) / (t - lastScroll) : 0;
    lastScroll = t; lastY = y;
    moving = true;
    if (!looking) { looking = true; window.requestAnimationFrame(look); }
  }, { passive: true });
  if (ends) window.addEventListener('scrollend', function () { moving = false; look(); }, { passive: true });
  // a scroll in the last 200 ms, or one the browser has not said has ended
  // (up to 1.5 s: its own restoring of the place may never say)
  function scrolling() {
    var quiet = window.performance.now() - lastScroll;
    return quiet < 200 || (ends && moving && quiet < 1500);
  }
  function still(fn) {
    var y = window.scrollY;
    (function check() {
      window.setTimeout(function () {
        if (!scrolling() && window.scrollY === y) fn();
        else { y = window.scrollY; check(); }
      }, 120);
    })();
  }

  document.addEventListener('DOMContentLoaded', function () {
    try { init(); } catch (err) { settle(); if (window.console) console.error(err); }
  });

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Row 8: the order of the work. The head loads only what the first
     screen's entrance needs (GSAP core, SplitText, CustomEase), so a phone
     sees the Map sooner. The entrance starts first; then the small controls
     run, and the scripts for the rest of the page are fetched: ScrollTrigger
     and CustomBounce for the sections below (armed later: sections()),
     mark.js for the two marks, and Lenis on a laptop with a fine pointer
     only (a phone never fetches it). Under reduced motion and Less motion
     only mark.js is fetched, as nothing else runs there. */
  // Row 19: from the root with the folder in front, as every file of the site
  var MARK_JS = '/massetto/assets/shared/mark.js';
  var LATER = ['/massetto/vendor/ScrollTrigger.min.js', '/massetto/vendor/CustomBounce.min.js'];
  var LENIS_JS = '/massetto/vendor/lenis.min.js';

  // Fetched side by side, run in this order; done() once all have run (or
  // failed: each section then plays as it does without its plugin).
  function fetchScripts(srcs, done) {
    var left = srcs.length;
    srcs.forEach(function (src) {
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = s.onerror = function () { if (--left === 0 && done) done(); };
      document.head.appendChild(s);
    });
  }

  function controls() {
    roll();
    hairline();
    lessSwitch();
    bar();
  }

  // Run once ScrollTrigger and CustomBounce are here (see rest()); before
  // that, queued.
  var libsIn = false, onLibs = [];

  // Row 8a: a piece wholly below the screen and below the farthest it has
  // reached; any other stays at rest and never plays (all play when held)
  function fresh(el) {
    if (!el) return false;
    if (holding) return true;
    var r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    return r.top >= window.innerHeight + ahead && r.top + window.scrollY >= reach + ahead;
  }
  function fresher(els) { return els.filter(fresh); }
  // the section's own trigger while all of it is fresh and its line not
  // passed; else its highest fresh piece, so nothing plays below the screen
  function cue(own, all, due, line) {
    var el = typeof own === 'string' ? $(own) : own;
    if (el && due.length === all.length && el.getBoundingClientRect().top > window.innerHeight * line) return own;
    return due.slice().sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; })[0];
  }
  // starts the timeline with its first fresh piece
  function tighten(tl) {
    var kids = tl.getChildren(false, true, true), first = Infinity;
    kids.forEach(function (k) { first = Math.min(first, k.startTime()); });
    if (kids.length && first > 0 && first !== Infinity) tl.shiftChildren(-first, true);
    return tl;
  }
  // set by init(): arms the sections once the first screen has settled
  var onSettled = null;
  function withLibs(fn) { if (libsIn) fn(); else onLibs.push(fn); }

  function init() {
    menu();

    var laptop = window.matchMedia('(min-width: 1024px)').matches;
    var fine = window.matchMedia('(pointer: fine)').matches;
    var flat = window.matchMedia('(max-width: 767px)').matches;

    if (typeof window.gsap === 'undefined') { controls(); fetchScripts([MARK_JS]); settle(); return; }
    var gsap = window.gsap;
    var plugins = ['SplitText', 'CustomEase']
      .map(function (n) { return window[n]; }).filter(Boolean);
    gsap.registerPlugin.apply(gsap, plugins);
    var HOUSE = 'expo.out';
    if (window.CustomEase) { window.CustomEase.create('house', '0.16,1,0.3,1'); HOUSE = 'house'; }

    if (reduce) {
      // A 300 ms crossfade only; every final frame in place.
      gsap.from('.first-words, .first-stage', { opacity: 0, duration: 0.3, ease: 'power1.out', clearProps: 'opacity' });
      window.clearTimeout(failsafe); settle();
      controls();
      fetchScripts([MARK_JS]);
      return;
    }

    // The first screen starts when the fonts and the Map are ready, so
    // nothing is set down blank, or after 1.5 s at the latest. The rest of
    // the page's work follows it, in the next task.
    var waits = [document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()];
    var shot = $('.window-shot');
    if (shot && shot.decode) waits.push(shot.decode().catch(function () {}));
    var started = false;
    function go() {
      if (started) return;
      started = true;
      first(gsap, HOUSE, flat);
      window.setTimeout(rest, 0);
    }
    if (held) go(); else { Promise.all(waits).then(go); window.setTimeout(go, 1500); }

    function rest() {
      controls();
      fetchScripts([MARK_JS]);
      // Lenis on a fine pointer at 1024 px and wider; never on phones. Left
      // off under automation so the frame checks scroll natively.
      var smooth = laptop && fine && !navigator.webdriver;
      fetchScripts(smooth ? LATER.concat(LENIS_JS) : LATER, function () {
        var later = ['ScrollTrigger', 'CustomBounce']
          .map(function (n) { return window[n]; }).filter(Boolean);
        if (later.length) gsap.registerPlugin.apply(gsap, later);
        // Row 8a: its own refresh at load sets the page to the top and back,
        // stopping a scroll; ours waits for rest (sections())
        if (window.ScrollTrigger) window.ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize' });

        if (smooth && window.Lenis && window.ScrollTrigger && !reduce) {
          var lenis = new window.Lenis({
            duration: 1.2,
            easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
            anchors: { offset: -parseFloat(getComputedStyle(html).getPropertyValue('--nav-h') || 68) }
          });
          lenis.on('scroll', window.ScrollTrigger.update);
          gsap.ticker.add(function (t) { if (window.Massetto.lenis) lenis.raf(t * 1000); });
          gsap.ticker.lagSmoothing(0);
          // for the Less motion switch, which ends it
          window.Massetto.lenis = lenis;
        }
        libsIn = true;
        onLibs.splice(0).forEach(function (fn) { fn(); });
        sections();
      });
    }

    /* The sections below the first screen are armed once their plugins are
       here and either the first screen has settled or the reader has first
       scrolled, whichever comes first; at once when a frame is held. So
       their setting up never takes the main thread while the first screen
       enters. Until then they sit at rest. Row 8a: only pieces never on the
       screen are then hidden (fresh()); without ScrollTrigger, none. */
    var due = held || holding, armed = false, waiting = false;
    function sections() {
      if (armed || waiting || !due || !libsIn) return;
      // During a scroll the browser draws on while the page is busy, so the
      // page's reading of the place may lag the reader's: armed now only if
      // heard from in the last 100 ms, leaving at rest what the scroll may
      // reach meanwhile and 250 ms more; else once it is at rest.
      ahead = 0;
      if (!holding && !held && scrolling()) {
        var lag = window.performance.now() - lastScroll;
        if (lag > 100) { waiting = true; still(function () { waiting = false; sections(); }); return; }
        ahead = Math.max(0, speed) * (lag + 250);
      }
      armed = true;
      window.removeEventListener('scroll', soon);
      look();
      // Less motion pressed before this: the sections stay at rest.
      if (!reduce && window.ScrollTrigger) {
        madeFor(gsap, HOUSE);
        questions(gsap, HOUSE);
        coats(gsap, HOUSE);
        day(gsap, HOUSE, laptop);
        kilo(gsap, HOUSE);
        everything(gsap, HOUSE);
        records(gsap, HOUSE);
        close(gsap, HOUSE);
      }
      var refresh = function () { still(function () { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }); };
      if (document.readyState === 'complete') refresh(); else window.addEventListener('load', refresh);
    }
    function soon() { due = true; sections(); }
    window.addEventListener('scroll', soon, { passive: true });
    onSettled = soon;
  }

  /* ------------------------------------------------------- first screen
     0 ms     the headline's words rise 0.6 em out of a 12 px blur (700 ms,
              80 ms apart, from 200 ms); the key words turn ocean 400 ms
              after they land
     300 ms   the finish coat is laid, left to right (900 ms), one highlight
              band crosses it (1,200 ms), then still
     500 ms   the window rises 48 px and lands flat from 14 degrees (1,100 ms)
     700 ms   the sub-line and the buttons rise 14 px, 60 ms apart
     Settled by 1,600 ms; then the headline takes turns (turn() below). */
  function first(gsap, HOUSE, flat) {
    var h1 = $('.first h1');
    var ins = $$('.first [data-in]');
    var rise = $('.win-rise');
    var tilt = $('.win-tilt');
    var laid = $('.first-coat-laid');
    var band = $('.first-coat-band');

    // A pinned b or c has no words to split (they are drawn text): its
    // three rows rise instead, on the same numbers.
    var split = null;
    if (window.SplitText && (!pin || pin === 'a')) split = new window.SplitText(h1, { type: 'words', wordsClass: 'w' });
    var words = split ? split.words : $$('.hl-row', h1);
    var keys = $$('.first h1 .key');
    var lastLand = 0.2 + (words.length - 1) * 0.08 + 0.7;

    var finished = false, round = null;
    function finish(turnMs) {
      if (finished) return;
      finished = true;
      if (split) split.revert();
      gsap.set(h1, { clearProps: 'visibility' });
      window.clearTimeout(failsafe);
      settle();
      if (!flat) withLibs(function () { if (!reduce) scrub(gsap); });
      // Row 8a: Less motion pressed during the entrance: never turns
      if (!pin && !reduce) round = turn(gsap, HOUSE, turnMs);
      window.__turn = round;
      if (onSettled) window.setTimeout(onSettled, 0);
    }

    var tl = gsap.timeline({
      paused: held,
      onComplete: function () { finish(null); }
    });

    gsap.set(h1, { visibility: 'visible' });
    tl.fromTo(words, { y: '0.6em', opacity: 0, filter: 'blur(12px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.08, ease: HOUSE, clearProps: 'filter' }, 0.2);
    if (keys.length) tl.fromTo(keys, { color: '#17181A' }, { color: '#0C6E95', duration: 0.5, ease: 'power1.out' }, lastLand + 0.4 - 0.7);

    tl.set(laid, { opacity: 1 }, 0.3);
    tl.fromTo('.first-coat', { clipPath: 'inset(-10% 100% -40% 0%)' }, { clipPath: 'inset(-10% 0% -40% 0%)', duration: 0.9, ease: HOUSE }, 0.3);
    tl.set('.first-coat', { clearProps: 'clipPath' }, 1.2);
    tl.fromTo(band, { attr: { x: -420 } }, { attr: { x: 1900 }, duration: 1.2, ease: 'power2.inOut' }, 0.3);

    tl.fromTo(rise, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: HOUSE }, 0.5);
    // Arrives turned back 14 degrees and lands flat; the 3D transform is
    // cleared on landing so Chrome draws the Map from its sharp copy.
    if (!flat) {
      tl.fromTo(tilt, { rotationX: 14, scale: 0.94 }, { rotationX: 0, scale: 0.94, duration: 1.1, ease: HOUSE }, 0.5);
      tl.set(tilt, { clearProps: "transform" }, 1.6);
    }

    tl.fromTo(ins, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: HOUSE, clearProps: 'transform' }, 0.7);

    // The hold: ms from the start of the first screen, through the
    // entrance and on into the turning. Moves forward only.
    function seek(ms) {
      var end = tl.duration() * 1000;
      if (ms < end && !finished) { tl.pause(ms / 1000); return; }
      tl.pause(tl.duration());
      finish(Math.max(0, ms - end));
      if (round) round.totalTime(Math.max(0, ms - end) / 1000);
    }
    if (held) {
      window.clearTimeout(failsafe);
      seek(hold.ht !== null ? tl.duration() * 1000 + hold.ht : hold.t);
      window.Massetto.seek = seek;
    }
    window.Massetto.entrance = tl.duration() * 1000;
    window.__first = tl;
  }

  /* ------------------------------------------------- the turning headline
     One round: (a) holds 4.5 s after the entrance has settled, then turns
     to (b), which holds 3.8 s, then (c), 3.8 s, then back to (a), and round
     again. A change is 900 ms: the words before the blue line roll up out
     of their mask and the next roll in from below (800 ms, the house
     curve), the words after it follow 100 ms later; "industrial flooring"
     stays where it is. Like the nav's rolling letters, on a line.
     It rests on the wording that is showing while the pointer is over the
     headline, while focus is in the first screen's words, while the tab is
     hidden and while the headline is out of view; a change under way ends
     first. Never under reduced motion or Less motion (motion.js returns
     before the first screen there), never with ?h pinned. */
  var HOLD_A = 4.5, HOLD = 3.8, ROLL = 0.8, LAG = 0.1, CHANGE = ROLL + LAG;
  var ROUND = [['a', 'b'], ['b', 'c'], ['c', 'a']];
  function turn(gsap, HOUSE, heldMs) {
    var h1 = $('.first h1');
    var words = $('.first-words');
    if (!h1 || !$('.hl-alt', h1)) return null;
    function part(k, where) { return $('.hl-' + where + ' [data-k="' + k + '"]', h1); }
    function lead(k) { return [part(k, 'pre')]; }
    function tail(k) { return [part(k, 'suf'), part(k, 'dot')].filter(Boolean); }
    var all = $$('.hl-w', h1);

    var live = heldMs === null, starts = [];
    var tl = gsap.timeline({ paused: true, repeat: -1, onRepeat: function () { landed(); } });
    // Each round opens on (a) in place, the others below their masks.
    tl.set(all, { yPercent: 135 }, 0);
    tl.set(lead('a').concat(tail('a')), { yPercent: 0 }, 0);
    var at = HOLD_A;
    ROUND.forEach(function (pair, i) {
      var from = pair[0], to = pair[1];
      starts.push(at);
      tl.call(gate, null, at);
      tl.fromTo(lead(from), { yPercent: 0 }, { yPercent: -135, duration: ROLL, ease: HOUSE, immediateRender: false }, at);
      tl.fromTo(lead(to), { yPercent: 135 }, { yPercent: 0, duration: ROLL, ease: HOUSE, immediateRender: false }, at);
      tl.fromTo(tail(from), { yPercent: 0 }, { yPercent: -135, duration: ROLL, ease: HOUSE, immediateRender: false }, at + LAG);
      tl.fromTo(tail(to), { yPercent: 135 }, { yPercent: 0, duration: ROLL, ease: HOUSE, immediateRender: false }, at + LAG);
      tl.call(landed, null, at + CHANGE);
      at += CHANGE + (i < ROUND.length - 1 ? HOLD : 0);
    });

    gsap.set(all, { yPercent: 135 });
    gsap.set(lead('a').concat(tail('a')), { yPercent: 0 });
    h1.classList.add('is-turning');
    if (!live) { tl.totalTime(heldMs / 1000); return tl; }

    var over = false, focused = false, inView = true;
    function blocked() { return over || focused || inView === false || document.hidden; }
    function changing() {
      var t = tl.time();
      return starts.some(function (s) { return t > s && t < s + CHANGE; });
    }
    function gate() { if (blocked()) tl.pause(); }
    function landed() { if (blocked()) tl.pause(); }
    function check() {
      if (blocked()) { if (!changing()) tl.pause(); }
      else if (tl.paused()) tl.resume();
    }
    h1.addEventListener('pointerenter', function () { over = true; check(); });
    h1.addEventListener('pointerleave', function () { over = false; check(); });
    if (words) {
      words.addEventListener('focusin', function () { focused = true; check(); });
      words.addEventListener('focusout', function () {
        window.setTimeout(function () { focused = words.contains(document.activeElement); check(); }, 0);
      });
    }
    document.addEventListener('visibilitychange', check);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; check(); }).observe(h1);
    }
    tl.play();
    check();
    // For the Less motion switch (footer, a later row): back to (a), still.
    window.Massetto.stopTurning = function () {
      tl.kill();
      gsap.set(all, { clearProps: 'transform' });
      h1.classList.remove('is-turning');
    };
    return tl;
  }

  /* Over the first 60 percent of a screen height the window grows from 0.94
     to 1 and the coat sinks 12 px; the words never move. Scrubbed with 0.8 s
     of smoothing, no pin. 2D only (force3D off), so the Map stays sharp at
     every point of the scroll. */
  function scrub(gsap) {
    if (!window.ScrollTrigger) return;
    gsap.timeline({
      scrollTrigger: { trigger: ".first", start: "top top", end: function () { return "+=" + Math.round(window.innerHeight * 0.6); }, scrub: 0.8, invalidateOnRefresh: true }
    })
      .fromTo(".win-tilt", { scale: 0.94 }, { scale: 1, ease: "none", force3D: false, immediateRender: false }, 0)
      .fromTo(".first-coat", { y: 0 }, { y: 12, ease: "none", force3D: false, immediateRender: false }, 0);
  }

  /* ---------------------------------------------------------- questions
     At 75 percent of the screen, once: the three bubbles rise 24 px out of
     an 8 px blur (600 ms, 180 ms apart); the typing dots pulse three times
     (1.2 s each) and stop; "Stop asking." lands from scale 1.12 and a 10 px
     blur (500 ms), 300 ms after the last bubble. */
  function questions(gsap, HOUSE) {
    var bubbles = $$('.bubble-row');
    var dots = $$('.typing i');
    var stop = $('.stop');
    if (!bubbles.length) return;
    // row 8a: fresh pieces only (also in the sections below)
    var rows = fresher(bubbles);
    var stopDue = fresh(stop) ? stop : null;
    var typing = dots.length && rows.indexOf(dots[0].closest('.bubble-row')) >= 0;
    var due = rows.concat(stopDue ? [stopDue] : []);
    if (!due.length) return;
    var tl = gsap.timeline({ paused: true });
    if (rows.length) tl.fromTo(rows, { y: 24, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, stagger: 0.18, ease: HOUSE, clearProps: 'filter' }, bubbles.indexOf(rows[0]) * 0.18);
    var lastBubble = (bubbles.length - 1) * 0.18 + 0.6;
    if (typing) dots.forEach(function (d, i) {
      tl.fromTo(d, { opacity: 0.25 }, { opacity: 1, duration: 0.4, ease: 'sine.inOut', repeat: 5, yoyo: true, repeatDelay: 0.2 }, (bubbles.length - 1) * 0.18 + 0.3 + i * 0.15);
    });
    if (stopDue) tl.fromTo(stop, { scale: 1.12, opacity: 0, filter: 'blur(10px)', transformOrigin: '0% 60%' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: HOUSE, clearProps: 'filter' }, lastBubble + 0.3);
    if (hold.qt !== null) { tl.pause(hold.qt / 1000); return; }
    tighten(tl).progress(0).pause();
    window.ScrollTrigger.create({ trigger: cue('.ask-panel', bubbles.concat(stop ? [stop] : []), due, 0.75), start: 'top 75%', once: true, onEnter: function () { tl.play(0); } });
  }

  /* -------------------------------------------------------------- coats
     Coats' playHero() numbers: the coats fall from 140 px above, 160 ms
     apart, 900 ms CustomBounce with their squash about their own underside;
     each leader drawn (500 ms) and its label sliding 6 px (450 ms) as it
     settles; then the Layers card lands from 56 px above (800 ms, house).
     After that, Coats' explodeOnScroll(): the coats lift apart by 3, 10, 19
     and 30 percent of the stage's height, the card rises with the top coat,
     the slab sinks 3 percent. */
  function coats(gsap, HOUSE) {
    var stage = $('#stage');
    if (!stage) return;
    var coatEls = $$('.coat', stage);
    var card = $('.floor-card');
    var floor = $('.floor');
    var heading = $('.coats-h');
    var origins = ['43.42% 65.16%', '43.42% 62.90%', '43.42% 60.65%', '43.42% 58.39%'];
    var onFloor = window.matchMedia('(min-width: 900px)').matches;

    var bounce = HOUSE, squash = null;
    if (window.CustomBounce) {
      window.CustomBounce.create('coat', { strength: 0.5, squash: 2, squashID: 'coat-squash' });
      bounce = 'coat'; squash = 'coat-squash';
    }

    var items = $$('.trade-list li');
    var all = [heading].concat(items, coatEls, [card]).filter(Boolean);
    var headDue = fresh(heading), itemsDue = fresher(items), coatsDue = fresher(coatEls), cardDue = fresh(card);
    var due = all.filter(function (el) { return el === heading ? headDue : el === card ? cardDue : itemsDue.indexOf(el) >= 0 || coatsDue.indexOf(el) >= 0; });

    var split = headDue && window.SplitText ? new window.SplitText(heading, { type: 'words', wordsClass: 'w' }) : null;
    var tl = gsap.timeline({ paused: true, onComplete: function () { if (split) split.revert(); } });
    if (split) tl.fromTo(split.words, { y: '0.6em', opacity: 0, filter: 'blur(12px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.08, ease: HOUSE, clearProps: 'filter' }, 0);
    if (itemsDue.length) tl.fromTo(itemsDue, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: HOUSE, clearProps: 'transform' }, 0.3 + items.indexOf(itemsDue[0]) * 0.06);

    coatEls.forEach(function (coat, i) {
      if (coatsDue.indexOf(coat) < 0) return;
      var drop = $('.drop', coat);
      var plane = $('.plane', coat);
      var leader = $('.leader polyline', coat);
      var label = $('.label', coat);
      var t = 0.1 + i * 0.16;
      tl.fromTo(drop, { y: -140 }, { y: 0, duration: 0.9, ease: bounce }, t);
      tl.fromTo(drop, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }, t);
      if (squash) tl.fromTo(plane, { scaleX: 1, scaleY: 1 }, { scaleX: 1.02, scaleY: 0.7, duration: 0.9, ease: squash, transformOrigin: origins[i] }, t);
      tl.fromTo(leader, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: HOUSE }, t + 0.42);
      tl.fromTo(label, { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.45, ease: HOUSE }, t + 0.5);
    });
    var landAt = 0.1 + 3 * 0.16 + 0.9;
    if (cardDue) {
      tl.fromTo(card, { y: -56, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: HOUSE }, landAt);
      tl.set(card, { opacity: 1 }, landAt + 0.3);
    }

    function explode(trigger, start) {
      var lifts = [0.03, 0.10, 0.19, 0.30];
      var x = gsap.timeline({ paused: hold.ex !== null, scrollTrigger: hold.ex !== null || !window.ScrollTrigger ? null : { trigger: trigger, start: start, end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true } });
      coatEls.forEach(function (coat, i) { x.to(coat, { y: function () { return -lifts[i] * stage.offsetHeight; }, ease: 'none' }, 0); });
      if (onFloor) x.to(floor, { y: function () { return -(lifts[3] + 0.06) * stage.offsetHeight; }, ease: 'none' }, 0);
      x.to('.slab', { y: function () { return 0.03 * stage.offsetHeight; }, ease: 'none' }, 0);
      return x;
    }

    if (hold.ex !== null) { tl.progress(1); explode().progress(hold.ex); return; }
    if (hold.ct !== null) { tl.pause(hold.ct / 1000); return; }
    if (due.length) {
      tighten(tl).progress(0).pause();
      window.ScrollTrigger.create({ trigger: cue(stage, all, due, 0.7), start: 'top 70%', once: true, onEnter: function () { tl.play(0); } });
    }
    if (onFloor) explode('.coats', 'center 45%'); else explode(stage, 'top 30%');
  }

  /* ---------------------------------------------------------------- day
     The cards are CSS sticky, so phones and readers without script share
     the stack, and every rest state in 06-day.css is the final frame.
     Here, where motion is allowed: as the next card rises over a card, the
     covered one is scrubbed to 0.96 (laptops only; phones keep their size),
     dimmed and its long shadow taken away, with 0.8 s of smoothing. When a
     card's top reaches 70 percent of the screen, once: its phones turn from
     18 to 8 degrees (900 ms, 80 ms apart), its window rises 16 px (900 ms),
     the time and the line rise 14 px (650 ms, 60 ms apart), and card 7's
     Send button is set on the window's corner (600 ms, 450 ms in). */
  function day(gsap, HOUSE, laptop) {
    var cards = $$('.dc');
    if (!cards.length || !window.ScrollTrigger) return;

    cards.forEach(function (card) {
      if (!fresh(card)) return;
      var tl = gsap.timeline({ paused: true });
      var phones = $$('.kphone', card);
      var win = $('.dc-win', card);
      var callout = $('.dc-callout', card);
      tl.fromTo($$('.dc-when, .dc-line', card), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: HOUSE, clearProps: 'opacity,transform' }, 0);
      if (phones.length) tl.fromTo(phones, { '--turn': '18deg' }, { '--turn': '8deg', duration: 0.9, stagger: 0.08, ease: HOUSE }, 0);
      if (win) tl.fromTo(win, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: HOUSE, clearProps: 'opacity,transform' }, 0.05);
      if (callout) tl.fromTo(callout, { opacity: 0, y: -10, scale: 1.06 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: HOUSE, clearProps: 'opacity,transform' }, 0.45);
      if (hold.dt !== null) { tl.pause(Math.min(hold.dt / 1000, tl.duration())); return; }
      tl.progress(0).pause();
      window.ScrollTrigger.create({ trigger: card, start: 'top 70%', once: true, onEnter: function () { tl.play(0); } });
    });

    cards.forEach(function (card, i) {
      if (i === cards.length - 1) return;
      var next = cards[i + 1];
      var x = gsap.timeline({
        scrollTrigger: {
          trigger: next,
          start: 'top bottom',
          end: function () { return 'top ' + (parseFloat(getComputedStyle(next).top) || 0) + 'px'; },
          scrub: 0.8,
          invalidateOnRefresh: true
        }
      });
      if (laptop) x.to(card, { scale: 0.96, ease: 'none' }, 0);
      x.to($('.dc-dim', card), { opacity: 1, ease: 'none' }, 0)
        .to($('.dc-lift', card), { opacity: 0, ease: 'none' }, 0);
    });
  }

  /* --------------------------------------------------------------- kilo
     When the figures reach 70 percent of the screen, once: 171 and 190
     count up from 0 (1,200 ms, house curve); from 1,000 ms "+19 kg" lands
     from scale 1.15 out of an 8 px blur (600 ms); from 1,150 ms the app's
     row rises 14 px under it (650 ms). Settled by 1,800 ms. No camera move,
     no exit. The page holds the final figures, so with no script, under
     reduced motion and under Less motion (motion.js returns before this
     there) they are simply there. */
  function kilo(gsap, HOUSE) {
    var sec = $('.kilo');
    if (!sec) return;
    var pair = $('.kilo-pair', sec);
    var overP = $('.kilo-over', sec);
    var pairDue = fresh(pair), overDue = fresh(overP), rowDue = fresh($('.kilo-row', sec));
    var counts = pairDue ? $$('[data-count]', sec) : [];
    var big = overDue ? $('.kilo-big', sec) : null;
    var row = rowDue ? $('.kilo-row', sec) : null;
    var all = [pair, overP, $('.kilo-row', sec)].filter(Boolean);
    var due = all.filter(function (el) { return el === pair ? pairDue : el === overP ? overDue : rowDue; });
    if (!due.length && hold.kt === null) return;
    var tl = gsap.timeline({ paused: true });
    counts.forEach(function (el) {
      var end = +el.getAttribute('data-count');
      var o = { v: 0 };
      el.textContent = '0';
      tl.fromTo(o, { v: 0 }, {
        v: end, duration: 1.2, ease: HOUSE,
        onUpdate: function () { el.textContent = String(Math.round(o.v)); }
      }, 0);
    });
    if (big) tl.fromTo(big, { scale: 1.15, opacity: 0, filter: 'blur(8px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: HOUSE, clearProps: 'filter,transform' }, 1.0);
    var over = overDue ? $('.kilo-over .kilo-l', sec) : null;
    if (over) tl.fromTo(over, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power1.out', clearProps: 'opacity' }, 1.2);
    if (row) tl.fromTo(row, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: HOUSE, clearProps: 'transform,opacity' }, 1.15);
    // the hold seeks with callbacks on, so the count draws its figures
    if (hold.kt !== null) { tl.pause().totalTime(Math.min(hold.kt / 1000, tl.duration()), false); return; }
    tighten(tl).progress(0).pause();
    window.ScrollTrigger.create({ trigger: cue('.kilo-pair', all, due, 0.7), start: 'top 70%', once: true, onEnter: function () { tl.play(0); } });
  }

  /* --------------------------------------------------------- everything
     The cells rise and resolve in CSS (07-everything.css, view()). Where
     the browser has no view() timeline, the same frames are scrubbed here
     over the first 40 percent of each cell's entry. */
  function everything(gsap) {
    if (!window.ScrollTrigger) return;
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) return;
    fresher($$('.ev-card')).forEach(function (cell) {
      gsap.fromTo(cell, { opacity: 0, filter: 'blur(6px)', y: 16, scale: 0.96 }, {
        opacity: 1, filter: 'blur(0px)', y: 0, scale: 1, ease: 'none',
        scrollTrigger: {
          trigger: cell, scrub: true, invalidateOnRefresh: true,
          start: 'top bottom',
          end: function () { return 'top ' + (window.innerHeight - 0.4 * Math.min(cell.offsetHeight, window.innerHeight)) + 'px'; }
        }
      });
    });
  }

  /* ----------------------------------------------------------- made for
     Row 9: the one line under the first screen rises 14 px once as it
     comes into view, 650 ms on the house curve, then is still. Only if it
     was never seen at rest (fresh()). ?mt=ms holds it at ms. */
  function madeFor(gsap, HOUSE) {
    var line = $('.made-for-line');
    if (!fresh(line)) return;
    var tl = gsap.timeline({ paused: true });
    tl.fromTo(line, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, ease: HOUSE, clearProps: 'opacity,transform' });
    var mt = num('mt');
    if (mt !== null) { tl.totalTime(Math.min(mt / 1000, tl.duration()), false); return; }
    window.ScrollTrigger.create({ trigger: line, start: 'top 92%', once: true, onEnter: function () { tl.play(0); } });
  }

  /* ------------------------------------------- data, setup and plans
     Daylight's lit cards of 8a, 8b and 8c rise and resolve as the cells of
     section 7 do (from opacity 0, a 6 px blur, 16 px down and 0.96, to
     rest), but once: when a card's place reaches 75 percent of the screen,
     900 ms on the house curve. The plans' two cards arrive 80 ms apart, and
     the lines and the button under them rise 14 px (650 ms) after them.
     Then still: no figure counts, nothing loops; a price and a fact about
     data sit where they are. The trigger is always a box that never moves
     (the card's wrap, the plans' grid), so a link to #data or #plans lands
     where the card will rest. With no script, under reduced motion and
     under Less motion (motion.js returns before this) every card is simply
     there. ?rt=ms plays all three at once and holds them at ms. */
  function records(gsap, HOUSE) {
    var groups = [
      { at: '#data .wrap', cards: $$('#data .rec-rise'), foot: null },
      { at: '#setup .wrap', cards: $$('#setup .rec-rise'), foot: null },
      { at: '#plans .plans-cards', cards: $$('#plans .rec-rise'), foot: $('#plans .rec-foot') },
      // row 5b: where it stops and the questions, one card, the same rise
      { at: '#questions .wrap', cards: $$('#questions .rec-rise'), foot: null }
    ];
    var rt = num('rt');
    groups.forEach(function (g) {
      if (!g.cards.length) return;
      // row 8a: never hidden without ScrollTrigger to show it again
      if (rt === null && (!window.ScrollTrigger || !$(g.at))) return;
      var all = g.cards.concat(g.foot ? [g.foot] : []);
      var cards = fresher(g.cards), foot = fresh(g.foot) ? g.foot : null;
      var due = cards.concat(foot ? [foot] : []);
      if (!due.length) return;
      var tl = gsap.timeline({ paused: true });
      if (cards.length) tl.fromTo(cards, { opacity: 0, filter: 'blur(6px)', y: 16, scale: 0.96 },
        { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1, duration: 0.9, stagger: 0.08, ease: HOUSE, clearProps: 'opacity,filter,transform' }, g.cards.indexOf(cards[0]) * 0.08);
      if (foot) tl.fromTo(foot, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, ease: HOUSE, clearProps: 'opacity,transform' }, 0.3);
      // the hold seeks with callbacks on, so a settled hold clears its props
      if (rt !== null) { tl.pause().totalTime(Math.min(rt / 1000, tl.duration()), false); return; }
      tighten(tl).progress(0).pause();
      window.ScrollTrigger.create({ trigger: cue(g.at, all, due, 0.75), start: 'top 75%', once: true, onEnter: function () { tl.play(0); } });
    });
  }

  /* --------------------------------------------------------------- close
     When the line reaches 80 percent of the screen, once: its words rise
     0.6 em out of a 12 px blur (700 ms, 80 ms apart, the house curve), as
     the first screen's do; from 400 ms the two actions and their captions
     rise 14 px (650 ms, 60 ms apart). Settled by about 1,700 ms. The mark
     is mark.js's own: it claps once when it is half in view, then floats,
     then claps every 12 s in view. The lockup and the field never move.
     ?zt=ms holds the line and the actions at ms. */
  function close(gsap, HOUSE) {
    var line = $('#close-h');
    var acts = $$('#close .close-act');
    if (!line) return;
    var lineDue = fresh(line), actsDue = fresher(acts);
    var all = [line].concat(acts), due = (lineDue ? [line] : []).concat(actsDue);
    if (!due.length) return;
    var split = lineDue && window.SplitText ? new window.SplitText(line, { type: 'words', wordsClass: 'w' }) : null;
    var words = split ? split.words : [line];
    var tl = gsap.timeline({ paused: true, onComplete: function () { if (split) split.revert(); } });
    if (lineDue) tl.fromTo(words, { y: '0.6em', opacity: 0, filter: 'blur(12px)' },
      { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.08, ease: HOUSE, clearProps: 'filter' }, 0);
    if (actsDue.length) tl.fromTo(actsDue, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: HOUSE, clearProps: 'opacity,transform' }, 0.4 + acts.indexOf(actsDue[0]) * 0.06);
    var zt = num('zt');
    if (zt !== null) { tl.pause().totalTime(Math.min(zt / 1000, tl.duration()), false); return; }
    tighten(tl).progress(0).pause();
    window.ScrollTrigger.create({ trigger: cue(line, all, due, 0.8), start: 'top 80%', once: true, onEnter: function () { tl.play(0); } });
  }

  /* ------------------------------------------------- the phone's bottom bar
     Under 768 px, with script only: shown from the moment the first screen
     has left (its bottom above the nav's foot) to the moment the close
     arrives (its top above the screen's foot), so it is never on screen
     with the first screen's or the close's buttons. Hidden while a field
     has focus. The look and the 240 ms rise are 11-bar.css. The scroll
     positions where it comes and goes are measured by row 5b's proof.
     Row 5c: one "Book a demo" on a phone's screen at a time. Between the
     first screen and the close the bar also steps away (.is-away, the same
     240 ms) while any of the page's own "Book a demo" buttons (every
     data-demo link outside the nav, the bar and the footer: today the
     plans' one) is on screen. It stays .is-on meanwhile, so the nav's pill,
     which row D3 hides while #bar.is-on, does not come back: the page's
     button is then the only one. */
  function bar() {
    var el = document.getElementById('bar');
    var firstSec = $('.first');
    var closeSec = $('#close');
    if (!el || !firstSec || !closeSec) return;
    var phone = window.matchMedia('(max-width: 767px)');
    var on = false, away = false, field = false, ticking = false;
    var pageBtns = $$('a[data-demo]').filter(function (a) { return !a.closest('#nav, #bar, #foot'); });
    function navFoot() { var n = document.getElementById('nav'); return n ? n.getBoundingClientRect().bottom : 0; }
    function update() {
      ticking = false;
      if (!phone.matches) { set(false, false); return; }
      var top = navFoot(), h = window.innerHeight;
      var gone = firstSec.getBoundingClientRect().bottom <= top;
      var notYet = closeSec.getBoundingClientRect().top >= h;
      var seen = pageBtns.some(function (a) {
        var r = a.getBoundingClientRect();
        return r.height > 0 && r.bottom > top && r.top < h;
      });
      set(gone && notYet && !field, seen);
    }
    function set(v, a) {
      if (v === on && a === away) return;
      on = v; away = a;
      el.classList.toggle('is-on', on);
      el.classList.toggle('is-away', away);
      el.setAttribute('aria-hidden', String(!(on && !away)));
    }
    function soon() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    // row 17 (asked 27 Nov 2026): the plans' Monthly and Yearly radios open
    // no keyboard, so a tap on them keeps the bar and its one Book a demo
    function isField(t) { return t && t.matches && t.matches('input:not([type="radio"]), textarea, select, [contenteditable=""], [contenteditable="true"]'); }
    el.hidden = false;
    el.setAttribute('aria-hidden', 'true');
    html.classList.add('bar-armed');
    document.addEventListener('focusin', function (e) { field = isField(e.target); soon(); });
    document.addEventListener('focusout', function () { window.setTimeout(function () { field = isField(document.activeElement); soon(); }, 0); });
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    if (phone.addEventListener) phone.addEventListener('change', soon);
    update();
    // on(): the bar is on screen; zone(): between the first screen and the
    // close (the nav's pill hidden), whether or not it has stepped away
    window.Massetto.bar = { update: update, on: function () { return on && !away; }, zone: function () { return on; } };
  }

  /* ---------------------------------------------- the Less motion switch
     In the footer, shown by script only. Pressed, it keeps 'off' under
     massetto.motion and stops the page's motion at once: the headline
     stops turning on (a), the eased scroll ends, every scrubbed motion goes
     back to its rest, anything still to arrive arrives at once (GSAP's
     clock runs ten thousand times faster), the cells and the bar only fade
     (html.reduce) and the mark stands still at rest (html[data-motion]).
     Pressed again, it keeps 'on': the mark claps and floats again at once,
     and the rest of the motion returns on the next load. Under the
     system's reduced motion it shows pressed and cannot be turned off. */
  var osReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function lessSwitch() {
    var btn = $('[data-less]');
    if (!btn) return;
    var cell = btn.closest('[hidden]');
    if (cell) cell.hidden = false;
    function show() {
      var off = html.getAttribute('data-motion') === 'off' || osReduce.matches;
      btn.setAttribute('aria-pressed', String(off));
      btn.disabled = osReduce.matches;
    }
    btn.addEventListener('click', function () {
      setLess(html.getAttribute('data-motion') !== 'off');
      show();
    });
    if (osReduce.addEventListener) osReduce.addEventListener('change', show);
    show();
  }
  function setLess(less) {
    try { window.localStorage.setItem('massetto.motion', less ? 'off' : 'on'); } catch (e) { /* storage blocked: for this visit only */ }
    var gsap = window.gsap;
    if (less) {
      html.setAttribute('data-motion', 'off');
      html.classList.add('reduce');
      reduce = true;
      if (window.Massetto.stopTurning) window.Massetto.stopTurning();
      if (window.Massetto.lenis) { try { window.Massetto.lenis.destroy(); } catch (e) { /* gone */ } window.Massetto.lenis = null; }
      if (window.ScrollTrigger) {
        window.ScrollTrigger.getAll().forEach(function (st) { if (st.animation) st.kill(true); });
      }
      if (gsap) gsap.globalTimeline.timeScale(10000);
    } else {
      html.removeAttribute('data-motion');
      if (!osReduce.matches) { html.classList.remove('reduce'); reduce = false; }
      if (gsap) gsap.globalTimeline.timeScale(1);
    }
  }

  /* ------------------------------------------------------- small controls */
  function menu() {
    var btn = $('.menu-btn');
    var panel = document.getElementById('menu');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) { btn.setAttribute('aria-expanded', 'false'); panel.hidden = true; }
    });
  }

  // Coats' rolling letters, on a fine pointer only (the CSS gates the hover).
  function roll() {
    $$('.roll').forEach(function (a) {
      var word = a.textContent.trim();
      a.setAttribute('aria-label', word);
      a.textContent = '';
      word.split('').forEach(function (ch, i) {
        var box = document.createElement('span');
        box.className = 'rc';
        box.setAttribute('aria-hidden', 'true');
        box.innerHTML = '<span class="rc-in" style="--i:' + i + '"><span></span><span></span></span>';
        box.firstChild.children[0].textContent = ch;
        box.firstChild.children[1].textContent = ch;
        a.appendChild(box);
      });
    });
  }

  // The nav's ground and hairline once the page has moved 8 px.
  function hairline() {
    var nav = $('#nav');
    if (!nav) return;
    var on = false;
    function check() {
      var now = window.scrollY > 8;
      if (now !== on) { on = now; nav.classList.toggle('is-scrolled', on); }
    }
    window.addEventListener('scroll', check, { passive: true });
    check();
  }
})();
