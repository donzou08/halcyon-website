/* The /quote form's check of a details entry, for Meta's Lead alone.
 *
 * Where it came from: the Massetto site's demo form, D:/Halcyon/massetto-site,
 * site/js/lead-check.js at commit 405ba8d (branch massetto, 10 Dec 2026, his
 * words there: "in the form, make sure we get legit ones and not spam"),
 * which passed its verifier that day. Brought across on 10 Dec 2026 with the
 * rules unchanged; only what names this site differs: the list's name
 * (window.HALCYON_PLACES), its address (/assets/home/js/places.js), the
 * Lead flag's name (halcyon-quote-lead, the one the form kept since 9 Dec)
 * and this object's name (window.HalcyonLeadCheck).
 *
 * js/quote.js asks for this file once the details step opens, never with
 * the page, and this file asks for js/places.js. MARK, NEVER REFUSE: what a
 * box refuses stays js/quote.js's own rule; a doubtful entry is stored and
 * goes on to WhatsApp exactly as a clean one does, and only Meta's Lead is
 * held back.
 *
 * mobile(d): the demo form refuses a number this says no to; the Quote form
 *   does not use it to refuse (its own rule stands), only inside madeUp.
 * note(d): the reason an entry is doubtful, "Check first: ...", or empty for
 *   an entry that looks like a real firm. One note, however many doubts.
 *   The Quote form does not send it: the store takes no field for it.
 * lead(j, d): whether Meta hears of this entry as a Lead: the store's answer
 *   says it wrote the row, the note is empty, and this browser has sent no
 *   Lead before (the flag holds no typed word).
 *
 * The doubts (the second round, 10 Dec 2026):
 * - the firm is not a firm's name: a word such as "na", "self", "myself",
 *   "no company" or "test" (NOT, the whole firm only), only words of no
 *   firm ("Own business", NONE), an email address on a public mail service
 *   (MAIL), every word one letter four times or more ("aaaa"), fewer than
 *   three letters, or only digits and marks. A web address, or an email on
 *   the firm's own domain, is a real firm's sign and stays clean (round 4);
 * - the firm is just the person's own name, by plain matching (round 5):
 *   once the titles (mr, mrs, ms, dr, er), digits and marks are dropped,
 *   every word of the firm equals a word of the name, the name's words run
 *   together in either order ("RaviKumar", "Ravikumar123"), or a single
 *   letter ("Ravi Kumar S", "Patel" by Ramesh Patel). Nothing added,
 *   missing or changed counts: "Saravana" by Saravanan, "Ramesh Kumar" by
 *   Rajesh Kumar and "OmSai" by Sai Kumar are firms. A firm
 *   with any other word, or with a word of the trade (TRADE, FIRM), is a
 *   firm: "Sri Balaji" by Balaji R, "Mehta Bros" by a Mehta, "Vijayalakshmi"
 *   by Vijay;
 * - the city is not recognised: neither the whole of it, a part between
 *   commas, a word of four letters or more, nor two or three words run
 *   together ("Electronic City Phase 1") is on the list of js/places.js, in
 *   a to z alone. A city with no letter from a to z (another script) could
 *   not be checked;
 * - the number looks made up: a +91 number of at most two different digits
 *   (9000000000, 9898989898), or each half a straight run of five
 *   (1234512345, 9876512345). Nothing else about a number is marked: owners
 *   here buy fancy numbers (98840 98840, the halves the same, round 4), and
 *   a run inside a real number (9123456780) is common.
 */
(function () {
  'use strict';
  var GAP = /[^a-z]+/, LET = /[a-z]/g;
  try { GAP = new RegExp('[^\\p{L}\\p{M}]+', 'u'); LET = new RegExp('[\\p{L}\\p{M}]', 'gu'); } catch (e) { /* a to z only */ }
  var TRADE = /floor|epoxy|resin|coat|paint|polish|screed|concret|cement|tile|marble|granite|waterproof|chemical|polymer|hardener|construct|build|infra|engineer|enterpris|industr|agenc|associat|solution|servic|project|contract|tech|system|trad(er|ing)|compan|corporat|group|works|brother|interior|decor|private|limited|global|international|consult|develop|design|studio|venture|partner|civil|realty|estate|propert|factory|manufactur|suppl|dealer|distribut|export|import|impex|india/;
  var FIRM = ['co', 'pvt', 'ltd', 'llp', 'inc', 'opc', 'corp', 'sons', 'engg', 'mfg', 'labs', 'mart'];
  var TITLE = ['mr', 'mrs', 'ms', 'dr', 'er'];
  // What people type when there is no firm, one entry a line. Matched only
  // when the WHOLE firm is the entry, read without case, spaces, dots,
  // commas, dashes and underscores ("N.A.", "Self-employed", "No company").
  var NOT = [
    'na', 'n/a', 'nil', 'none', 'nothing', 'no', 'yes', 'not applicable', 'not yet',
    'self', 'self employed', 'myself', 'me', 'mine', 'own', 'owner',
    'individual', 'personal', 'private', 'business', 'company', 'no company',
    'freelance', 'freelancer', 'student', 'job seeker', 'unemployed', 'home', 'house',
    'test', 'testing', 'demo', 'abc', 'xyz', 'asdf', 'qwerty'
  ];
  function key(s) { return String(s || '').toLowerCase().replace(/[\s.,_-]+/g, ''); }
  NOT = NOT.map(key);
  // The words of no firm (round 5, its own short list): a firm made of
  // these words alone ("Own business", "My company", "Own work", "No
  // company") is marked; a firm with any other word ("My Home", "Business
  // Point", "Home Needs") is not.
  var NONE = ['own', 'my', 'private', 'personal', 'business', 'company', 'work', 'self', 'no', 'not', 'none'];
  // Mail services anyone can sign up to: an address on one of these in the
  // firm's box is a person's, not a firm's (an address on a firm's own
  // domain, or a web address, is a real firm's sign and stays clean).
  var MAIL = ['gmail.com', 'yahoo.com', 'yahoo.in', 'yahoo.co.in', 'hotmail.com', 'outlook.com', 'live.com', 'rediffmail.com', 'icloud.com', 'ymail.com'];
  /* Known limits, left on purpose (the manager, rounds 4 and 5):
     - pass: the person's name with a plain word after it ("Ravi Kumar
       India"), junk beside a real place ("asdf Pune"), a number one digit
       off a run (9876543211), and the name with a letter added, missing or
       changed ("Ravi Kumarr", "Ravi KumarX", "Rav Kumar"): a real firm in a
       god's name ("Saravana" by Saravanan) matters more;
     - marked: each half a straight run of five (98765 98765, the commonest
       made-up number), and an email on the public mail services of MAIL. */
  var LEAD = 'halcyon-quote-lead';
  function words(s) { return String(s || '').toLowerCase().split(GAP).filter(Boolean); }
  // the fewest letters of s left over once it is read as the given words
  // run together, in any order (0: s is made of them)
  function extra(s, ws) {
    var c = [0], i;
    for (i = 1; i <= s.length; i++) {
      c[i] = c[i - 1] + 1;
      ws.forEach(function (w) { if (w.length <= i && s.slice(i - w.length, i) === w) c[i] = Math.min(c[i], c[i - w.length]); });
    }
    return c[s.length];
  }
  // Not a firm's name: NOT (the whole firm), only words of NONE, an email
  // address on a public mail service, every word one letter four times or
  // more ("aaaa", "bbbb cccc"; "SSS" is initials), fewer than three letters,
  // no letter at all.
  function notFirm(firm) {
    var s = String(firm || '').toLowerCase().trim(), l = (s.match(LET) || []).join(''), f = words(s), m = /@\s*([a-z0-9.-]+?)\.?\s*$/.exec(s);
    var all = function (ok) { return f.length > 0 && f.every(ok); };
    return NOT.indexOf(key(s)) >= 0 || l.length < 3
      || all(function (w) { return /^(.)\1{3,}$/.test(w); })
      || all(function (w) { return NONE.indexOf(w) >= 0; })
      || !!(m && MAIL.indexOf(m[1]) >= 0);
  }
  // Plain matching only (round 5): with digits and marks dropped, every
  // word of the firm EQUALS a word of the name, the name's words run
  // together in any order ("RaviKumar", "KumarRavi"), or is one letter
  // ("Ravi Kumar S"). Nothing added, missing or changed counts.
  function ownName(name, firm) {
    var n = words(name), f = words(firm).filter(function (w) { return TITLE.indexOf(w) < 0; }), g = f.join('');
    var b = n.filter(function (w) { return w.length >= 2 && TITLE.indexOf(w) < 0; });
    if (!g || TRADE.test(g) || f.some(function (w) { return FIRM.indexOf(w) >= 0; })) return false;
    return g === n.join('') || f.every(function (w) { return w.length < 2 || extra(w, b) === 0; });
  }
  function aPlace(city) {
    var P = window.HALCYON_PLACES, az = function (s) { return s.toLowerCase().replace(/[^a-z]/g, ''); }, w, i, k;
    city = String(city || '');
    if (P.has(az(city)) || city.split(',').some(function (p) { return P.has(az(p)); })) return true;
    w = city.toLowerCase().split(/[^a-z]+/).filter(Boolean);
    for (i = 0; i < w.length; i++) for (k = 1; k <= 3 && i + k <= w.length; k++) if (w.slice(i, i + k).join('').length >= 4 && P.has(w.slice(i, i + k).join(''))) return true;
    return false;
  }
  function run(d) {
    var up = 1, down = 1, s, i;
    for (i = 1; i < d.length; i++) { s = (d.charCodeAt(i) - d.charCodeAt(i - 1) + 10) % 10; if (s !== 1) up = 0; if (s !== 9) down = 0; }
    return !!(up || down);
  }
  function mobile(d) { return !/^(\d)\1*$/.test(d) && !run(d); }
  // marked, never refused: at most two different digits (9000000000), or
  // each half a straight run of five (1234512345, 9876512345); the halves
  // the same (98840 98840) is a fancy number people buy, and a run inside a
  // number (9123456780) is common: neither is marked
  function madeUp(d) {
    return !mobile(d) || /^(\d)\1*(\d)(\1|\2)*$/.test(d) || (d.length === 10 && run(d.slice(0, 5)) && run(d.slice(5)));
  }
  // d: the details ({ name, firm, city, tel: '+91 9123456780' }, spaces in
  // the number or not). Each doubt in a sentence of its own and in a few
  // words for a list.
  function note(d) {
    var P = window.HALCYON_PLACES, out = [], m = /^\+91 ([\d ]+)$/.exec(d.tel || ''), c = String(d.city || '');
    if (notFirm(d.firm)) out.push(['the firm is not a firm\'s name', 'firm is not a firm\'s name']);
    else if (ownName(d.name, d.firm)) out.push(['the firm is the person\'s own name', 'firm is the person\'s own name']);
    if (!P || typeof P.has !== 'function' || !/[a-z]/i.test(c)) out.push(['the city could not be checked', 'city not checked']);
    else if (!aPlace(c)) out.push(['the city is not recognised', 'city not recognised']);
    if (m && madeUp(m[1].replace(/ /g, ''))) out.push(['the number looks made up', 'number looks made up']);
    if (!out.length) return '';
    return 'Check first: ' + (out.length === 1 ? out[0][0] : out.map(function (x) { return x[1]; }).join('; ')) + '.';
  }
  function lead(j, d) {
    if (!(j && j.ok === true && typeof j.row === 'number') || note(d)) return false;
    try { if (localStorage.getItem(LEAD)) return false; localStorage.setItem(LEAD, '1'); } catch (e) { /* storage off: the other rules still hold */ }
    return true;
  }
  // the list of places: settled once it came or failed
  var ready = new Promise(function (ok) {
    var s = document.createElement('script');
    s.onload = s.onerror = function () { ok(); };
    s.src = '/assets/home/js/places.js';
    document.head.appendChild(s);
  });
  window.HalcyonLeadCheck = { notFirm: notFirm, ownName: ownName, aPlace: aPlace, mobile: mobile, madeUp: madeUp, note: note, lead: lead, ready: ready };
})();
