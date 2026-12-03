/* /massetto/call, "Before your demo call" (row H2, 3 Dec 2026). The page
 * reads whole without this script. With it: the hours lines from the demo
 * page's settings (demo/settings.js). The second video's player stands in
 * the page itself (phone test, 3 Dec 2026: its place from the first paint),
 * as VIDEO_TWO sets it ({ src, type, poster, captions }); while VIDEO_TWO
 * is null this script empties and hides its place. ?video=test (on this
 * computer only) draws it again from the test file the proof tools serve:
 * a player with its poster and a captions track on by default, never
 * starting by itself. */
(function () {
  'use strict';
  var S = window.MASSETTO_DEMO || {};
  function video(v, again) {
    var box = document.querySelector('[data-video="two"]');
    if (!box) return;
    if (!v || !v.src) { box.innerHTML = ''; box.hidden = true; return; }
    if (!again && box.querySelector('video')) return;
    box.innerHTML = '<div class="video-frame"><video controls playsinline preload="none"><source><track kind="captions" srclang="en" label="English" default></video></div>';
    var el = box.querySelector('video'), src = el.querySelector('source'), tr = el.querySelector('track');
    if (v.poster) el.poster = v.poster;
    src.src = v.src;
    src.type = v.type || 'video/mp4';
    if (v.captions) tr.src = v.captions; else el.removeChild(tr);
    box.hidden = false;
  }
  function init() {
    [].forEach.call(document.querySelectorAll('[data-set]'), function (e) {
      var v = S[e.getAttribute('data-set')];
      if (v != null) e.textContent = v;
    });
    if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && /[?&]video=test\b/.test(location.search)) {
      fetch('/massetto/demo/test-video/video.json').then(function (r) { return r.json(); }).then(function (j) { video(j.two, true); }, function () {});
    } else video(S.VIDEO_TWO);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
