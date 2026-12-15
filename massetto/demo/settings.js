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
  // The details step's "Are you the owner of the firm?" (reworded on his
  // word of 11 Dec 2026): these give the booking a mark (the line that
  // asked them to bring that person was removed on his word of 3 Dec 2026).
  DECIDE_LINE: ['with', 'no'],
  // What is sent for each answer, to the store and into the calendar's
  // note: the store's own words (DECIDE in tools/store/massetto-store.gs,
  // which refuses any other), kept when the answers on the page were
  // reworded on 11 Dec 2026. No answer sends ''. tools/demo-sweep fails
  // when these differ from the store's list.
  DECIDE_STORE: { yes: 'Yes', with: 'With a partner or family', no: 'No, someone else does' },
  // The prices, in rupees, shown on step 1 as information, without GST
  // words. At or above LARGE_SITES
  // sites the second price, and the booking is marked Large. The three
  // figures as ruled 26 Nov 2026; setup is paid once, on both plans.
  PRICE_MONTH: 20000,
  PRICE_MONTH_LARGE: 30000,
  PRICE_SETUP: 20000,
  LARGE_SITES: 16,
  // A very large firm (row H2, 3 Dec 2026): more than 15 sites, more than
  // 50 people, or more than Rs 25 crore (answers at or above these values,
  // or this turnover band). It books as any firm that fits; its row in the
  // sheet carries "large", and the booked step asks what it would want
  // shaped around the way it works.
  VERY_LARGE: { sites: 16, people: 51, turnover: ['25'] },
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
  // chapters; it also plays at the top of /massetto/call, "Before your
  // demo call" (row H2, 3 Dec 2026), with its poster and captions.
  // The sales film (his word of 15 Dec 2026, "The VSL is amazing"): 6
  // minutes 1 second in eight parts. src is the 720 file, for phones; wide
  // the 1080, for screens 1024 px and wider. The film's captions are in its
  // picture, so its caption file starts off. poster is the cover the
  // browser's own player shows; the page draws it from cover (the one map
  // with its list, from 768 px wide) and coverNear (the map close up, on a
  // phone), avif and webp at 720, 1280 and 1920 wide. length in seconds.
  // Each part: its start in seconds (the film's chapters.json, measured on
  // the joined film) and its name; its still is assets/film/part-<n>.
  VIDEO_SALES: {
    src: '/massetto/assets/video/massetto-film-720.mp4',
    wide: '/massetto/assets/video/massetto-film-1080.mp4',
    type: 'video/mp4',
    poster: '/massetto/assets/film/cover-1280.webp',
    cover: '/massetto/assets/film/cover',
    coverNear: '/massetto/assets/film/cover-near',
    captions: '/massetto/assets/video/massetto-film.vtt',
    length: 360.87,
    chapters: [
      { at: 0, title: 'What you get' },
      { at: 25.01, title: 'What hurts today' },
      { at: 65.43, title: 'Proof' },
      { at: 91.07, title: 'The plan' },
      { at: 106.22, title: 'Everything in one' },
      { at: 268.55, title: 'Your worries' },
      { at: 338.64, title: 'One last question' },
      { at: 350.62, title: 'The next step' }
    ]
  },
  // The second video, version 5, approved 3 Dec 2026 ("Video is good"):
  // 35 s at 1280 by 720, its captions and its cover ("You are booked.
  // Thank you.", the film's first card, its words set on the left so a
  // phone's play button sits clear of them: phone test, 3 Dec 2026). The
  // call page draws the same player in its own HTML; keep the two alike.
  VIDEO_TWO: {
    src: '/massetto/assets/video/before-your-call-720.mp4',
    type: 'video/mp4',
    poster: '/massetto/assets/video/before-your-call-cover.jpg',
    captions: '/massetto/assets/video/before-your-call.vtt'
  },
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
  FALLBACK_EMAIL: 'support@halcyon.uno',
  // Counting where visitors stop (row J, 3 Dec 2026). false: nothing is
  // requested. 'events' (Vercel's Pro plan) or 'views' (any plan): the
  // three pages load Vercel Web Analytics from this host
  // (/_vercel/insights/script.js, no cookie), once it is switched on for
  // the project in Vercel. The same value stands in js/settings.js and
  // js/start.js (tools/sweep.mjs fails when they differ);
  // tools/count-switch.mjs sets the three and the privacy page's line.
  COUNT: false
});
