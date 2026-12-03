import { asset } from './site.js';

/**
 * ── HOME PAGE CONTENT ───────────────────────────────────────────────────────
 * Text for the Home page: what and where the Third Pole is, why it matters,
 * why we exist, our mission, the Holy Mountains and our vision.
 *
 * Numbers in `cite: [...]` refer to SOURCES at the bottom of this file and
 * appear as [1], [2] … on the page, linked to the source list.
 * Figures were checked against these sources in November 2026.
 */

/** Key figures in the "What is the Third Pole?" section. */
export const THIRD_POLE_FACTS = [
  { value: '63,700+', label: 'glaciers', cite: [1] },
  { value: '8', label: 'countries', cite: [1] },
  { value: '≈ 2 billion', label: 'people rely on its water', cite: [1] },
  { value: '268 million', label: 'live in the Indus basin', cite: [2] },
];

/** One short paragraph for "What is the Third Pole?" (citations added on the page). */
export const WHAT_TEXT =
  'The Hindu Kush, Karakoram, Pamir and Himalaya (HKH), known as the Third Pole, hold more ice than anywhere on Earth outside the Arctic and Antarctica: over 60,000 glaciers storing close to 6,000 km³ of ice. Their snow and ice feed ten major rivers, including the Indus, sustaining nearly two billion people.';

/** "Where is the Third Pole?" details beside the map. */
export const WHERE_DETAILS = [
  { term: 'Ranges', text: 'Hindu Kush, Karakoram, Pamir, Himalaya' },
  { term: 'Countries', text: 'Afghanistan, Bangladesh, Bhutan, China, India, Myanmar, Nepal and Pakistan', cite: [1] },
  { term: 'Our home', text: 'Gilgit-Baltistan lies at the heart of the Karakoram' },
  { term: 'Rivers', text: 'Ten major rivers, including the Indus, sustain nearly two billion people; the Indus basin alone is home to more than 250 million.', cite: [2] },
];

/** "A water tower in rapid decline": recent findings. */
export const DECLINE = [
  { title: 'Snow is vanishing', text: 'Snow persistence in winter 2025–26 was 27% below normal—a record low and the fourth below-average year in a row. The Indus is among the western basins flagged for water-management concern.', cite: [3] },
  { title: 'Glaciers are shrinking faster', text: 'Every monitored High Mountain Asia glacier lost mass in 2025. Asia is warming roughly twice as fast as in 1961–1990, and ice loss in the HKH has doubled since 2000.', cite: [4, 5] },
  { title: 'The future depends on our choices', text: 'By 2100, ICIMOD projects a loss of 30–50% of glacier volume at 1.5–2°C of warming, rising to 55–80% at 4°C. The risk from glacial lake outburst floods could triple.', cite: [6] },
  { title: 'People are already paying the price', text: 'Monsoon floods in Pakistan in 2025 killed more than 1,000 people and left over 3 million in need of help.', cite: [4] },
];

export const MOMENTUM = {
  text: 'The UN declared 2025 the International Year of Glaciers’ Preservation and opened the Decade of Action for Cryospheric Sciences (2025–2034). The world is starting to listen. The voices of mountain people must be heard too.',
  cite: [8, 9],
};

/** Short version for the Home page. */
export const WHO_WE_ARE_SHORT =
  'A forum of indigenous activists from Gilgit-Baltistan, bringing ancestral knowledge of the mountains together with today’s science.';

export const WHY_DIFFERENT =
  'We do not speak about the Third Pole from a distance. We are a forum of indigenous activists rooted in the Hindu Kush, Karakoram and Himalaya of Gilgit-Baltistan, and we live with climate change every day: in shrinking glaciers, failing snow, sudden floods and changing harvests. Our strength is that we bring together what our ancestors learned from the mountains over centuries with what science measures today, so the solutions we advocate are grounded in both lived experience and evidence.';

export const MISSION_INTRO =
  'Save The Third Pole raises awareness and calls for action to protect the glaciers, rivers, ecosystems and mountain communities of the Hindu Kush, Karakoram, Pamir and Himalaya. As a forum with indigenous roots in Gilgit-Baltistan, we:';

/** Mission galleries accept image entries ({ type, src, alt }) and video entries ({ type, src, poster, title }). */
export const MISSION = [
  { verb: 'Inspire', gallery: [
    { type: 'image', src: asset('activity/hunza_run.jpeg'), alt: 'Runners at the Hunza Marathon beneath the Karakoram mountains' },
  ], text: 'We bring people together through mountain sports, conferences, workshops and social media, turning climbing, trekking and skiing into a voice for the mountains.' },
  { verb: 'Document', gallery: [
    { type: 'image', src: asset('1000161877.jpg.jpeg'), alt: 'A glacier-filled valley in the Karakoram' },
  ], text: 'We record change in glaciers, rivers, biodiversity and mountain livelihoods through fieldwork and partner data. We support interdisciplinary research across glaciology, hydrology, ecology, social science and indigenous knowledge, and are building an open data catalogue so communities, researchers and policymakers can find the evidence and use it.' },
  { verb: 'Preserve', gallery: [
    { type: 'image', src: asset('activity/photo_5803327594265514292_y.jpg'), alt: 'Prayer flags above a mountain river valley' },
  ], text: 'We preserve indigenous knowledge and sacred traditions—including glacier grafting, ritual irrigation and the protection of sacred junipers—which carry an ethic of respect, harmony and restraint.' },
  { verb: 'Advocate', gallery: [
    { type: 'image', src: asset('activity/helsinki.jpg'), alt: 'A Save The Third Pole runner representing the mountains at an international race' },
  ], text: 'At international climate forums, we call for water security in the Indus and beyond, protection from glacial lake outburst floods and other disasters, and recognition of mountain communities as custodians of their environment.' },
];

/** "Save the Holy Mountains" section (from the internal brief). */
export const HOLY_MOUNTAINS = {
  title: 'Save the Holy Mountains',
  intro: 'In the Hindu Kush, Karakoram and Himalaya, mountains are sacred. Ancient customs carry an ethic of respect, harmony and restraint that the climate crisis needs.',
  practices: [
    { name: 'Glacier grafting', image: asset('activity/5-Glacier-has-started-grow-.jpg'), imageAlt: 'A glacier being grafted', text: 'Merging black and white glaciers to grow new ice.', cite: [10] },
    { name: 'Ritual irrigation', image: asset('activity/ind_3.jpeg'), imageAlt: 'A ritual offering poured into a mountain stream', text: 'Rajaki and Il Khudai ceremonies honour shared water.' },
    { name: 'Sacred junipers', text: 'Trees protected as part of a climate-aware way of life.' },
  ],
  videos: [
    { title: 'Prayer flags in the mountain wind', src: asset('activity/document_5803327593805520995.mp4'), poster: asset('activity/photo_5803327594265514293_y.jpg') },
    { title: 'A trail beside a sacred mountain cairn', src: asset('activity/document_5803327593805520996.mp4'), poster: asset('activity/photo_5803327594265514294_w.jpg') },
  ],
  closing: 'Mass tourism and modernisation threaten this knowledge. We work to revive it and bring it into today’s policies.',
};

export const VISION =
  'Living glaciers, flowing rivers and thriving mountain communities across the Third Pole. We see a future where the Holy Mountains are respected as sacred, where indigenous wisdom and open, interdisciplinary science guide policy together, and where the people who have protected these landscapes for generations share in their care and their future.';

/** Sources, numbered as cited above. */
export const SOURCES = [
  { n: 1, text: 'ICIMOD, World Day for Glaciers: glaciers of the Hindu Kush Himalaya (2020 inventory).', url: 'https://www.icimod.org/world-glacier-water-meteorology-days/' },
  { n: 2, text: 'ICIMOD, Indus Basin Initiative.', url: 'https://www.icimod.org/initiative/indus-basin-initiative' },
  { n: 3, text: 'ICIMOD, HKH Snow Update 2026 (press release, 24 April 2026).', url: 'https://www.icimod.org/press-release/hindu-kush-himalaya-snowpack-crashes-to-record-low-for-fourth-straight-year-water-shortages-imminent/' },
  { n: 4, text: 'WMO, State of the Climate in Asia 2025 (June 2026).', url: 'https://wmo.int/news/media-centre/extreme-heat-and-rainfall-glacier-loss-and-record-ocean-heat-impact-asia-2025' },
  { n: 5, text: 'ICIMOD, “Hindu Kush Himalaya glaciers losing ice at double the rate since 2000” (March 2026).', url: 'https://www.icimod.org/press-release/hindu-kush-himalaya-glaciers-losing-ice-at-double-the-rate-since-2000-new-icimod-report-confirm/' },
  { n: 6, text: 'ICIMOD, Water, Ice, Society and Ecosystems in the Hindu Kush Himalaya (HI-WISE), press release (June 2023).', url: 'https://www.icimod.org/press-release/landmark-report-on-impacts-of-disappearing-snow-and-ice-in-the-hindu-kush-himalaya-current-emissions-path-threatens-two-billion-people-and-is-accelerating-species-extinction/' },
  { n: 7, text: 'Al Jazeera, “Himalayan glaciers may lose 75 percent of ice by 2100: Report” (on ICIMOD HI-WISE, June 2023).', url: 'https://www.aljazeera.com/news/2023/6/20/himalayan-glaciers-may-lose-75-percent-of-ice-by-2100-report' },
  { n: 8, text: 'United Nations, “Climate emergency: 2025 declared International Year of Glaciers’ Preservation”.', url: 'https://www.un.org/sustainabledevelopment/blog/2025/01/climate-emergency-2025-declared-international-year-of-glaciers' },
  { n: 9, text: 'UN General Assembly resolution A/RES/78/321, Decade of Action for Cryospheric Sciences, 2025–2034.', url: 'https://digitallibrary.un.org/record/4060788' },
  { n: 10, text: 'Dialogue Earth, “The glacier marriages in Pakistan’s high Himalayas”.', url: 'https://dialogue.earth/en/water/the-glacier-marriages-in-pakistans-high-himalayas/' },
  { n: 11, text: 'Wikipedia, “Gangkhar Puensum” (Bhutan’s climbing bans of 1994 and 2003).', url: 'https://en.wikipedia.org/wiki/Gangkhar_Puensum' },
];
