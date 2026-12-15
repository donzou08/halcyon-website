/* Massetto's demo page (note-10, note-13): each step a #. Taps and step in
 * sessionStorage, #you's details in memory; sends to the store (STORE_URL).
 * ?store=test, ?video=test: this computer only; ?from=ad: the ad page. */
(function () {
  'use strict';
  var t0 = Date.now();
  var S = window.MASSETTO_DEMO || {};
  var html = document.documentElement;
  var KEY = 'massetto.demo.v1';
  var STEPS = ['start', 'q1', 'q2', 'q3', 'q4', 'q5', 'close', 'you', 'list', 'time', 'booked'];
  var TEST = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && /[?&]store=test\b/.test(location.search);
  var STORE = TEST ? '/massetto/demo/test-store' : S.STORE_URL;
  var FILE = TEST ? '/massetto/demo/test-store/checklist.pdf' : S.CHECKLIST_URL;
  var offer = !!(STORE && FILE);
  var NQ = 5;
  var EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
  var less = null;
  try { less = localStorage.getItem('massetto.motion'); } catch (e) { /* private window */ }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || less === 'off';
  html.classList.add('js');
  if (reduce) html.classList.add('reduce');
  if (less === 'off') html.setAttribute('data-motion', 'off');
  var h0 = location.hash.slice(1);
  html.classList.add(h0 && h0 !== 'start' && STEPS.indexOf(h0) > 0 ? 'routing' : 'arming');
  function release() { html.classList.remove('arming', 'routing'); }
  var failsafe = setTimeout(release, 3000);

  var st = load(), me = null, bk = null, cur = null, holdMs = null, live = [], pending = null, segsOn = null;
  // The sales film (?video=test: a test file)
  var VS = S.VIDEO_SALES;
  if (/[?&]from=ad\b/.test(location.search)) st.from = 'ad'; else if (!st.from) st.from = 'site';
  // The advert's utm tags (row J), kept for the tab.
  var q = new URLSearchParams(location.search), u = [];
  ['source', 'medium', 'campaign', 'content', 'term'].forEach(function (k) { var v = q.get('utm_' + k); if (v) u.push(k + ' ' + v.slice(0, 60)); });
  if (u.length) st.u = 'Ad: ' + u.join(', ') + '.';
  st.c = st.c || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var sec = function (s) { return $('[data-step="' + s + '"]'); };
  var shown = function (e) { return e.offsetParent !== null; };

  function load() {
    try { var o = JSON.parse(sessionStorage.getItem(KEY)); if (o && o.a) return o; } catch (e) { /* fresh */ }
    return { a: {} };
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ a: st.a, step: cur, booked: !!st.booked, id: st.id, from: st.from, sent: !!st.sent, took: !!st.took, rt: st.rt, u: st.u, c: st.c })); } catch (e) { /* fresh next time */ }
  }

  /* ------------------------------------------------------ the pass rule
     q1 lays, q2 sites, q3 people, q4 problems ("a,b", turns nobody away),
     q5 turnover (a band, or "own" with q5t typed, which passes). Closes, in
     order: other work, VDF only, too small (sites, people, turnover). */
  function has(q) { var v = st.a[q]; return !!v && !(v === 'own' && !st.a[q + 't']); }
  function small() {
    var a = st.a;
    return +a.q2 < S.MIN_SITES ? 'sites' : +a.q3 < S.MIN_PEOPLE ? 'people' : S.TURNOVER_FAIL.indexOf(a.q5) >= 0 ? 'turnover' : '';
  }
  function verdict() {
    var a = st.a;
    if (a.q1 === 'other') return 'other';
    for (var i = 1; i <= NQ; i++) if (!has('q' + i)) return null;
    if (S.PASS_LAYS.indexOf(a.q1) < 0) return 'vdf';
    if (small()) return 'small';
    return 'pass';
  }
  // The question that decided a close: Back from the close returns to it.
  function decider(v) { return v === 'small' ? { sites: 2, people: 3, turnover: 5 }[small()] : 1; }
  // The marks: not the only one who decides (the details step); Large.
  function marks() { return { decide: !!(me && S.DECIDE_LINE.indexOf(me.decide) >= 0), large: +st.a.q2 >= S.LARGE_SITES }; }
  // Row H2: a very large firm; the route a send carries.
  function big() { var a = st.a, L = S.VERY_LARGE; return !!L && (+a.q2 >= L.sites || +a.q3 >= L.people || L.turnover.indexOf(a.q5) >= 0); }
  function route() { var v = verdict(); return v === 'pass' ? (big() ? 'large' : '') : st.rt && (st.rt[0] === 's') === (v === 'small') ? st.rt : ''; }
  function firstOpen() { for (var i = 1; i <= NQ; i++) if (!has('q' + i)) return 'q' + i; return 'q1'; }
  var money = function (n) { return Number(n).toLocaleString('en-IN'); };

  // Where a step asked for may really open (2.6).
  function resolve(s) {
    if (STEPS.indexOf(s) < 0) s = 'start';
    if (s === 'start') return s;
    if (s === 'booked') return st.booked ? s : resolve('time');
    if (s === 'time' && st.booked) return s;
    // #list: while the offer is on, once the answers have a verdict
    if (s === 'list') return offer && verdict() !== null ? s : resolve('close');
    if (s[0] === 'q') {
      var k = +s[1];
      if (k > 1 && st.a.q1 === 'other') return 'close';
      for (var i = 1; i < k; i++) if (!has('q' + i)) return 'q' + i;
      return s;
    }
    var v = verdict();
    if (v === null) return firstOpen();
    if (v !== 'pass') return 'close';
    if (s === 'close' || (s === 'time' && !me)) return 'you';
    return s;
  }
  function next(k, v) {
    count('Question answered', 'question', k);
    if (k === 1 && v === 'other') return 'close';
    if (k < NQ) return 'q' + (k + 1);
    return verdict() === 'pass' ? 'you' : 'close';
  }

  /* ----------------------------------------------------------- history */
  var depth = function () { return (history.state && history.state.demo) || 0; };
  function forward(s) {
    var to = resolve(s);
    if (to === cur) return;
    history.pushState({ demo: depth() + 1 }, '', '#' + to);
    change(to);
  }
  function back() {
    if (depth() > 0) { history.back(); return; }
    var k = cur[0] === 'q' ? +cur[1] : 0;
    var to = resolve(k > 1 ? 'q' + (k - 1) : cur === 'close' ? 'q' + decider(verdict()) : cur === 'you' ? 'q' + NQ : cur === 'list' ? 'close' : 'start');
    history.replaceState({ demo: 0 }, '', '#' + to);
    change(to);
  }
  addEventListener('popstate', function () {
    var s = location.hash.slice(1) || 'start';
    if (cur === 'close' && /^q[2-9]$/.test(s)) {
      var d = decider(verdict()), k = +s[1];
      if (d < k && depth() >= k - d) { history.go(d - k); return; }
    }
    // Back from #booked goes to #start (an address typed there is obeyed).
    if (cur === 'booked' && s !== 'booked' && history.state) s = 'start';
    var to = resolve(s);
    if (to !== location.hash.slice(1)) history.replaceState(history.state, '', '#' + to);
    change(to);
  });

  /* Counting (row J): S.COUNT false requests nothing. Else Vercel Web
     Analytics, no cookie: a step once a tab, never a person's words.
     'events' (Pro plan) or 'views', /massetto/demo/step/<name>[-<value>]. */
  var C = S.COUNT;
  if (C) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    va('pageview', {});
    var vs = document.createElement('script');
    vs.src = '/_vercel/insights/script.js'; vs.defer = true; vs.setAttribute('data-disable-auto-track', '1');
    document.head.appendChild(vs);
  }
  function px(a, b) { if (window.MassettoPixel) MassettoPixel.step(a, b); }
  function count(n, k, v) {
    var d = {}, i = n + (v || '');
    px(n, v);
    if (!C || st.c[i]) return;
    st.c[i] = 1; d[k] = v; save();
    if (C === 'views') va('pageview', { path: '/massetto/demo/step/' + n.toLowerCase().replace(/ /g, '-') + (v ? '-' + v : '') });
    else va('event', k ? { name: n, data: d } : { name: n });
  }

  /* -------------------------------------------------------- each step */
  function prep(to, from) {
    var s = sec(to);
    if (to[0] === 'q') {
      $$('.q-row input', s).forEach(function (i) { i.checked = String(st.a[to]).split(',').indexOf(i.value) >= 0; });
      many(s);
      if (to === 'q5') { $('#f-turnover').value = st.a.q5t || ''; own(false); }
      var was = from && from[0] === 'q' ? segsOn : null;
      segsOn = [];
      $$('.q-segs i', s).forEach(function (g, i) {
        var on = has('q' + (i + 1));
        g.classList.toggle('on', on);
        if (on) segsOn.push(i);
        g.fresh = on && was && was.indexOf(i) < 0;
      });
    }
    if (to === 'close') {
      var v = verdict(), why = small(), done = !!route();
      $$('[data-close],[data-close-also]', s).forEach(function (e) { e.hidden = (e.getAttribute('data-close') || e.getAttribute('data-close-also')).split(' ').indexOf(v) < 0; });
      $$('[data-small]', s).forEach(function (e) { e.hidden = e.getAttribute('data-small') !== why; });
      // row H2: the form, or its thank-you once sent for this close
      $('[data-route-open]', s).hidden = done;
      $('[data-route-done]', s).hidden = !done;
    }
    if (to === 'you' && S.CAL_LINK && !st.booked && !window.Cal) calUp()('preload', { calLink: S.CAL_LINK });
    if (to === 'you') { checks(); if (!st.booked) film(); }
    if (to === 'list') { $('[data-list-open]', s).hidden = !!st.took; $('[data-list-done]', s).hidden = !st.took; }
    if (to === 'time') {
      // the film's stage stays hidden while there is no film, and once booked
      var f = !st.booked && !!VS, th = $('[data-time-h]', s);
      if (f) film();
      $$('[data-time-open]', s).forEach(function (e) { e.hidden = !!st.booked || (e.hasAttribute('data-film') && !f); });
      // the film's heading is the step's while the film shows
      s.setAttribute('aria-labelledby', f ? 'film-h' : 'time-h');
      if (f) th.removeAttribute('aria-level'); else th.setAttribute('aria-level', '1');
      $('[data-time-done]', s).hidden = !st.booked;
      $('[data-file-card]', s).hidden = !(offer && st.sent);
      if (!S.CAL_LINK) calN = 2;
      if (S.CAL_LINK && !st.booked && me) calGo(); else calOut();
    }
    if (to === 'booked') {
      $('[data-file-card]', s).hidden = !offer;
      $('[data-booked-full]').hidden = !bk;
      $('[data-booked-again]').hidden = !!bk;
      if (bk) {
        $('[data-b="when"]').textContent = when(new Date(bk.start));
        $('[data-b="email"]').textContent = bk.email || (me && me.email) || '';
        $('[data-b="phone"]').textContent = me ? me.tel : '';
        $('[data-b-remind]').hidden = !(me && me.remind);
      }
      $('[data-big]').hidden = !big();
    }
    $('[data-foot="calls"]').hidden = to === 'booked';
    $('[data-foot="messages"]').hidden = to !== 'booked';
  }

  /* The calendar (row D2): Cal.com's inline embed, warmed by 'preload' at
     the details step. Not ready in 12 s: the notice over it while it keeps
     loading; only linkFailed takes it away. */
  var calK, calT = 0, calN = 0, calW, calX;
  function calOut() {
    var s = sec('time'), m = S.FALLBACK_EMAIL, a = $('[data-mail]', s);
    if (m) { a.textContent = m; a.href = 'mailto:' + m; }
    $('[data-cal-fail]', s).hidden = !!st.booked || !calN || !!calT;
    $('[data-cal-mail]', s).hidden = !m || calN < 2;
    $('[data-cal-retry]', s).hidden = !S.CAL_LINK;
    $('[data-cal]', s).hidden = !!st.booked || !S.CAL_LINK || !!calX;
  }
  function calUp() {
    var C = window.Cal, e;
    if (!C || C.bad) {
      C = window.Cal = function () { C.q.push(arguments); };
      C.q = []; C.ns = {};
      e = document.head.appendChild(document.createElement('script'));
      e.onerror = function () { C.bad = 1; };
      e.src = S.CAL_EMBED;
      C('on', { action: 'linkReady', callback: calOk });
      C('on', { action: 'linkFailed', callback: function () { calX = 1; calT ? calBad() : calOut(); } });
      C('on', { action: 'bookingSuccessfulV2', callback: function (e) { MassettoDemo.booked({ start: e.detail.data.startTime, email: me && me.email }); } });
    }
    return C;
  }
  function calGo(again) {
    var A = $('[data-cal]'), k = JSON.stringify(me), C, d = me;
    if (!again && k === calK) return calOut();
    calK = k; calX = 0; if (!again) calN = 0;
    clearTimeout(calT); calT = setTimeout(calBad, 12000);
    calOut();
    A.classList.remove('on'); A.replaceChildren(calW = calW || A.firstChild); // the loading line
    C = calUp();
    var c = { layout: 'month_view', theme: 'light', name: d.name, email: d.email, attendeePhoneNumber: d.tel.replace(/ /g, ''), firm: d.firm, answers: MassettoDemo.answers().line.slice(0, 1000) };
    if (d.city) c.city = d.city;
    if (d.remind) c.whatsapp_ok = 'true';
    C('inline', { elementOrSelector: A, calLink: S.CAL_LINK, config: c });
    C('ui', { theme: 'light', layout: 'month_view', hideEventTypeDetails: true, cssVarsPerTheme: { light: { 'cal-brand': '#0C6E95', 'cal-brand-text': '#FFFFFF', 'cal-border-booker-width': '0px' } } });
  }
  function calOk() { clearTimeout(calT); calT = calN = calX = 0; calOut(); $('[data-cal]').classList.add('on'); }
  function calBad() { if (!calT) return; clearTimeout(calT); calT = 0; calN++; calOut(); }

  function place(to, from) {
    STEPS.forEach(function (x) { sec(x).hidden = x !== to; });
    prep(to, from);
    cur = to;
    save();
    if (window.MassettoFilm) MassettoFilm.step(to);
    scrollTo(0, 0);
    $('[data-live]').textContent = to[0] === 'q' ? 'Question ' + to[1] + ' of ' + NQ : '';
    var h = $$('[tabindex="-1"]', sec(to)).filter(shown)[0];
    if (h && from) h.focus({ preventScroll: true });
    px(to);
    if (to === 'q1') count('Questions started');
    if (to === 'close') count('Ending reached', 'ending', verdict() === 'small' ? small() : verdict());
  }

  /* ----------------------------------------------------------- motion
     Old step fades 200 ms; new parts rise 14 px, 650 ms, 60 ms apart; a new
     segment fills in 650 ms. Reduced or Less motion: a 300 ms crossfade. */
  function anim(e, kf, dur, delay, pseudo) {
    var o = { duration: dur, delay: delay || 0, easing: EASE, fill: 'both' };
    if (pseudo) o.pseudoElement = pseudo;
    var a = e.animate(kf, o);
    live.push(a);
    return a;
  }
  function settle(list, t) {
    list.forEach(function (a) {
      if (t != null) { a.pause(); a.currentTime = t; }
      else a.finished.then(function () { a.cancel(); }, function () {});
    });
  }
  function flush() {
    if (pending) { var p = pending; pending = null; clearTimeout(p.timer); p.run(); }
    live.forEach(function (a) { a.cancel(); });
    live = [];
  }
  function parts(s) { return $$('[data-part]', s).filter(shown); }
  var RISE = [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }];

  function enter(to, from, t) {
    var s = sec(to), out = [];
    parts(s).forEach(function (p, i) { out.push(anim(p, RISE, 650, i * 60)); });
    var card = $('.qcard', s);
    if (card && !(from && from[0] === 'q')) out.push(anim(card, [{ opacity: 0 }, { opacity: 1 }], 650));
    $$('.q-segs i', s).forEach(function (g) { if (g.fresh) out.push(anim(g, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 650, 0, '::after')); });
    settle(out, t);
  }

  function change(to) {
    flush();
    var from = cur, old = from && sec(from);
    var t = holdMs; holdMs = null;
    if (!old || from === to) { place(to, from); return; }
    if (reduce) {
      var top = old.offsetTop;
      old.style.cssText = 'position:absolute;left:0;right:0;top:' + top + 'px';
      place(to, from);
      old.hidden = false;
      var a = anim(old, [{ opacity: 1 }, { opacity: 0 }], 300, 0);
      var b = anim($('.col', sec(to)), [{ opacity: 0 }, { opacity: 1 }], 300, 0);
      var done = function () { old.style.cssText = ''; old.hidden = cur !== from; };
      if (t != null) settle([a, b], t); else { a.finished.then(done, done); settle([b]); }
      return;
    }
    var fades = parts(old).map(function (p) { return anim(p, [{ opacity: 1 }, { opacity: 0 }], 200, 0); });
    var run = function () {
      fades.forEach(function (f) { f.cancel(); });
      place(to, from);
      enter(to, from, t == null ? null : t - 200);
    };
    if (t != null && t < 200) { settle(fades, t); pending = { timer: 0, run: run }; return; }
    if (t != null || !fades.length) { run(); return; }
    pending = { run: run, timer: setTimeout(function () { pending = null; run(); }, 200) };
  }

  // Step 1's entrance, once (2.1), settled by about 1,500 ms.
  function intro() {
    var s = sec('start'), out = [];
    out.push(anim($('.kicker', s), [{ opacity: 0 }, { opacity: 1 }], 400));
    var ws = $$('.start-h .w', s);
    ws.forEach(function (w, i) {
      out.push(anim(w, [{ opacity: 0, transform: 'translateY(0.6em)', filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], 700, i * 80));
    });
    var land = (ws.length - 1) * 80 + 700;
    $$('.start-h .key', s).forEach(function (k) { out.push(anim(k, [{ color: '#17181A' }, { color: '#0C6E95' }], 500, land - 300)); });
    $$('[data-rise]', s).filter(shown).forEach(function (p, i) { out.push(anim(p, RISE, 650, 300 + i * 60)); });
    settle(out);
  }

  /* ---------------------------------------------------------- details */
  // #you, #list and a close's form (row H2): one rule.
  var form = null, list = null, rf = null;
  function fld(f, n) { return f.querySelector('[name="' + (n === 'mobile' ? 'phone' : n) + '"]'); }
  function val(f, n) { var i = fld(f, n); return i ? i.value.trim() : ''; }
  function rules(f) {
    var code = val(f, 'code').replace(/\D/g, '') || '91';
    var d = val(f, 'phone').replace(/\D/g, ''), C2 = window.MassettoLeadCheck;
    if (code === '91') { if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); }
    return {
      name: !!val(f, 'name'),
      firm: !!val(f, 'firm'),
      city: !!val(f, 'city'),
      // the code 1 to 4 digits, as the store takes it (row F7)
      phone: code.length <= 4 && (code === '91' ? d.length === 10 : d.length >= 8 && d.length <= 15),
      mobile: !(code === '91' && d.length === 10 && C2 && !C2.mobile(d)),
      email: /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(val(f, 'email')),
      want: !!$('[name="want"]:checked', f),
      tel: '+' + code + ' ' + (code === '91' ? d.slice(0, 5) + ' ' + d.slice(5) : d)
    };
  }
  function mark(f, n, ok) {
    var i = fld(f, n), c = i.closest('.field');
    $('#' + f.getAttribute('data-e') + n).hidden = ok;
    if (c ? $$('.err', c).some(function (e) { return !e.hidden; }) : !ok) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid');
  }
  // The fields named checked, the first wrong focused; the rules if all right.
  function check(f, names) {
    var r = rules(f), bad = names.filter(function (n) { mark(f, n, r[n]); return !r[n]; });
    if (!bad.length) return r;
    fld(f, bad[0]).focus();
    // the decide question in view with the name
    if (f === form && bad[0] === 'name') form.querySelector('.decide').scrollIntoView({ block: 'nearest' });
    return null;
  }
  function details() {
    form = $('[data-you]'); list = $('[data-list]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = check(form, ['name', 'firm', 'city', 'phone', 'mobile', 'email']);
      if (!r) return;
      var d = form.querySelector('[name="decide"]:checked'), hp = fld(form, 'website').value;
      me = { decide: d ? d.value : '', name: val(form, 'name'), firm: val(form, 'firm'), city: val(form, 'city'), tel: r.tel, email: val(form, 'email'), remind: fld(form, 'remind').checked };
      var who = me;
      Promise.race([checks(), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(function () {
        var C = window.MassettoLeadCheck;
        who.note = C ? C.note(who) : 'Check first: the entry could not be checked.';
        send('details', { hp: hp }).then(function (j) { if (!hp && C && C.lead(j, who)) px('Lead'); });
      });
      count('Details sent');
      st.sent = true;
      forward('time');
    });
    // #list: the entry sent, the done state, the download in the tap.
    list.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = check(list, ['name', 'phone']);
      if (!r) return;
      st.took = true;
      lead(list, r);
      $('a[data-file]', swap(sec('list'), 'list')).click();
    });
    // row H2: a close's form
    rf = $('[data-route]');
    rf.addEventListener('submit', function (e) {
      e.preventDefault();
      var sm = verdict() === 'small', r = check(rf, sm ? ['name', 'phone', 'want'] : ['name', 'phone']);
      if (!r) return;
      st.rt = sm ? 'small: ' + $('[name="want"]:checked', rf).value : 'custom';
      lead(rf, r, { need: val(rf, 'need') });
      swap(sec('close'), 'route');
    });
    // Phone test: the box (or the button) 72 px clear of the keyboard; Enter goes on.
    var go = $('[type="submit"]', form), nx = { name: 'firm', firm: 'city', city: 'phone', code: 'phone', phone: 'email' };
    function keep() {
      var a = document.activeElement, v = window.visualViewport, d;
      if (!v || !form.contains(a)) return;
      d = Math.min((a.name === 'email' && rules(form).email ? go : a).getBoundingClientRect().bottom + 72 - v.height - v.offsetTop, a.getBoundingClientRect().top - Math.max(84, v.offsetTop + 8));
      if (d > 0) scrollBy({ top: d, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (window.visualViewport) visualViewport.addEventListener('resize', keep);
    fld(form, 'email').addEventListener('input', keep);
    form.addEventListener('keydown', function (e) {
      var n = nx[e.target.name];
      if (e.key === 'Enter' && n) { e.preventDefault(); fld(form, n).focus({ preventScroll: true }); keep(); setTimeout(keep, 400); }
    });
    // red only while wrong; a letter taken out of the number
    [form, list, rf].forEach(function (f) {
      f.addEventListener('input', function (e) {
        var t = e.target, n = t.name === 'code' ? 'phone' : t.name, w = t.value.replace(/[^\d\s+()-]/g, ''), x = t.name === 'phone' && w !== t.value;
        if (x) t.value = w;
        if (x || fld(f, n) && fld(f, n).getAttribute('aria-invalid')) mark(f, n, !!rules(f)[n]);
        if (n === 'phone' && f === form && fld(f, n).getAttribute('aria-invalid')) mark(f, 'mobile', rules(f).mobile);
      });
    });
  }

  /* ------------------------------------------------------------ the store
     One entry a send (note-13 4.2, tools/store/massetto-store.gs), plain
     text, no preflight; nothing waits on it, a failure is unsaid. */
  function say(q, x) { var i = $('[name="' + q + '"][value="' + x + '"]'); return i ? i.nextElementSibling.textContent.replace(/\.$/, '') : ''; }
  function label(q) { return String(st.a[q] || '').split(',').filter(Boolean).map(function (x) { return say(q, x); }).join('; '); }
  function id() {
    if (!st.id) {
      var r = new Uint8Array(16), a = 'abcdefghijklmnopqrstuvwxyz', d = '0123456789' + a;
      crypto.getRandomValues(r);
      st.id = a[r[0] % 26];
      for (var i = 1; i < 16; i++) st.id += d[r[i] % 36];
      save();
    }
    return st.id;
  }
  function send(kind, x) {
    if (!STORE) return Promise.resolve();
    var d = me || {}, k, s, rt = route(), c = [2, 3, 1, 0];
    // the store's 400: the tags whole, cut needs, q4, route, note's end
    var p = [d.note, rt && 'Route: ' + rt + '.', x.need && 'Needs: ' + x.need + '.', label('q4'), st.u];
    while ((s = p.filter(Boolean).join(' ').length - 400) > 0 && c.length) if (p[k = c.shift()]) p[k] = s < p[k].length - 1 ? p[k].slice(0, -s - 1) + '…' : '';
    var o = {
      v: 1, kind: kind, id: id(), ms: Date.now() - t0, hp: '',
      name: d.name || '', firm: d.firm || '', city: d.city || '', phone: d.tel || '', email: d.email || '',
      decide: S.DECIDE_STORE[d.decide] || '', remind: me ? !!me.remind : null,
      lays: label('q1'), sites: label('q2'), people: label('q3'),
      happens: p.filter(Boolean).join(' '),
      turnover: st.a.q5 === 'own' ? 'typed: ' + (st.a.q5t || '') : label('q5'),
      result: 'Fits', from: st.from === 'ad' ? 'Ad page' : 'Site', offered: offer
    };
    for (k in x) if (k !== 'need') o[k] = x[k];
    try {
      return fetch(STORE, { method: 'POST', body: JSON.stringify(o), keepalive: true, credentials: 'omit' }).then(function (r) { return r.json(); }).catch(function () {});
    } catch (e) { return Promise.resolve(); /* never in the way */ }
  }
  var ck;
  function checks() {
    return ck || (ck = new Promise(function (ok) { var s = document.createElement('script'); s.onload = s.onerror = ok; s.src = '/massetto/js/lead-check.js'; document.head.appendChild(s); }).then(function () { return window.MassettoLeadCheck && MassettoLeadCheck.ready; }));
  }
  // A short entry: #list, a close's form.
  function lead(f, r, x) {
    var v = verdict(), o = {
      hp: fld(f, 'website').value, name: val(f, 'name'), firm: val(f, 'firm'), city: '', phone: r.tel, email: '', decide: '', remind: null, offered: undefined,
      result: v === 'pass' ? 'Fits, no call yet' : 'Not a fit: ' + (v === 'other' ? 'other work' : v === 'vdf' ? 'VDF only' : small())
    };
    for (var k in x) o[k] = x[k];
    send('checklist', o);
    save();
  }
  // A form's done state in its place, focused.
  function swap(s, k) {
    var done = $('[data-' + k + '-done]', s);
    $('[data-' + k + '-open]', s).hidden = true;
    done.hidden = false;
    scrollTo(0, 0);
    $('[data-' + k + '-ready]', s).focus({ preventScroll: true });
    if (!reduce) settle(parts(done).map(function (p, i) { return anim(p, RISE, 650, i * 60); }));
    return done;
  }

  // Question 4: Next waits for a row to be ticked.
  function many(s) { var b = $('[data-next]', s); if (b) b.disabled = !$$('.q-many input:checked', s).length; }
  // Question 5's "Type it yourself": its box and Next while that row is
  // marked; something must be typed.
  function own(focus) {
    var s = sec('q5'), on = $('[name="q5"][value="own"]').checked, box = $('#f-turnover');
    $$('[data-own]', s).forEach(function (e) {
      if (on && e.hidden && !reduce && focus) settle([anim(e, [{ opacity: 0 }, { opacity: 1 }], 200)]);
      e.hidden = !on;
    });
    if (!on) ownErr(false);
    if (on && focus) box.focus();
  }
  function ownErr(bad) {
    $('#e-turnover').hidden = !bad;
    if (bad) $('#f-turnover').setAttribute('aria-invalid', 'true'); else $('#f-turnover').removeAttribute('aria-invalid');
  }
  function ownNext() {
    var box = $('#f-turnover'), v = box.value.trim().slice(0, 40);
    if (!v) { ownErr(true); box.focus(); return; }
    st.a.q5 = 'own'; st.a.q5t = v;
    save();
    forward(next(5, 'own'));
  }

  /* ---------------------------------------------------------- helpers */
  function when(d) {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true })
      .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return p.weekday + ' ' + p.day + ' ' + p.month + ' at ' + p.hour + ':' + p.minute + ' ' + String(p.dayPeriod || '').toLowerCase();
  }
  // A video's player, never playing by itself. The sales film's: the
  // browser's own player, the 1080 file from 1024 px wide, the 720 under it
  // and on a slow line; js/film.js then puts our own controls on it; if it
  // never comes, the browser's stay.
  function video(slot, v) {
    var box = $('[data-video="' + slot + '"]');
    if (!box || !v || box.children.length) return;
    box.innerHTML = '<div class="video-frame"><video controls playsinline preload="none"></video></div>';
    var el = $('video', box);
    // the sales film's poster only if film.js does not come (it draws its own cover)
    if (v.poster && slot !== 'sales') el.poster = v.poster;
    el.innerHTML = '<source><track kind="captions" srclang="en" label="English">';
    var c = navigator.connection || {};
    $('source', el).src = v.wide && !(c.saveData || c.downlink < 2.5) && matchMedia('(min-width: 1024px)').matches ? v.wide : v.src; $('source', el).type = v.type || 'video/mp4';
    if (v.captions) $('track', el).src = v.captions; else el.removeChild($('track', el));
    // the booked step's video: shown, its captions on from the start, as before
    if (slot !== 'sales') { box.hidden = false; if (v.captions) $('track', el).default = true; }
  }
  // The film's look and player, fetched once, at the details step: nothing
  // of it at the start of the form.
  var filmGo = false;
  function film() {
    if (filmGo || !VS) return;
    filmGo = true;
    video('sales', VS);
    var l = document.createElement('link'), j = document.createElement('script');
    l.rel = 'stylesheet'; l.href = '/massetto/css/film.css';
    l.onload = function () { html.classList.add('film-css'); };
    document.head.appendChild(l);
    j.src = '/massetto/js/film.js'; j.async = true;
    j.onerror = function () { var e = $('[data-video="sales"] video'); if (e && VS.poster) e.poster = VS.poster; };
    document.head.appendChild(j);
  }
  // "Skip to the times" (and the film's "Pick a time"): the film paused, the
  // calendar's heading in view under the nav, the focus on its line.
  function skip() {
    var l = $('[data-time-line]'), v = $('[data-video="sales"] video');
    if (v) v.pause();
    l.setAttribute('tabindex', '-1');
    $('[data-time-h]').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    l.focus({ preventScroll: true });
  }

  function init() {
    $$('[data-set]').forEach(function (e) { var v = S[e.getAttribute('data-set')]; if (v != null) e.textContent = v; });
    $$('[data-money]').forEach(function (e) { e.textContent = money(S[e.getAttribute('data-money')]); });
    $$('[data-large-above]').forEach(function (e) { e.textContent = S.LARGE_SITES - 1; });
    $$('[data-sample]').forEach(function (a) { if (S.SAMPLE_URL) a.href = S.SAMPLE_URL; });
    // ?video=test, this computer only: a test file the proof tools serve.
    if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && /[?&]video=test\b/.test(location.search)) {
      fetch('/massetto/demo/test-video/video.json').then(function (r) { return r.json(); }).then(function (j) { VS = j.sales; video('two', j.two); }, function () {});
    } else video('two', S.VIDEO_TWO);
    // the checklist: offered only while the store and the file are both set
    $$('[data-offer]').forEach(function (e) { e.hidden = !offer; });
    $$('[data-file]').forEach(function (a) { if (FILE) a.href = FILE; });
    details();
    form.reset(); list.reset(); rf.reset();
    addEventListener('pageshow', function () { if (!me) form.reset(); });

    var arrow = false;
    // Arrows move the mark; Space, Enter or a tap answers (q4 on Next).
    var R = '.q-row [type="radio"]';
    document.addEventListener('pointerdown', function () { arrow = false; });
    document.addEventListener('keydown', function (e) {
      arrow = /^Arrow/.test(e.key) && e.target.matches(R);
      // (Space on a row already marked sends no click, so both keys answer here.)
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches(R)) { e.preventDefault(); e.target.checked = true; answer(e.target); }
      // Enter in the turnover box does what its Next does.
      if (e.key === 'Enter' && e.target.id === 'f-turnover') { e.preventDefault(); ownNext(); }
    });
    // The box's line clears as soon as something is typed.
    document.addEventListener('input', function (e) { if (e.target.id === 'f-turnover' && e.target.value.trim()) ownErr(false); });
    // "None of these" clears the others, and the other way round.
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('.q-many input')) {
        if (t.checked) $$('.q-many input').forEach(function (i) { if (i !== t && (i.value === 'none') !== (t.value === 'none')) i.checked = false; });
        many(t.closest('[data-step]'));
      }
      if (t.name === 'q5') own(false);
    });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.matches(R)) { if (arrow) { arrow = false; st.a[t.name] = t.value; if (t.value !== 'own') delete st.a[t.name + 't']; save(); } else answer(t); return; }
      if (t.matches('[data-own-next]')) { ownNext(); return; }
      if (t.closest('[data-skip]')) { skip(); return; }
      if (t.closest('[data-cal-retry]')) { calGo(1); return; }
      if (t.matches('[data-next]')) {
        var q = t.closest('[data-step]').getAttribute('data-step');
        st.a[q] = $$('[name="' + q + '"]:checked').map(function (i) { return i.value; }).join(',');
        save();
        forward(next(+q[1], st.a[q]));
        return;
      }
      var a = t.closest('a');
      if (!a) return;
      if (a.hasAttribute('data-back')) { e.preventDefault(); back(); }
      else if (a.hasAttribute('data-go')) { e.preventDefault(); forward(a.getAttribute('data-go')); }
    });

    var nav = $('#nav');
    var line = function () { nav.classList.toggle('is-scrolled', scrollY > 8); };
    addEventListener('scroll', line, { passive: true });
    line();

    var to = resolve(location.hash.slice(1) || 'start');
    history.replaceState({ demo: depth() }, '', '#' + to);
    place(to, null);
    var go = function () {
      clearTimeout(failsafe);
      if (reduce) { settle([anim($('.col', sec(to)), [{ opacity: 0 }, { opacity: 1 }], 300)]); release(); return; }
      if (to === 'start') intro(); else enter(to, null, null);
      release();
    };
    if (to === 'start' && !reduce && document.fonts) Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 700); })]).then(go);
    else go();
  }

  var busy = false;
  // A tap marks the row (ocean, 200 ms); 280 ms later the step changes.
  // "Type it yourself" is the one row that does not move on: it opens its box.
  function answer(inp) {
    if (busy) return;
    if (inp.value === 'own') { st.a[inp.name] = 'own'; save(); own(true); return; }
    busy = true;
    st.a[inp.name] = inp.value;
    delete st.a[inp.name + 't'];
    save();
    setTimeout(function () { busy = false; forward(next(+inp.name[1], inp.value)); }, 280);
  }

  window.MassettoDemo = {
    hold: function (ms) { holdMs = ms; },
    // for js/film.js
    film: function () { return { v: VS, reduce: reduce, step: cur }; },
    booked: function (b) {
      bk = b || {}; st.booked = true;
      // the third send, before the step changes: the booking's start as
      // toISOString() gives it
      var t = new Date(bk.start);
      if (!isNaN(t)) send('booked', { booked: t.toISOString(), email: bk.email || (me && me.email) || '' });
      count('Time picked');
      history.replaceState({ demo: depth() }, '', '#booked');
      change('booked');
    },
    answers: function () {
      // Each answer as its own words on the page, several joined by "; ".
      var m = marks();
      return {
        taps: st.a, verdict: verdict(), marks: m, details: me,
        line: 'Lays: ' + label('q1') + '. Sites: ' + label('q2') + '. People: ' + label('q3') + '. Happens: ' + label('q4') + '. Turnover: ' + (st.a.q5 === 'own' ? 'typed "' + (st.a.q5t || '') + '"' : label('q5')) + '.' +
          (me && me.decide ? ' Decides: ' + S.DECIDE_STORE[me.decide] + '.' : '') + (m.large ? ' Mark: Large.' : '') + (big() ? ' Route: large.' : '')
      };
    },
    state: function () { return { step: cur, taps: st.a, booked: !!st.booked, details: !!me, id: st.id || null, from: st.from, sent: !!st.sent, took: !!st.took, offer: offer }; }
  };

  document.addEventListener('DOMContentLoaded', function () {
    try { init(); } catch (err) { release(); if (window.console) console.error(err); }
  });
})();
