/* The two measuring tools of the Massetto pages (7 Dec 2026, on the owner's
 * word), loaded with defer on the product page, the ad page and the demo
 * page only:
 *
 * Meta's pixel, the dataset "halcyon.uno" (the one the old /flooring pages
 * already use). It tells Meta that a browser opened a page and, from the
 * demo page, that the questions were finished and the details sent (Lead)
 * or that Cal.com said a time was booked (Schedule), so we can see which
 * adverts bring firms to a demo. autoConfig is off, so Meta's script does
 * not send buttons' words or the page's own data on its own, and
 * disablePushState is on, so it sends one PageView a page load and none
 * at the demo page's steps.
 *
 * Microsoft Clarity, the project the owner made. It shows us how visitors
 * use these pages, with plain named events: "Book a demo" pressed, the
 * question a visitor reached, the questions finished, the details sent and
 * a time booked. Its own masking stays on, and every form, answer row and
 * place that shows back what a visitor typed carries
 * data-clarity-mask="true" in the page itself.
 *
 * Neither tool's own script is asked for before the page's load event and
 * an idle moment, so the first screen is never held up; the queues below
 * keep any event made before then. Each event goes at most once a page
 * view, by its name alone: no advanced matching, no tag, nothing of the
 * visitor's (no name, number, email, firm or answer).
 *
 * ID and CLARITY: the one place each tool's number stands. An empty one
 * means that tool never loads and its events do nothing. The privacy page
 * names each tool while its number is set (tools/sweep.mjs holds them
 * together).
 */
(function () {
  var ID = '1106147161943147';
  var CLARITY = 'zp7mi3g8l3';
  var SRC = 'https://connect.facebook.net/en_US/fbevents.js';
  var CLARITY_SRC = 'https://www.clarity.ms/tag/';
  var sent = {}, marked = {};
  // Meta's pixel: an event's name
  function track(name) {
    if (!ID || sent[name] || !window.fbq) return;
    sent[name] = 1;
    window.fbq('track', name);
  }
  // Clarity: an event's name
  function mark(name) {
    if (!CLARITY || marked[name] || !window.clarity) return;
    marked[name] = 1;
    window.clarity('event', name);
  }
  // The demo page (js/demo.js) tells us each step it shows, each thing it
  // counts, and 'Lead' when the details went to the store
  function step(a, b) {
    if (/^q\d$/.test(a)) mark('Question ' + a.slice(1) + ' reached');
    else if (a === 'Question answered' && b === document.querySelectorAll('[data-step^="q"]').length) mark('Questions finished');
    else if (a === 'Details sent') mark('Details sent');
    else if (a === 'Lead') track('Lead');
    else if (a === 'Time picked') {
      // only from Cal.com's own booking signal (MassettoDemo.booked)
      mark('Time booked');
      track('Schedule');
    }
  }
  window.MassettoPixel = { track: track, mark: mark, step: step };
  if (ID && !window.fbq) {
    // Meta's standard loader, written out: the fbq queue now, the script later
    var n = window.fbq = function () { if (n.callMethod) n.callMethod.apply(n, arguments); else n.queue.push(arguments); };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  }
  if (ID) {
    // one PageView a page load: without this Meta's script sends one more at
    // each change of the address's history (the demo page's #q2 ... #booked)
    window.fbq.disablePushState = true;
    window.fbq('set', 'autoConfig', false, ID);
    window.fbq('init', ID);
    track('PageView');
  }
  // Clarity's standard loader, written out: the clarity queue now, the
  // script later
  if (CLARITY) window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  // "Book a demo" pressed, on the product page and the ad page
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest && t.closest('a[data-demo], a[data-demo-ad]')) mark('Book a demo pressed');
  });
  function add(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }
  function load() {
    if (ID) add(SRC);
    if (CLARITY) add(CLARITY_SRC + CLARITY);
  }
  function later() {
    if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 2000 });
    else setTimeout(load, 200);
  }
  if (!ID && !CLARITY) return;
  if (document.readyState === 'complete') later();
  else addEventListener('load', later);
})();
