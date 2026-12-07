/* The page's one setting: the address of the store that keeps the /quote
 * form's answers (tools/store/CONTRACT.md; the script behind the Google Sheet
 * "Halcyon requests", deployed as a web app on 7 Dec 2026).
 *
 * If it is ever null, a sent form goes straight to "We could not save your
 * answers just now" with its WhatsApp button, so no answer is ever lost, and
 * no Lead is counted.
 *
 * On a local host (127.0.0.1, localhost) this setting is not used: the form
 * sends to the test store of tools/serve.mjs, /__store/ok, or /__store/fail
 * when the page's address carries ?store=fail.
 *
 * The publish script reads the one line below, so keep it one line and keep
 * the setting's name out of every other line of this file.
 */
window.HALCYON_SETTINGS = {
  STORE_URL: 'https://script.google.com/macros/s/AKfycbx3UTmUiKZGaC0WDKpX94lJOAreq8HZwaHs7JNCm1lp1l8CKIgoEaNBM5V2hhHpUuM/exec',
};
