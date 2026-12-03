/**
 * Site-wide configuration.
 * Edit this file to change organisation details, navigation and social links
 * without touching any component code.
 */

/** Image helper — picsum.photos placeholders with fixed IDs so they stay stable.
 *  Replace with your own photography (e.g. /images/batura.jpg) before launch. */
export const img = (id, w = 1600, h = 1000) => `https://picsum.photos/id/${id}/${w}/${h}`;

/** Resolves a file in /public against the deploy base path
 *  (e.g. "/save-the-third-pole/" on GitHub Pages project sites). */
export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

/** Logo shown in the navbar and used as favicon. Replace public/logo.svg
 *  (or point this at public/logo.png) to use the official logo. */
export const LOGO_SRC = asset('logo.png');

/**
 * ── HOME BACKGROUND SLIDESHOW ───────────────────────────────────────────────
 * The home page background slowly drifts and cross-fades between these
 * images and videos (about 7 seconds each). Add as many as you like.
 *
 * TO ADD AN IMAGE:
 *   1. Save it in public/images/hero/ (long edge ~2200 px, under 600 KB).
 *   2. Copy an image block below and change the file name, alt text and credit:
 *        {
 *          src: asset('images/hero/batura-glacier.jpg'),
 *          alt: 'Batura Glacier in Upper Hunza',
 *          credit: 'Batura Glacier · Photo: Your Name',
 *          creditHref: '',          // optional link for the credit
 *          position: '50% 35%',     // optional CSS background-position: x y
 *        },
 *
 * TO ADD A BACKGROUND VIDEO: save an MP4/WebM in public/videos/ and add
 *   { type: 'video', src: asset('videos/glacier-film.mp4'),
 *     poster: asset('images/hero/glacier-film-poster.jpg'),
 *     alt: 'Glacier film', position: '50% 50%' }
 * Videos play muted, looped and without controls while their slide is active.
 *
 * POSITION: use CSS x/y values such as 'center 30%' or '60% center'.
 * Increase the second value to show more of the lower part of an image.
 *   3. Save, commit and push; the site updates in about a minute.
 *
 * TO REMOVE A SLIDE: delete its block. Order here = order on screen.
 * Credits are shown in the corner; keep them for any Creative Commons photo.
 */
export const HERO_SLIDES = [
  {
    // Rakaposhi (7,788 m) — "Rakaposhi Mountain, GB.jpg" by Thealimir, CC BY-SA, via Wikimedia Commons.
    // To self-host: download it from the Commons page, save as public/images/hero/rakaposhi.jpg
    // and change src to asset('images/hero/rakaposhi.jpg').
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rakaposhi_Mountain,_GB.jpg?width=2400',
    alt: 'Rakaposhi, the snow-covered 7,788 m peak above the Nagar and Hunza valleys',
    credit: 'Rakaposhi · Photo: Thealimir, CC BY-SA, Wikimedia Commons',
    creditHref: 'https://commons.wikimedia.org/wiki/File:Rakaposhi_Mountain,_GB.jpg',
    position: 'center 30%',
  },
  {
    // PLACEHOLDER — replace with your own glacier photo, e.g. asset('images/hero/passu-glacier.jpg')
    src: asset('mountain.jpeg'),
    alt: 'Somewhere in the Hunza Valley',
    credit: 'karakorumbasecamp, CC BY-SA, via https://karakorumbasecamp.com/',
    creditHref: '',
    position: 'center 30%',
  },
  {
    // Background photo supplied by Karakoram Basecamp.
    src: asset('1000161877.jpg.jpeg'),
    alt: 'Mountain landscape photograph',
    credit: 'karakorumbasecamp, CC BY-SA, via https://karakorumbasecamp.com/',
    creditHref: '',
    position: 'center 50%',
  },
  {
    // Background photo supplied by Karakoram Basecamp.
    src: asset('1000223373.jpg.jpeg'),
    alt: 'Mountain landscape photograph',
    credit: 'karakorumbasecamp, CC BY-SA, via https://karakorumbasecamp.com/',
    creditHref: '',
    position: '58% center',
  },
  {
    // Background photo supplied by Karakoram Basecamp.
    src: asset('1000272628.jpg.jpeg'),
    alt: 'Mountain landscape photograph',
    credit: 'karakorumbasecamp, CC BY-SA, via https://karakorumbasecamp.com/',
    creditHref: '',
    position: 'center 50%',
  },
];

/** First slide, kept for code that expects a single hero photo. */
export const HERO_PHOTO = HERO_SLIDES[0];

/** Page-specific background slides for the shared inner-page hero. */
export const PAGE_HERO_SLIDES = {
  about: [
    { src: asset('1000223373.jpg.jpeg'), alt: 'Wide view across the Karakoram mountains', position: 'center 55%' },
    { src: asset('activity/photo_5803422714906218832_x.jpg'), alt: 'Community members gathered in a mountain valley', position: 'center 40%' },
    { src: asset('1000161877.jpg.jpeg'), alt: 'Snow-covered peaks above a high mountain valley', position: 'center 55%' },
  ],
  activities: [
    { src: asset('activity/hunza_run.jpeg'), alt: 'Runners at the Hunza Marathon beneath the Karakoram mountains', position: 'center 65%' },
    { src: asset('activity/helsinki.jpg'), alt: 'A Save The Third Pole runner at an international race', position: 'center 45%' },
    { src: asset('activity/murku.jpeg'), alt: 'Runners gathered at the Murku 10K in Hunza', position: 'center 60%' },
  ],
  contact: [
    { src: asset('1000272628.jpg.jpeg'), alt: 'A glacier valley in the Karakoram', position: 'center 45%' },
    { src: asset('activity/ind_3.jpeg'), alt: 'A ritual offering poured into a mountain stream', position: 'center 45%' },
    { src: asset('1000161877.jpg.jpeg'), alt: 'Snow-covered mountains above a high mountain valley', position: 'center 55%' },
  ],
  dashboard: [
    { src: asset('1000272628.jpg.jpeg'), alt: 'A glacier valley in the Karakoram', position: 'center 45%' },
    { src: asset('activity/5-Glacier-has-started-grow-.jpg'), alt: 'A small glacier forming among high mountain rocks', position: 'center 50%' },
    { src: asset('1000161877.jpg.jpeg'), alt: 'Snow-covered peaks and glacier ice', position: 'center 55%' },
  ],
  competition: [
    { src: asset('1000161877.jpg.jpeg'), alt: 'Snow-covered mountains and flowering alpine branches', position: 'center 55%' },
    { src: asset('1000272628.jpg.jpeg'), alt: 'A glacier valley in the Karakoram', position: 'center 45%' },
    { src: asset('activity/photo_5803422714906218833_x.jpg'), alt: 'Community members working beside a mountain stream', position: 'center 45%' },
  ],
  vision: [
    { src: asset('1000223373.jpg.jpeg'), alt: 'Wide view across the Karakoram mountains', position: 'center 55%' },
    { src: asset('1000161877.jpg.jpeg'), alt: 'Snow-covered peaks above a high mountain valley', position: 'center 55%' },
    { src: asset('mountain.jpeg'), alt: 'A snow-covered mountain above a valley', position: 'center 50%' },
  ],
  notFound: [
    { src: asset('1000223373.jpg.jpeg'), alt: 'Mountain ranges across the Karakoram', position: 'center 55%' },
    { src: asset('mountain.jpeg'), alt: 'A trail through high mountains', position: 'center 50%' },
    { src: asset('1000272628.jpg.jpeg'), alt: 'A glacier valley in the Karakoram', position: 'center 45%' },
  ],
};

/**
 * ── MEDIA LINKS ─────────────────────────────────────────────────────────────
 * Change the links here; the Dashboard and the home-page slider update.
 *
 * glacierMap.url  The Glacier Atlas web map (embedded live).
 * videos          Add any number of films; paste a YouTube or Vimeo link, e.g.
 *                   'https://www.youtube.com/watch?v=XXXXXXXXXXX'
 *                   'https://youtu.be/XXXXXXXXXXX'
 *                   'https://vimeo.com/123456789'
 *                 or a video file you put in public/videos/, e.g.
 *                   asset('videos/glaciers.mp4')
 *                 Leave url '' and that video is hidden from the home gallery.
 */
export const MEDIA = {
  glacierMap: {
    url: 'https://karakoram-basecamp.github.io/Glacier-Web-Map/',
    title: 'Glacier Atlas: the ten largest glaciers of the Third Pole',
    caption: 'Explore Baltoro, Biafo, Hispar and seven more glaciers in 3D, using outlines from the Randolph Glacier Inventory.',
  },
  videos: [
    {
      url: '', // Paste a YouTube/Vimeo link or asset('videos/film.mp4')
      title: 'Save The Third Pole: why the glaciers matter',
      caption: 'Our short film from the Karakoram.',
      poster: '', // Optional cover image for .mp4 files, e.g. asset('videos/poster.jpg')
    },
  ],
};

/** Turns any YouTube/Vimeo link into its embeddable URL. Returns null for
 *  direct video files (.mp4/.webm), which are played with <video> instead. */
export function toEmbedUrl(url) {
  if (!url || /\.(mp4|webm|mov)(\?|$)/i.test(url)) return null;
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url; // already an embed URL
}

export const ORG = {
  name: 'Save The Third Pole',
  legalName: 'SAVE THE THIRD POLE – Verein zum Schutz des Dritten Pols',
  tagline: 'Protecting the glaciers of the Hindu Kush–Karakoram–Himalaya',
  // TODO: replace with the association's real contact details before launch.
  email: 'info@savethethirdpole.org',
  city: 'Salzburg, Austria',
  fieldBase: 'The Third Pole',
  founded: 2026,
  mapQuery: 'Salzburg, Austria',
};

/**
 * Primary navigation. `hash` scrolls smoothly to a section on the target page
 * (the Team section lives on the Vision page).
 */
export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About us', to: '/about', submenu: 'about' }, // dropdown: vision, mission, team (see data/navigation.js)
  { label: 'Activities', to: '/activities', submenu: 'activities' }, // dropdown: one entry per activity
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Competition', to: '/competition', badge: 'New' }, // remove `badge` when the competition ends
  // Our news platform (replaces the former Blog); opens in a new tab
  { label: 'KarakoramBaseCamp', href: 'https://karakorumbasecamp.com/', external: true },
  { label: 'Contact', to: '/contact' },
];

/** Social profiles — replace the generic platform URLs with your own handles. */
export const SOCIAL_LINKS = [
  { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/savethethirdpole/' },
  { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/people/Save-The-Third-Pole/61596734744094/' },
  { label: 'YouTube', icon: 'youtube', href: 'https://www.youtube.com/@SaveTheThirdPole' },
  // { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/company/savethethirdpole/' },
  // { label: 'X', icon: 'x', href: 'https://x.com/savethethirdpole/' },
];
