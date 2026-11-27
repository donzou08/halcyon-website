/* The demo page's settings: the one place (note-10 section 3.1, with the five
 * questions as ruled on 19 Nov: what the firm lays, sites, people in the
 * firm, which problems happen, turnover, as a band or typed).
 * The words themselves stand once each in demo/index.html.
 * A ruling changes one line here; the page's words that quote a figure (the
 * prices, the close for a small firm) read it from this file, and
 * tools/demo-sweep fails when the page's own copy of a line differs from it.
 * The prices were approved on 27 Nov 2026; the hours and the address were
 * ruled on 23 Nov. */
window.MASSETTO_DEMO = Object.freeze({
  // Question 1, what the firm lays: the answers that pass.
  PASS_LAYS: ['resin', 'resin-vdf'],
  // Question 2, sites running now, at least (ruled 19 Nov).
  MIN_SITES: 3,
  // Question 3, people in the firm, at least (ruled 19 Nov).
  MIN_PEOPLE: 5,
  // Question 4, which problems happen, turns nobody away: its ticks go into
  // the answers line for the call.
  // Question 5, the yearly turnover: this band does not pass. The other
  // three bands pass, and so does "Type it yourself": a typed answer is
  // never read as a number and always passes (ruled 19 Nov).
  TURNOVER_FAIL: ['u1'],
  // The details step's "Do you decide this for the firm?": these show
  // "Please bring them to the call, so they see it too." and a mark.
  DECIDE_LINE: ['with', 'no'],
  // The prices, in rupees, shown on step 1 as information, without GST
  // words. At or above LARGE_SITES
  // sites the second price, and the booking is marked Large. The three
  // figures as ruled 26 Nov 2026; setup is paid once, on both plans.
  PRICE_MONTH: 20000,
  PRICE_MONTH_LARGE: 30000,
  PRICE_SETUP: 20000,
  LARGE_SITES: 16,
  // The booking calendar (row D2, set 27 Nov 2026): the event's link on
  // Cal.com, as name/event, and Cal.com's embed script, as its own embed
  // snippet names it.
  CAL_LINK: 'massetto/massetto-demo',
  CAL_EMBED: 'https://app.cal.com/embed/embed.js',
  SAMPLE_URL: 'https://massetto-sample.vercel.app',
  APP_URL: 'https://massetto.halcyon.uno',
  // The videos, once recorded. VIDEO_SALES is the sales video at #time,
  // above the calendar (ruled 27 Nov 2026: after the form; the site goes
  // public without it): { src, type, poster, captions, chapters: [{ at:
  // seconds, title }] }. VIDEO_TWO is the booked step's, the same without
  // chapters; nothing is planned for it.
  VIDEO_SALES: null,
  VIDEO_TWO: null,
  // The two hours lines (ruled 23 Nov; the calls' line ruled 27 Nov 2026).
  HOURS_CALLS: 'Demo calls are held Monday to Friday, 11 am to 1 pm and 3 pm to 5 pm India time.',
  HOURS_MESSAGES: 'We answer messages from 10 am to 6 pm India time, Monday to Friday.',
  // The store and the checklist (ruled 27 Nov 2026). STORE_URL is the
  // store's web app address, https://script.google.com/macros/s/<id>/exec,
  // set 27 Nov 2026 (row F7); CHECKLIST_URL is exactly
  // '/massetto/assets/checklist/massetto-supervisor-checklist.pdf', set once
  // the file is approved. While STORE_URL is null nothing is sent. The
  // checklist is offered (the closes, #list, the link on #you, the cards
  // on #time and #booked) only when both are set.
  STORE_URL: 'https://script.google.com/macros/s/AKfycbwGJ8nPmMZywioPsfQ9_hU_P0Bmj7cxq4mP3Rhn0CWi6kuAqyn9Bo_0-XU_0ygijec/exec',
  CHECKLIST_URL: null,
  // Where to write if the calendar will not load (ruled 23 Nov), shown in
  // the calendar's place on #time; with none, only the first line shows.
  // The company's support address since 27 Nov 2026 (row F8).
  FALLBACK_EMAIL: 'support@halcyon.uno'
});
