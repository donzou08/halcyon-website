/* The two measuring tools of the /quote page, the same guarded pattern as
 * the Massetto pages (massetto-site/site/js/pixel.js, 7 Dec 2026):
 *
 * Meta's pixel, the dataset "halcyon.uno", so the owner can see what the
 * Quote advert brings. autoConfig is off (Meta's script sends no buttons'
 * words or page data of its own) and disablePushState is on (one PageView a
 * page load).
 *
 * Microsoft Clarity, the same project as the Massetto pages: how visitors
 * use the page. Its masking stays on, and the form and the thank-you words
 * carry data-clarity-mask="true" in the page, so nothing typed is recorded.
 *
 * Both load ONLY on the live host (halcyon.uno), and only after the page's
 * load event and an idle moment. On any other host nothing is loaded and
 * nothing is sent; the events below then reach window.fbq or window.clarity
 * only if a test has put a stand-in there.
 *
 * Each event goes at most once a page load, by its name and step alone:
 * never a name, a firm, a number or an answer.
 */
(function () {
  var ID = '1106147161943147';
  var CLARITY = 'zp7mi3g8l3';
  var LIVE = /^(www\.)?halcyon\.uno$/.test(location.hostname);
  var EV = {
    page: [['track', 'PageView'], 'quote_page'],
    step1: [['trackCustom', 'QuoteFormStep', { step: 1 }], 'quote_step_1'],
    step2: [['trackCustom', 'QuoteFormStep', { step: 2 }], 'quote_step_2'],
    step3: [['trackCustom', 'QuoteFormStep', { step: 3 }], 'quote_step_3'],
    step4: [['trackCustom', 'QuoteFormStep', { step: 4 }], 'quote_step_4'],
    no_quotes: [['trackCustom', 'QuoteNoQuotations'], 'quote_no_quotations'],
    lead: [['track', 'Lead', { content_name: 'Halcyon Quote' }], 'quote_lead'],
    whatsapp: [['track', 'Contact'], 'quote_whatsapp'],
    sample: [['trackCustom', 'QuoteSampleOpened'], 'quote_sample']
  };
  var sent = {};
  function event(k) {
    var e = EV[k];
    if (!e || sent[k]) return;
    sent[k] = 1;
    if (typeof window.fbq === 'function') window.fbq.apply(window, e[0]);
    if (typeof window.clarity === 'function') window.clarity('event', e[1]);
  }
  window.HalcyonPixel = { event: event };

  if (LIVE) {
    // Meta's standard loader, written out: the fbq queue now, the script later
    var n = window.fbq = function () { if (n.callMethod) n.callMethod.apply(n, arguments); else n.queue.push(arguments); };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    n.disablePushState = true;
    n('set', 'autoConfig', false, ID);
    n('init', ID);
    // Clarity's standard loader, written out: the queue now, the script later
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  }
  event('page');

  // The two WhatsApp buttons (Contact) and the sample link
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-px]');
    if (t) event(t.getAttribute('data-px'));
  });

  if (!LIVE) return;
  function add(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }
  function load() {
    add('https://connect.facebook.net/en_US/fbevents.js');
    add('https://www.clarity.ms/tag/' + CLARITY);
  }
  function later() {
    if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 2000 });
    else setTimeout(load, 200);
  }
  if (document.readyState === 'complete') later();
  else addEventListener('load', later);
})();
