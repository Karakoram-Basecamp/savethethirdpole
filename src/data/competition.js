/**
 * ── MOUNTAIN DAY COMPETITION ────────────────────────────────────────────────
 * Everything about the competition lives in this one file:
 *   COMPETITION  details, dates, categories, rules, pop-up text, form link
 *   ENTRIES      submissions shown in the gallery (stored in this GitHub repo)
 *   MATERIALS    resources embedded on the page (pages/files on GitHub)
 *
 * Lines marked TODO need your real details before you announce it.
 */
import { asset, img } from './site.js';

export const COMPETITION = {
  /** Turn the whole competition (pop-up, nav tab, form) on or off. */
  active: true,

  /** Change this when you run a new edition, so returning visitors see the pop-up again. */
  edition: 'mountain-day-2026',

  title: 'Mountain Day Competition 2026',
  shortTitle: 'Mountain Day',
  tagline: 'Show us what the mountains mean to you.',
  intro:
    'To mark International Mountain Day on 11 December, Save The Third Pole invites you to share a photograph, a piece of writing or an artwork about the mountains, glaciers and people of the Hindu Kush–Karakoram–Himalaya.',

  /**
   * Google Doc with the full instructions and Terms of Reference (ToR).
   * Shown as a button at the top of the competition page, in the pop-up and
   * in the entry form. In the Doc: Share → General access → "Anyone with the
   * link" → Viewer, then copy the link and paste it here, e.g.
   *   'https://docs.google.com/document/d/1AbC.../edit?usp=sharing'
   */
  guideUrl: 'https://docs.google.com/document/d/1StdazZ5AWExaFB-RfsoUD1p4W-HASDjkYxkBwLNcmxg/edit?usp=sharing', // ← paste your Google Doc link here

  /** International Mountain Day (UN). Winners are announced on this date. */
  eventDate: '2026-12-11',
  /** Submissions close at this moment (Austrian time). TODO: confirm. */
  deadline: '2026-12-04T23:59:00+01:00',

  /** Entry categories. `accept` controls which files the form allows. */
  categories: [
    {
      id: 'photo',
      label: 'Photography',
      icon: 'mountain',
      text: 'One photograph of a glacier, peak, valley or mountain community. Phone photos are welcome.',
      accept: 'image/jpeg,image/png,image/webp,image/heic',
      fileHint: 'JPG, PNG, WEBP or HEIC, up to 8 MB',
      fileRequired: true,
    },
    {
      id: 'writing',
      label: 'Writing',
      icon: 'book',
      text: 'A poem, story or short essay of up to 800 words, in English, Urdu, German or a mountain language with a translation.',
      accept: '.pdf,.doc,.docx,.txt',
      fileHint: 'Paste your text below or upload PDF, DOC, DOCX or TXT, up to 8 MB',
      fileRequired: false,
    },
    {
      id: 'art',
      label: 'Art & illustration',
      icon: 'heart',
      text: 'A drawing, painting or digital artwork. Send a clear photo or scan of your work.',
      accept: 'image/jpeg,image/png,image/webp,application/pdf',
      fileHint: 'JPG, PNG, WEBP or PDF, up to 8 MB',
      fileRequired: true,
    },
  ],

  /** TODO: add the real prizes once confirmed. */
  prizes: [
    { place: 'Category winners', text: 'Prizes to be announced.' },
    { place: 'Featured entries', text: 'Shown on this website and our social media, with full credit.' },
  ],

  rules: [
    'Open to everyone, anywhere in the world. Entrants under 18 need a parent or guardian’s permission.',
    'One entry per person per category. The work must be your own and not previously published.',
    'Entries must relate to the mountains, glaciers or communities of the Hindu Kush–Karakoram–Himalaya.',
    'You keep the copyright. By entering, you allow Save The Third Pole to display your entry with credit on its website and social media.',
    'Entries are judged by the Save The Third Pole team on originality, connection to the theme and quality.',
  ],

  /** Pop-up shown on the home page. */
  popup: {
    eyebrow: 'Now open',
    title: 'Mountain Day Competition',
    text: 'Share a photo, a story or an artwork about the Third Pole. Selected entries will be featured on International Mountain Day, 11 December.',
    cta: 'Enter the competition',
    image: img(1036, 900, 600), // TODO: replace with your own competition image, e.g. asset('competition/poster.jpg')
  },

  /**
   * Google Apps Script web-app URL. It saves entries to Google Drive AND
   * feeds the live gallery, so new entries appear on the page right away.
   * See google-apps-script/README.md for the five-minute setup, then paste
   * the URL here, e.g. 'https://script.google.com/macros/s/AKfy.../exec'
   */
  submitEndpoint: 'https://script.google.com/macros/s/AKfycbzO8c8FkJX6h2BO_Tzu8Pxa8W2fFQch-KRw2FcKpRInfeoKk2fP57nxR-DecjjDXd7Q/exec',

  /** Largest file the form accepts (Google Apps Script handles up to ~50 MB). */
  maxFileMB: 8,
};

/**
 * ── GALLERY ENTRIES ─────────────────────────────────────────────────────────
 * Entries submitted through the form appear in the gallery AUTOMATICALLY
 * (they are read live from your Google Sheet; see google-apps-script/README.md).
 * To hide an entry, set its Status in the Sheet to "Hidden". To give it a
 * badge, set Status to "Winner", "Runner-up" or "Featured".
 *
 * The list below is for extra entries you add by hand, stored in GitHub
 * (e.g. entries sent by email):
 *   1. Save the file in public/competition/entries/ (e.g. amina-batura.jpg)
 *   2. Add a block below. `category` must match an id above.
 *   3. Commit and push.
 *
 * The two entries below are EXAMPLES — delete them before launch.
 */
export const ENTRIES = [
  {
    id: 'example-photo',
    title: 'Morning light on the ice (example)',
    author: 'Example entrant',
    location: 'Hunza, Pakistan',
    category: 'photo',
    image: img(1018, 1200, 800), // e.g. asset('competition/entries/amina-batura.jpg')
    description: 'Example entry showing how a photo appears in the gallery. Replace with a real submission.',
    award: 'Featured',
  },
  {
    id: 'example-writing',
    title: 'What the glacier remembers (example)',
    author: 'Example entrant',
    location: 'Salzburg, Austria',
    category: 'writing',
    image: img(1043, 1200, 800),
    description: 'Example writing entry. The text below appears when visitors open it.',
    text: 'Every summer the river runs a little earlier.\nMy grandmother points to a stone and says:\nthe ice was here when I was a girl.',
  },
];

/**
 * ── EMBEDDED MATERIALS ──────────────────────────────────────────────────────
 * Pages or files hosted on GitHub, shown on the competition page.
 *   type 'embed'  any web page, shown live in a frame (e.g. a github.io page)
 *   type 'pdf'    a PDF; put it in public/competition/ and use asset('competition/…')
 *   type 'link'   a plain link card (e.g. the GitHub repository itself)
 */
export const MATERIALS = [
  {
    type: 'embed',
    title: 'Glacier Atlas: explore the glaciers before you create',
    url: 'https://karakoram-basecamp.github.io/Glacier-Web-Map/',
    caption: 'Our interactive 3D map of the ten largest glaciers of the Third Pole.',
  },
  // To embed a PDF: save it as public/competition/rules.pdf, then remove the // below.
  // {
  //   type: 'pdf',
  //   title: 'Competition rules and entry guide (PDF)',
  //   url: asset('competition/rules.pdf'),
  //   caption: 'Full rules, judging criteria and tips for strong entries.',
  // },
  {
    type: 'link',
    title: 'Competition materials on GitHub',
    url: 'https://github.com/karakoram-basecamp/save-the-third-pole/tree/main/public/competition',
    caption: 'Posters, logos and the entry guide, free to download and share.',
  },
];
