/* The product page's settings: the one place for what may change without
 * a change of words.
 *
 * APP_URL is the live app's address, where "Log in" goes. Every link that
 * goes there carries data-app-login; its href in index.html is the same
 * address, written there only so the link works with JavaScript off, and
 * tools/sweep.mjs fails if any data-app-login link differs from this line.
 * When the page has loaded, this file also sets every data-app-login link
 * from here, so this line rules. Change the address here and in those
 * links together; the sweep says which links are left.
 *
 * Row 5b put the footer's Log in here; row D3's Log in in the nav reuses
 * it. The demo page keeps its own copy in demo/settings.js (row D1); the
 * sweep fails if the two differ.
 */
window.MASSETTO_PAGE = Object.freeze({
  APP_URL: 'https://massetto.halcyon.uno',
  // Counting (row J, 3 Dec 2026): the same value as COUNT in
  // demo/settings.js, which says what it does. Not false: this page's view
  // is counted by Vercel Web Analytics, from this host.
  COUNT: false
});

if (window.MASSETTO_PAGE.COUNT) {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  document.head.appendChild(document.createElement('script')).src = '/_vercel/insights/script.js';
}

document.addEventListener('DOMContentLoaded', function () {
  var url = window.MASSETTO_PAGE.APP_URL;
  var links = document.querySelectorAll('a[data-app-login]');
  for (var i = 0; i < links.length; i++) links[i].setAttribute('href', url);
});
