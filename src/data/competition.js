/**
 * ── VANISHING ICE, RISING VOICES — INTERNATIONAL CREATIVE COMPETITION ───────
 * Everything about the competition lives in this one file:
 *   COMPETITION  details, dates, categories, rules, judging, prizes, pop-up
 *   ENTRIES      extra gallery entries you add by hand (stored in GitHub)
 *   MATERIALS    resources embedded on the page
 *
 * Content follows the Participant guide (2026). Lines marked TODO need
 * your input before launch.
 */
import { asset, img } from './site.js';

export const COMPETITION = {
  /** Turn the whole competition (pop-up, nav tab, form) on or off. */
  active: false,
  /** Archived mode: keep the entries exhibition, hide calls to enter and competition details. */
  exhibitionOnly: true,

  /** Change this for a new edition, so returning visitors see the pop-up again. */
  edition: 'mountain-day-2026',

  title: 'Vanishing Ice, Rising Voices',
  subtitle: 'International Creative Competition 2026',
  shortTitle: 'Vanishing Ice, Rising Voices',
  tagline: 'Original creative work about the Third Pole, its environments, cultures and communities. Open to all ages and nationalities.',
  intro:
    'The Third Pole includes the Hindu Kush, Karakoram, Himalaya and Tibetan Plateau. Its glaciers, snowfields and mountain ecosystems support rivers, biodiversity and livelihoods across Asia. For International Mountain Day, we invite you to raise awareness of environmental change, celebrate mountain cultures and local knowledge, and inspire action for mountain ecosystems.',

  /**
   * Google Doc with the full Participant guide / Terms of Reference.
   * In the Doc: Share → General access → "Anyone with the link" → Viewer,
   * then paste the link here, e.g. 'https://docs.google.com/document/d/1AbC.../edit?usp=sharing'
   */
  guideUrl: 'https://docs.google.com/document/d/1StdazZ5AWExaFB-RfsoUD1p4W-HASDjkYxkBwLNcmxg/edit?usp=sharing', // ← paste your Google Doc link here

  /** Key dates (Salzburg time). */
  launchDate: '2026-11-15',
  /** Entries close at midnight at the end of 13 December 2026 (Salzburg time). */
  deadline: '2026-12-13T00:00:00+01:00',
  evaluation: '11–14 December 2026',
  /** International Mountain Day: winners announced. */
  eventDate: '2026-12-15',

  /** Ideas your entry can explore (from the guide). */
  themeIdeas: [
    'Changing glaciers, snowfall, rivers and mountain ecosystems',
    'Climate change, biodiversity and environmental pressures',
    'Mountain communities, pastoralists, herders, farmers and livelihoods',
    'Indigenous knowledge, stories, songs, languages and cultural practices',
    'Conservation, community action and visions for the future',
  ],

  /**
   * Entry categories, in the guide's order.
   *  accept      file types the form allows
   *  maxFiles    how many files one entry may include
   *  link        'optional' | 'main'  (main = a video link is the usual way to enter)
   *  words       [min, max] words for the description
   *  placeDate   ask for where and when (photography)
   *  team        allow listing team members (up to 5)
   *  aliases     older category names in the Sheet, so earlier entries still show
   */
  categories: [
    {
      id: 'art',
      number: 1,
      label: 'Art and Sketch',
      short: 'Art & Sketch',
      icon: 'palette',
      lead: 'Draw the mountains we must protect.',
      text: 'An original visual artwork that communicates a story, concern or hope related to the theme.',
      forms: 'Pencil or charcoal sketch, painting, watercolour, illustration, drawing, mixed media or collage.',
      requirements: [
        'One original artwork as a clear photograph or scan (JPG, PNG or PDF)',
        'A title and a 50–150 word description of the idea and its link to the theme',
        'AI-generated artwork is not eligible; keep the original for possible verification',
      ],
      // Inspiration examples: { title, url }. Leave url '' to show plain text.
      inspiration: [
        { title: 'Climate Change Himalaya and Nature in Flux', url: 'https://www.indiachinainstitute.org/?p=106962' },
        { title: 'Art for Glaciers Preservation', url: 'https://www.un-glaciers.org/en/art' },
      ],
      accept: 'image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf',
      maxFiles: 1,
      fileHint: 'One JPG, PNG or PDF (photo or scan of your artwork)',
      link: 'optional',
      words: [50, 150],
      aliases: ['Art & illustration', 'Art'],
    },
    {
      id: 'photo',
      number: 2,
      label: 'Photography and Pictorial Story',
      short: 'Photography',
      icon: 'camera',
      lead: 'Capture the changing face of the Third Pole.',
      text: 'A single photograph, or a sequence of up to six that tells a story, taken by you.',
      forms: 'Mountain landscapes, glaciers, wildlife, biodiversity, communities, livelihoods or environmental change.',
      requirements: [
        'One photograph or a photo story of up to six photographs',
        'Location, approximate date, title and a 100–200 word description or story',
        'Basic cropping, brightness and colour correction only; no AI-generated or AI-altered images',
      ],
      inspiration: [
        { title: 'Himalaya Changing Landscapes', url: 'https://lib.icimod.org/record/14356' },
        { title: 'Yala Glacier story', url: 'https://blog.icimod.org/cryosphere-water-risks/in-deep-reverence-to-yala-glacier/' },
      ],
      safety: 'Do not take unnecessary risks near glaciers, rivers, steep slopes or other hazardous places.',
      accept: 'image/jpeg,image/png,image/webp,image/heic,.jpg,.jpeg,.png,.webp,.heic',
      maxFiles: 6,
      fileHint: 'Up to 6 photos: JPG, PNG, WEBP or HEIC',
      link: 'optional',
      words: [100, 200],
      placeDate: true,
      aliases: ['Photography'],
    },
    {
      id: 'video',
      number: 3,
      label: 'Video Skits and Open Creative Expression',
      short: 'Video & Open',
      icon: 'film',
      lead: 'Tell a story and inspire action.',
      text: 'Individually or in a team of up to five: films, skits, animation, poetry, song, music, dance, models, crafts or installations.',
      forms: 'Short documentaries, awareness videos, films, animations, interviews, skits, poetry, songs, spoken word, traditional music and dance, models, crafts and installations.',
      requirements: [
        'Videos and performances: three minutes maximum, shared as an unlisted YouTube link or a Vimeo or Google Drive link with viewing and embedding access',
        'Models, crafts or installations: three to five photographs or a short video',
        'A title and a 100–200 word description; credit third-party music, footage and materials',
      ],
      inspiration: [
        { title: 'Children of Ice (glacier grafting in Baltistan)', url: '' }, // TODO: paste the film's link
        { title: 'The Ice Builders (ice stupas in Ladakh)', url: 'https://www.labocine.com/films/the-ice-builders' },
      ],
      accept: 'image/jpeg,image/png,image/webp,image/heic,.jpg,.jpeg,.png,.webp,.heic',
      maxFiles: 5,
      fileHint: 'For models, crafts or installations: 3 to 5 photos',
      link: 'main',
      words: [100, 200],
      team: true,
      aliases: ['Video', 'Writing'],
    },
  ],

  /** Judging criteria (marks out of 100). The jury's decision is final. */
  judging: [
    { criterion: 'Connection to the competition theme', marks: 30 },
    { criterion: 'Creativity and originality', marks: 25 },
    { criterion: 'Craft, technical or artistic execution', marks: 25 },
    { criterion: 'Storytelling, impact and description', marks: 20 },
  ],

  prizes: [
    { place: 'Winner in each category', amount: 'PKR 20,000', text: 'first prize' },
    { place: 'Eligible participants', text: 'Digital certificate of participation' },
    { place: 'Selected entries', text: 'Online exhibition and Save the Third Pole platforms' },
  ],

  rules: [
    'Open to individuals and creative groups of all ages and nationalities, anywhere in the world. Work connected to the Hindu Kush, Karakoram, Himalaya and Tibetan Plateau is especially encouraged.',
    'Participants under 18 need permission from a parent or legal guardian.',
    'One entry per participant in each category. Entries must be original and created by the participant or team.',
    'AI-generated entries and AI-altered documentary photographs are not eligible.',
    'Get permission for identifiable people and for third-party music, footage or other materials, and give credit.',
    'You keep ownership and copyright. You grant Save the Third Pole non-exclusive permission to display and share your entry for non-commercial educational, exhibition and awareness purposes, with attribution.',
    'Entries that do not follow the terms may be disqualified. Submitting an entry means you accept the terms of the Participant guide.',
  ],

  /** "Respecting people and knowledge" section. */
  respect: {
    text: 'Entries are encouraged to include the observations and knowledge of elders, herders, farmers, water keepers and other community members, such as local names, stories, songs, water practices and glacier grafting traditions in Gilgit-Baltistan.',
    points: [
      'Ask permission before recording or publishing someone’s contribution or identifiable image.',
      'Acknowledge the people who share their knowledge, and respect their privacy and cultural sensitivities.',
      'Explain the context accurately and never present another person’s story as your own.',
    ],
  },

  /** Competition README on GitHub (public/competition/README.md), linked from the gallery. */
  readmeUrl: 'https://github.com/Karakoram-Basecamp/savethethirdpole/blob/main/public/competition/README.md',

  contactEmail: 'info@savethethirdpole.org',

  /** Pop-up shown on the home page. */
  popup: {
    eyebrow: 'Now open',
    title: 'Vanishing Ice, Rising Voices',
    text: 'Our international creative competition for International Mountain Day. Enter art, photography or video about the Third Pole. First prize PKR 20,000 in each category.',
    cta: 'Enter the competition',
    image: img(1036, 900, 600), // TODO: replace with your poster, e.g. asset('competition/poster.jpg')
  },

  /**
   * Google Apps Script web-app URL. It saves entries to Google Drive AND
   * feeds the live gallery. See google-apps-script/README.md, then paste
   * the URL here, e.g. 'https://script.google.com/macros/s/AKfy.../exec'
   */
  submitEndpoint: 'https://script.google.com/macros/s/AKfycbzO8c8FkJX6h2BO_Tzu8Pxa8W2fFQch-KRw2FcKpRInfeoKk2fP57nxR-DecjjDXd7Q/exec',

  /** Gallery: entries shown at first; with more, a random selection + "See all". */
  galleryFeatured: 20,

  /** Largest total upload per entry, all files together (Apps Script limit is ~50 MB). */
  maxFileMB: 25,
};

/**
 * ── GALLERY ENTRIES ─────────────────────────────────────────────────────────
 * Entries submitted through the form appear in the gallery AUTOMATICALLY
 * (they are read live from your Google Sheet; see google-apps-script/README.md).
 * To hide an entry, set its Status in the Sheet to "Hidden". To give it a
 * badge, set Status to "Winner", "Runner-up" or "Featured".
 *
 * The list below is for extra entries you add by hand, stored in GitHub
 * (e.g. entries sent by email). These entries appear in the competition
 * exhibition and rotate on the Activities page:
 *   1. Save the approved entry image(s) in public/competition/entries/.
 *   2. Copy the example block below and fill in the entrant's details.
 *   3. Set `image` to asset('competition/entries/your-file.jpg') and make
 *      `category` one of: 'art', 'photo' or 'video'.
 *   4. Commit and push. The site updates automatically after deployment.
 *
 * Add real entries only after confirming permission to exhibit them.
 */
export const ENTRIES = [
  // {
  //   id: 'unique-entry-id',
  //   title: 'Entry title',
  //   author: 'Creator name (or approved display name)',
  //   location: 'Hunza, Pakistan',
  //   category: 'photo',
  //   image: asset('competition/entries/your-file.jpg'),
  //   // For a photo story, use images: [asset('competition/entries/one.jpg'), ...]
  //   description: 'A short description shared with permission from the creator.',
  //   // link: 'https://…', // optional video or related link
  //   // award: 'Featured', // optional gallery badge
  // },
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
    // The Glacier Atlas map itself is shown only on the Dashboard page.
    type: 'link',
    title: 'Glacier Atlas: explore the glaciers before you create',
    url: 'https://savethethirdpole/dashboard',
    caption: 'Our glacier dashboard with the interactive 3D map of the largest glaciers of the Karakoram.',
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
    url: 'https://github.com/Karakoram-Basecamp/savethethirdpole/tree/main/public/competition',
    caption: 'Posters, logos and the entry guide, free to download and share.',
  },
];
