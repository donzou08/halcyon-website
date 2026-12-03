/* The ad page's one script (row H1, 3 Dec 2026): when the page's own address
 * carries an advert's tags (utm_source, utm_medium, utm_campaign,
 * utm_content, utm_term), both "Book a demo" links carry them on to the
 * demo page unchanged, after the mark from=ad and before #q1. Nothing else
 * from the address is carried (no fbclid, no gclid). With JavaScript off the
 * links stay as written: /massetto/demo?from=ad#q1.
 * Row J: COUNT, the same value as in demo/settings.js, which says what it
 * does. Not false: this page's view is counted by Vercel Web Analytics, from
 * this host, and with 'events' one event, "Ad page opened". */
(function () {
  var COUNT = false;
  if (COUNT) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    if (COUNT === 'events') window.va('event', { name: 'Ad page opened' });
    document.head.appendChild(document.createElement('script')).src = '/_vercel/insights/script.js';
  }
  var KEEP = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var tags = location.search.replace(/^\?/, '').split('&').filter(function (p) {
    return KEEP.indexOf(p.split('=')[0]) >= 0;
  });
  if (!tags.length) return;
  var links = document.querySelectorAll('a[data-demo-ad]');
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute('href').split('#');
    links[i].setAttribute('href', h[0] + '&' + tags.join('&') + (h[1] ? '#' + h[1] : ''));
  }
})();
