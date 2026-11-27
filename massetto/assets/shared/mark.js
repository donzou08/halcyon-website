/*
 * The Massetto mark, animated: the top coat drops onto the slab and lifts
 * back ("the top claps the bottom and goes back").
 *
 * Include once, after GSAP core if the page uses it:
 *   <script src="/massetto/vendor/gsap.min.js"></script>
 *   <script src="/massetto/assets/shared/mark.js" defer></script>
 *
 * Markup, anywhere (the img is the no-JavaScript fallback; the span's size
 * comes from --mark, 28px by default):
 *   <a class="brand" href="#"><span data-mark style="--mark: 28px"><img
 *     src="/massetto/assets/brand/mark.svg" width="28" height="28" alt=""></span>Massetto by Halcyon</a>
 *
 * mark.js fetches mark.html beside it, gives every instance its own gradient
 * ids, and replaces the img with the inline SVG (same picture, so nothing
 * shifts). The sequence, 1,110 ms, GSAP core only (a CSS keyframe copy runs
 * when window.gsap is absent):
 *   fall   420 ms power2.in   the coat drops 55.74 units onto the slab
 *   press   90 ms power2.out  coat scaleY 0.96 about its base, slab scaleY
 *                             0.985 about its base, the coat following the
 *                             slab's top down 1.14 units so they stay touching
 *   lift   600 ms expo.out    the coat back to rest; the squash and the press
 *                             release over its first 240 ms
 * The drop, measured from the paths: the coat's top face is centred at y 82
 * (36.85 to 127.15) and the coat is 14.26 thick (its side runs to 141.41), so
 * its underside is centred at 96.26; the slab's top face is centred at 152.0
 * (102.49 to 201.51); 152.0 minus 96.26 is 55.74. The slab's base is 227.77;
 * pressing it by 0.985 lowers its top-face centre by (227.77 - 152) x 0.015.
 *
 * It plays 1,600 ms after the page's load event; on pointerenter and focus
 * of the nearest link or button around the mark (never while playing); and
 * once every 12 s while the tab is visible and the mark is on screen. Never
 * under prefers-reduced-motion: reduce, html[data-motion="off"] or html.less.
 *
 * The float (row 5b), opt-in by data-mark-float, used on the close's big
 * mark only: once the mark has clapped, while it is idle, at least half on
 * screen and the tab visible, the top coat floats up 2.5 units of the 256
 * viewBox and back on a 4,200 ms sine (2,100 ms each way). It hovers over
 * the slab, never lower than its rest. For each clap the coat comes back to
 * rest during the fall (420 ms, power2.in, so it lands exactly on the
 * slab), and the float starts again from rest when the clap has ended. A
 * float mark counts as on screen from half in view, so its first clap comes
 * when it has arrived. Never under reduced motion or Less motion: the coat
 * stands still at rest. The clap itself is untouched. The float moves a
 * group wrapped around the coat (.mark-float), so it never writes the
 * transform the clap writes.
 *
 *   MassettoMark.play([el])  play now (every mark, or the one in el)
 *   MassettoMark.stop()      stop, return to rest, end the automatic plays
 *   MassettoMark.start()     resume the automatic plays after stop()
 *   MassettoMark.mount()     wire up [data-mark] elements added later
 *   MassettoMark.seek(ms)    hold every mark at ms into the sequence (for
 *                         checking frames; play() or stop() releases it)
 *   MassettoMark.floatSeek(ms)  hold every floating mark at ms into its
 *                         float, the clap at rest (for checking frames;
 *                         play() or stop() releases it)
 */
(function () {
  'use strict';
  if (window.MassettoMark) return;

  var DROP = 55.74;
  var PRESS = (227.77 - 152) * 0.015; // 1.14
  var FALL = 0.42, SQUASH = 0.09, LIFT = 0.6, RELEASE = 0.24;
  var TOTAL = FALL + SQUASH + LIFT; // 1.11 s
  var LOAD_DELAY = 1600, EVERY = 12000;
  var FLOAT = 2.5, FLOAT_CYCLE = 4.2; // units of the 256 viewBox; seconds
  var SVGNS = 'http://www.w3.org/2000/svg';

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/[^/]*$/, '') : '/massetto/assets/shared/';
  var html = document.documentElement;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var instances = [];
  var svgSource = null;
  var counter = 0;
  var auto = true;
  var loadPlayed = false;

  function motionOff() {
    return (reduce && reduce.matches) || html.getAttribute('data-motion') === 'off' || html.classList.contains('less');
  }

  // Sizing for the span, and the keyframe copy used when GSAP is absent.
  // The transform-box rules apply only to the CSS copy: GSAP writes its own
  // origin into the transform attribute, and a CSS origin would double it.
  var css =
    '[data-mark]{display:inline-block;width:var(--mark,28px);height:var(--mark,28px);line-height:0;vertical-align:middle;flex:none}' +
    '[data-mark]>svg,[data-mark]>img{display:block;width:100%;height:100%}' +
    '[data-mark].tm-css .mark-coat,[data-mark].tm-css .mark-slab{transform-box:view-box}' +
    '[data-mark].tm-css .mark-coat{transform-origin:128px 141.41px}' +
    '[data-mark].tm-css .mark-slab{transform-origin:128px 227.77px}' +
    '[data-mark].tm-css.is-clapping .mark-coat{animation:tm-coat-y 1110ms linear both,tm-coat-s 1110ms linear both}' +
    '[data-mark].tm-css.is-clapping .mark-slab{animation:tm-slab-s 1110ms linear both}' +
    // 420/1110 = 37.84%, 510/1110 = 45.95%, 750/1110 = 67.57%
    '@keyframes tm-coat-y{0%{translate:0 0;animation-timing-function:cubic-bezier(.32,0,.67,0)}' +
      '37.84%{translate:0 ' + DROP + 'px;animation-timing-function:cubic-bezier(.33,1,.68,1)}' +
      '45.95%{translate:0 ' + (DROP + PRESS).toFixed(2) + 'px;animation-timing-function:cubic-bezier(.16,1,.3,1)}' +
      '100%{translate:0 0}}' +
    '@keyframes tm-coat-s{0%,37.84%{scale:1 1;animation-timing-function:cubic-bezier(.33,1,.68,1)}' +
      '45.95%{scale:1 .96;animation-timing-function:cubic-bezier(.33,1,.68,1)}67.57%,100%{scale:1 1}}' +
    '@keyframes tm-slab-s{0%,37.84%{scale:1 1;animation-timing-function:cubic-bezier(.33,1,.68,1)}' +
      '45.95%{scale:1 .985;animation-timing-function:cubic-bezier(.33,1,.68,1)}67.57%,100%{scale:1 1}}' +
    // the float's keyframe copy: up 2.5 units and back, 4,200 ms, a sine
    '[data-mark].tm-css.tm-floating .mark-float{animation:tm-float ' + (FLOAT_CYCLE * 1000) + 'ms cubic-bezier(.37,0,.63,1) infinite}' +
    '@keyframes tm-float{0%,100%{translate:0 0}50%{translate:0 -' + FLOAT + 'px}}';
  var style = document.createElement('style');
  style.setAttribute('data-massetto-mark', '');
  style.textContent = css;
  (document.head || html).appendChild(style);

  function build(host) {
    if (host.__massettoMark) return;
    var id = 'tm' + (++counter);
    host.innerHTML = svgSource.replace(/MKID/g, id);
    var svg = host.querySelector('svg');
    var inst = {
      host: host,
      coat: svg.querySelector('.mark-coat'),
      slab: svg.querySelector('.mark-slab'),
      trigger: host.closest('a, button') || host,
      inView: true,
      playing: false,
      last: 0,
      tl: null,
      held: false,
      // the float (data-mark-float only)
      fl: null,
      floatTw: null,
      floatHeld: false,
      clapped: false
    };
    host.__massettoMark = inst;
    if (host.hasAttribute('data-mark-float')) {
      inst.fl = document.createElementNS(SVGNS, 'g');
      inst.fl.setAttribute('class', 'mark-float');
      inst.coat.parentNode.insertBefore(inst.fl, inst.coat);
      inst.fl.appendChild(inst.coat);
    }
    if (window.gsap) {
      var g = window.gsap;
      g.set(inst.coat, { svgOrigin: '128 141.41', y: 0, scaleY: 1 });
      g.set(inst.slab, { svgOrigin: '128 227.77', scaleY: 1 });
      if (inst.fl) {
        g.set(inst.fl, { y: 0 });
        inst.floatTw = g.fromTo(inst.fl, { y: 0 }, { y: -FLOAT, duration: FLOAT_CYCLE / 2, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true });
      }
      inst.tl = g.timeline({ paused: true, onComplete: function () { inst.playing = false; inst.clapped = true; floatUpdate(inst); } })
        .to(inst.coat, { y: DROP, duration: FALL, ease: 'power2.in' }, 0)
        .to(inst.coat, { y: DROP + PRESS, scaleY: 0.96, duration: SQUASH, ease: 'power2.out' }, FALL)
        .to(inst.slab, { scaleY: 0.985, duration: SQUASH, ease: 'power2.out' }, FALL)
        .to(inst.coat, { y: 0, duration: LIFT, ease: 'expo.out' }, FALL + SQUASH)
        .to(inst.coat, { scaleY: 1, duration: RELEASE, ease: 'power2.out' }, FALL + SQUASH)
        .to(inst.slab, { scaleY: 1, duration: RELEASE, ease: 'power2.out' }, FALL + SQUASH);
    } else {
      host.classList.add('tm-css');
      host.addEventListener('animationend', function (e) {
        if (e.animationName === 'tm-coat-y') { host.classList.remove('is-clapping'); inst.playing = false; inst.clapped = true; floatUpdate(inst); }
      });
    }
    var onEnter = function () { playOne(inst); };
    inst.trigger.addEventListener('pointerenter', onEnter);
    inst.trigger.addEventListener('focus', onEnter);
    if ('IntersectionObserver' in window) {
      // a floating mark is on screen from half in view, so its first clap
      // comes when it has arrived, not at its first visible pixel
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { inst.inView = inst.fl ? en.intersectionRatio >= 0.5 : en.isIntersecting; });
        if (inst.fl) floatUpdate(inst);
      }, inst.fl ? { threshold: [0, 0.5] } : undefined).observe(host);
    }
    instances.push(inst);
  }

  // The float runs only while the mark is idle, has clapped once, is at
  // least half on screen, the tab is visible and motion is allowed;
  // otherwise it waits where it is (or, under reduced or Less motion, at
  // rest).
  function floatUpdate(inst) {
    if (!inst.fl || inst.floatHeld) return;
    if (motionOff()) { floatRest(inst); return; }
    var run = inst.clapped && !inst.playing && !inst.held && inst.inView && document.visibilityState === 'visible';
    if (inst.floatTw) { if (run) inst.floatTw.play(); else inst.floatTw.pause(); }
    else inst.host.classList.toggle('tm-floating', run);
  }
  function floatRest(inst) {
    if (!inst.fl) return;
    inst.floatHeld = false;
    if (inst.floatTw) {
      if (inst.floatBack) { inst.floatBack.kill(); inst.floatBack = null; }
      inst.floatTw.pause();
      inst.floatTw.totalTime(0); // the coat at rest, the next float from rest
    } else {
      inst.host.classList.remove('tm-floating');
      inst.fl.style.animationPlayState = inst.fl.style.animationDelay = '';
    }
  }
  // A clap starts: the float stops, and the coat comes back to rest over
  // the fall, so it lands exactly on the slab; the float starts again from
  // rest when the clap ends (the clap's onComplete).
  function floatForClap(inst) {
    if (!inst.fl) return;
    if (inst.floatTw) {
      inst.floatTw.pause();
      var y = +window.gsap.getProperty(inst.fl, 'y') || 0;
      if (inst.floatBack) inst.floatBack.kill();
      inst.floatBack = y ? window.gsap.to(inst.fl, { y: 0, duration: FALL, ease: 'power2.in', onComplete: function () { inst.floatBack = null; inst.floatTw.totalTime(0); } }) : null;
      if (!y) inst.floatTw.totalTime(0);
    } else inst.host.classList.remove('tm-floating');
  }

  function rest(inst) {
    inst.playing = false;
    inst.held = false;
    floatRest(inst);
    if (inst.tl) inst.tl.pause(0);
    else {
      inst.host.classList.remove('is-clapping');
      inst.coat.style.animationPlayState = inst.slab.style.animationPlayState = '';
      inst.coat.style.animationDelay = inst.slab.style.animationDelay = '';
    }
  }

  function playOne(inst) {
    if (motionOff()) { rest(inst); return; }
    if (inst.playing) return;
    if (inst.held || inst.floatHeld) rest(inst);
    inst.playing = true;
    inst.last = Date.now();
    floatForClap(inst);
    if (inst.tl) inst.tl.restart();
    else {
      inst.host.classList.remove('is-clapping');
      void inst.host.offsetWidth; // restart the keyframes
      inst.host.classList.add('is-clapping');
    }
  }

  function each(el, fn) {
    instances.forEach(function (inst) {
      if (!el || el === inst.host || el.contains(inst.host)) fn(inst);
    });
  }

  function autoTick() {
    instances.forEach(floatUpdate);
    if (!auto || !loadPlayed || document.visibilityState !== 'visible' || motionOff()) return;
    var now = Date.now();
    instances.forEach(function (inst) {
      if (inst.inView && !inst.playing && !inst.held && !inst.floatHeld && now - inst.last >= EVERY) playOne(inst);
    });
  }

  function scheduleLoadPlay() {
    var fire = function () {
      var nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
      var loadedAt = nav && nav.loadEventEnd ? nav.loadEventEnd : performance.now();
      var wait = Math.max(0, loadedAt + LOAD_DELAY - performance.now());
      setTimeout(function () {
        loadPlayed = true;
        if (!auto || motionOff()) return;
        instances.forEach(function (inst) { if (inst.inView) playOne(inst); });
      }, wait);
    };
    if (document.readyState === 'complete') fire();
    else window.addEventListener('load', fire, { once: true });
  }

  function mount() {
    if (!svgSource) return;
    var hosts = document.querySelectorAll('[data-mark]');
    for (var i = 0; i < hosts.length; i++) build(hosts[i]);
  }

  // Motion switched off while playing: return to rest at once. Switched
  // back on: the float may run again.
  function onMotionChange() { if (motionOff()) instances.forEach(rest); else instances.forEach(floatUpdate); }
  document.addEventListener('visibilitychange', function () { instances.forEach(floatUpdate); });
  if (reduce) {
    if (reduce.addEventListener) reduce.addEventListener('change', onMotionChange);
    else if (reduce.addListener) reduce.addListener(onMotionChange);
  }
  if ('MutationObserver' in window) {
    new MutationObserver(onMotionChange).observe(html, { attributes: true, attributeFilter: ['class', 'data-motion'] });
  }

  window.MassettoMark = {
    play: function (el) { each(el, playOne); },
    stop: function () { auto = false; instances.forEach(rest); },
    start: function () { auto = true; },
    mount: mount,
    floatSeek: function (ms) {
      instances.forEach(function (inst) {
        if (!inst.fl) return;
        rest(inst);
        inst.floatHeld = true;
        if (inst.floatTw) inst.floatTw.pause().totalTime(Math.max(0, ms) / 1000);
        else {
          inst.host.classList.add('tm-floating');
          inst.fl.style.animationPlayState = 'paused';
          inst.fl.style.animationDelay = (-Math.max(0, ms)) + 'ms';
        }
      });
    },
    seek: function (ms) {
      var t = Math.max(0, Math.min(TOTAL * 1000, ms));
      instances.forEach(function (inst) {
        inst.playing = false;
        inst.held = true;
        floatRest(inst);
        if (inst.tl) inst.tl.pause(t / 1000);
        else {
          inst.host.classList.add('is-clapping');
          inst.coat.style.animationPlayState = inst.slab.style.animationPlayState = 'paused';
          inst.coat.style.animationDelay = inst.slab.style.animationDelay = (-t) + 'ms';
        }
      });
    },
    duration: TOTAL * 1000
  };

  fetch(base + 'mark.html')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (text) {
      var start = text.indexOf('<svg');
      var end = text.lastIndexOf('</svg>');
      if (start < 0 || end < 0) throw new Error('no svg in mark.html');
      svgSource = text.slice(start, end + 6);
      mount();
      scheduleLoadPlay();
      setInterval(autoTick, 500);
    })
    .catch(function () { /* the static img stays: the mark shows, it does not move */ });
})();
