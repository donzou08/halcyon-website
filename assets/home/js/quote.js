/* The /quote form, sent as tools/store/CONTRACT.md says. Events go through
   js/pixel.js, each once, never with what was typed. */
(function () {
  var f = document.getElementById('qform');
  if (!f) return;
  var t0 = Date.now() - (window.performance ? performance.now() : 0);
  var S = window.HALCYON_SETTINGS || {};
  var LOCAL = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname);
  var STORE = LOCAL ? '/__store/' + (/[?&]store=fail\b/.test(location.search) ? 'fail' : 'ok') : S.STORE_URL;
  var WA = 'https://wa.me/919176888661?text=';
  var card = f.parentNode;
  var $ = function (s, r) { return (r || card).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || card).querySelectorAll(s)); };
  var px = function (k) { if (window.HalcyonPixel) HalcyonPixel.event(k); };
  var steps = $$('.q-step'), a = { does: '', does_other: '', count: '', today: '' }, at = 1, id = '', busy = false;
  // step 1's Yes or No is not stored: the entry has no field for it
  var KEY = ['', '', 'does', 'count', 'today'], LAST = steps.length;

  function clean(s, n) { return String(s || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
  function makeId() {
    var r = new Uint8Array(16), c = 'abcdefghijklmnopqrstuvwxyz0123456789', s = '';
    crypto.getRandomValues(r);
    for (var i = 0; i < 16; i++) s += c[r[i] % 36];
    return s;
  }
  function show(n, focus) {
    at = n;
    steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
    $('[data-step-n]').textContent = n;
    $('[data-progress]').style.width = n * 20 + '%';
    $('[data-foot]').hidden = n === 1;
    if (n === LAST) places();
    if (focus) { var x = $('.choice, .field', steps[n - 1]); if (x) x.focus({ preventScroll: true }); }
  }
  function answered(n) { px('step' + n); show(n + 1, true); }

  // The list of Indian places (js/places.js), asked for only when the details
  // step first opens, never with the page. Until it has come, no Lead is sent.
  var asked = false;
  function places() {
    if (asked) return;
    asked = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = '/assets/home/js/places.js';
    document.head.appendChild(s);
  }

  // Step 1: "Yes" goes on to what the firm does; "No" ends here with a kind
  // word, and nothing is saved, opened or counted as a Lead.
  var no = $('[data-no]');
  function sends(yes) {
    if (yes) { answered(1); return; }
    px('no_quotes');
    $('.q-head').hidden = true;
    f.hidden = true;
    no.hidden = false;
    $('h3', no).focus();
  }
  $('[data-undo]', no).addEventListener('click', function () {
    $$('.choice', steps[0]).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    no.hidden = true;
    $('.q-head').hidden = false;
    f.hidden = false;
    show(1, true);
  });

  f.addEventListener('click', function (e) {
    var c = e.target.closest('.choice');
    if (c) {
      var st = c.closest('.q-step'), n = +st.getAttribute('data-step'), o = $('.other', st);
      $$('.choice', st).forEach(function (b) { b.setAttribute('aria-pressed', b === c ? 'true' : 'false'); });
      if (c.hasAttribute('data-sends')) {
        setTimeout(function () { sends(c.getAttribute('data-sends') === 'yes'); }, 200);
        return;
      }
      a[KEY[n]] = c.value;
      if (o) {
        o.hidden = !c.hasAttribute('data-other');
        a.does_other = '';
        if (!o.hidden) { $('.field', o).focus(); return; }
      }
      setTimeout(function () { answered(n); }, 200);
      return;
    }
    if (e.target.closest('[data-next]')) { a.does_other = clean($('#f-other').value, 80); answered(2); return; }
    if (e.target.closest('[data-back]')) show(Math.max(1, at - 1), true);
  });
  $('#f-other').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); $('[data-next]').click(); }
  });

  // The details: plain words beside a wrong box.
  function digits() {
    var d = $('#f-phone').value.replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d[0] === '0') d = d.slice(1);
    return d;
  }
  // Letters of any script count, Hindi and Tamil vowel signs with them. Made
  // here, not written as a literal, so a browser too old for them falls back
  // to "anything but a digit, a space or a stop" instead of losing the form.
  var LET = /[^\s\d.,'’-]/g, CITY = /^[^\d]+$/, GAP = /[\s\d.,'’&()\/-]+/;
  try {
    LET = new RegExp('[\\p{L}\\p{M}]', 'gu');
    CITY = new RegExp('^[\\p{L}\\p{M} .,\'\\u2019-]+$', 'u');
    GAP = new RegExp('[^\\p{L}\\p{M}]+', 'u');
  } catch (x) { /* the fallback above */ }
  function letters(s) { return (s.match(LET) || []).length; }
  var RULE = {
    name: function () { return letters(clean($('#f-name').value, 80)) >= 2; },
    firm: function () { return letters(clean($('#f-firm').value, 120)) >= 3; },
    phone: function () { var d = digits(); return /^[6-9]\d{9}$/.test(d) && !/^(\d)\1{9}$/.test(d) && d !== '9876543210'; },
    city: function () { var c = clean($('#f-city').value, 60); return CITY.test(c) && letters(c) >= 3; }
  };
  var BOXES = ['name', 'firm', 'phone', 'city'];
  function mark(k, ok) {
    var i = $('#f-' + k);
    $('#e-' + k).hidden = ok;
    if (ok) i.removeAttribute('aria-invalid'); else i.setAttribute('aria-invalid', 'true');
    return ok;
  }
  // Enter in name, firm or number moves on; only City or the button sends.
  ['name', 'firm', 'phone'].forEach(function (k, i, ks) {
    $('#f-' + k).addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('#f-' + (ks[i + 1] || 'city')).focus(); }
    });
  });
  f.addEventListener('input', function (e) {
    var k = e.target.id.slice(2);
    if (RULE[k] && e.target.getAttribute('aria-invalid')) mark(k, RULE[k]());
  });

  function entry() {
    var q = new URLSearchParams(location.search), g = function (k) { return clean(q.get(k), 80); }, ref = '';
    try { ref = document.referrer ? new URL(document.referrer).host : ''; } catch (x) { ref = ''; }
    return {
      v: 1, hp: $('[name="website"]').value, ms: Date.now() - t0, kind: 'quote', id: id,
      does: a.does, does_other: a.does === 'Something else' ? a.does_other : '', count: a.count, today: a.today, wants: '',
      name: clean($('#f-name').value, 80), firm: clean($('#f-firm').value, 120), phone: '+91 ' + digits(),
      city: clean($('#f-city').value, 60),
      src: g('utm_source'), med: g('utm_medium'), camp: g('utm_campaign'), content: g('utm_content'), term: g('utm_term'),
      ref: clean(ref, 80), device: window.innerWidth < 768 ? 'Phone' : 'Laptop'
    };
  }
  // One POST, plain text (no preflight), 12 s at most.
  function post(o) {
    if (!STORE) return Promise.reject(0);
    var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 12000);
    return fetch(STORE, { method: 'POST', body: JSON.stringify(o), credentials: 'omit', signal: ac && ac.signal })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(tm); if (!j || j.ok !== true) throw 0; return j; },
            function (x) { clearTimeout(tm); throw x; });
  }
  // The end states; "done" again on a return from WhatsApp (sessionStorage).
  var KEEP = 'halcyon-quote-done';
  function state(ok, name, href, focus) {
    var box = $(ok ? '[data-done]' : '[data-fail]');
    $$('[data-name]', box).forEach(function (s) { s.textContent = name; });
    $('a.btn-wa', box).href = href;
    // the message shown as it stands typed in WhatsApp
    var m = $('[data-msg]', box);
    if (m) { try { m.textContent = decodeURIComponent(href.slice(WA.length)); m.parentNode.hidden = false; } catch (x) { /* no preview */ } }
    $('.q-head').hidden = true;
    f.hidden = true;
    box.hidden = false;
    if (focus) $('h3', box).focus();
    return box;
  }
  // Meta finds more people like the ones it is told were a Lead, so it is told
  // only of an entry that looks like a real firm: the store wrote a row (a
  // robot gets none), the firm is not the person's own name (the same words,
  // or one whole word of three letters or more in common), the city is a
  // place on the list of js/places.js, and this browser has not sent a Lead
  // before (the flag holds no typed word). The row, WhatsApp and Contact go
  // ahead either way.
  var LEAD = 'halcyon-quote-lead';
  function words(s) { return s.toLowerCase().split(GAP).filter(function (w) { return letters(w) >= 3; }); }
  function ownName(name, firm) {
    var same = function (s) { return clean(s, 200).toLowerCase(); }, w = words(name);
    return same(firm) === same(name) || words(firm).some(function (x) { return w.indexOf(x) >= 0; });
  }
  // The city counts when the whole of it, a part between commas, or one word
  // of four letters or more is on the list, in a to z alone ("Andheri, Mumbai").
  function aPlace(city) {
    var P = window.HALCYON_PLACES, az = function (s) { return s.toLowerCase().replace(/[^a-z]/g, ''); };
    if (!P || typeof P.has !== 'function') return false;
    return P.has(az(city))
      || city.split(',').some(function (p) { return P.has(az(p)); })
      || city.toLowerCase().split(/[^a-z]+/).some(function (w) { return w.length >= 4 && P.has(w); });
  }
  function worthALead(o, row) {
    if (typeof row !== 'number' || ownName(o.name, o.firm) || !aPlace(o.city)) return false;
    try { if (localStorage.getItem(LEAD)) return false; } catch (x) { /* storage off: the others still hold */ }
    return true;
  }
  function end(ok, o, row) {
    var does = o.does === 'Something else' && o.does_other ? 'Something else: ' + o.does_other : o.does;
    var hi = 'Hello Halcyon. I am ' + o.name + ' from ' + o.firm + '. I filled in the quotation app form on halcyon.uno.';
    var msg = ok ? hi + ' Please call me about the quotation app.'
      : hi + ' What our firm does: ' + does + '. Quotations a month: ' + o.count + '. How we make them today: '
        + o.today + '.' + (o.city ? ' City: ' + o.city + '.' : '');
    var href = WA + encodeURIComponent(msg);
    state(ok, o.name, href, true);
    if (!ok) return;
    // Meta's Lead only for an entry worth more like it; then this tab to WhatsApp.
    if (worthALead(o, row)) {
      px('lead');
      try { localStorage.setItem(LEAD, '1'); } catch (x) { /* storage off */ }
    }
    px('whatsapp');
    try { sessionStorage.setItem(KEEP, JSON.stringify({ name: o.name, href: href })); } catch (x) { /* private mode */ }
    setTimeout(function () { location.assign(href); }, 400);
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var bad = BOXES.filter(function (k) { return !mark(k, RULE[k]()); });
    if (bad.length) { $('#f-' + bad[0]).focus(); return; }
    busy = true;
    if (!id) id = makeId();
    // the retry sends the same entry
    var btn = $('.q-send'), o = entry(), once = function () { return post(o); };
    btn.disabled = true;
    btn.textContent = 'Sending';
    once().catch(function () {
      return new Promise(function (r) { setTimeout(r, 2000); }).then(once);
    }).then(function (j) { end(true, o, j.row); }, function () { end(false, o); });
  });

  $$('.choice').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  show(1, false);
  try {
    var kept = JSON.parse(sessionStorage.getItem(KEEP) || 'null');
    if (kept && kept.name && /^https:\/\/wa\.me\/919176888661\?text=/.test(kept.href)) {
      // back from WhatsApp: Contact is not counted again
      state(true, kept.name, kept.href, false).querySelector('a.btn-wa').removeAttribute('data-px');
    }
  } catch (x) { /* nothing kept */ }
})();
