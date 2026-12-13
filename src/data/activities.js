/**
 * ── ACTIVITIES PAGE ─────────────────────────────────────────────────────────
 * Edit this file to update the Activities page.
 *
 * STREAMS     the kinds of work we do (from our mission)
 * ACTIVITIES  dated activities, newest first. Add a block for each new event:
 *               {
 *                 date: 'March 2027',            // free text; omit if unknown
 *                 title: 'Glacier walk in Passu',
 *                 type: 'Mountain sports',        // a STREAMS title, or any label
 *                 place: 'Gojal, Gilgit-Baltistan',
 *                 text: 'One or two sentences.',
 *                 link: '/competition' or 'https://…', // optional
 *                 linkLabel: 'Read more',              // optional
 *                 image: asset('activity/passu-walk.jpg'), // cover photo, optional
 *                 highlight: true,  // also show it on the Home page
 *                 slug: 'passu-glacier-walk', // its page: /activities/passu-glacier-walk
 *                 gallery: [         // photos on its page (placeholders until added)
 *                   { src: asset('activity/passu-1.jpg'), caption: 'Setting off from Passu' },
 *                 ],
 *               },
 *             Each activity gets its own page (and an entry in the Activities
 *             menu) with its details and a photo gallery.
 *             Photos: save them in public/activity/ (landscape,
 *             about 1200 px wide). Until a photo is added, a placeholder shows.
 * INSTAGRAM   accounts shown with their latest posts (profile embeds). To show
 *             particular posts instead, add their links to `posts`, e.g.
 *             'https://www.instagram.com/p/DAbC123xyz/'.
 */

import { asset } from './site.js';

export const STREAMS = [
  {
    title: 'Mountain sports',
    icon: 'mountain',
    text: 'Climbing, trekking, running and skiing as a voice for the mountains.',
  },
  {
    title: 'Conferences and workshops',
    icon: 'users',
    text: 'Talks and screenings that bring communities and researchers together.',
  },
  {
    title: 'Field documentation and open data',
    icon: 'trend',
    text: 'Recording change in the field and sharing it as open data.',
  },
  {
    title: 'Indigenous knowledge',
    icon: 'book',
    text: 'Keeping glacier grafting, ritual irrigation and mountain stories alive.',
  },
  {
    title: 'Advocacy',
    icon: 'megaphone',
    text: 'Speaking for mountain communities at climate forums.',
  },
  {
    title: 'Storytelling and social media',
    icon: 'instagram',
    text: 'News and voices from the Karakoram, with KarakoramBaseCamp.',
  },
];

export const ACTIVITIES = [
  {
    date: '15 November – 11 December 2026',
    slug: 'vanishing-ice-rising-voices',
    title: 'Vanishing Ice, Rising Voices',
    gallery: [], // add { src: asset('images/activities/…jpg'), caption: '…' }
    type: 'Competition',
    place: 'Online, open worldwide',
    text: 'The international creative competition has closed. Explore selected art, photography and video entries in the online exhibition.',
    link: '/competition',
    linkLabel: 'View the exhibition',
    image: asset('public/compeitition.jpeg'), // e.g. asset('images/activities/competition.jpg')
    highlight: true,
  },
  {
    date: '15 December 2026',
    slug: 'international-mountain-day',
    title: 'International Mountain Day',
    gallery: [], // add { src: asset('images/activities/…jpg'), caption: '…' }
    type: 'Event',
    place: 'Online',
    text: 'Winners will be announced, with selected entries featured in the online exhibition.',
    link: '/competition',
    linkLabel: 'View the exhibition',
    image: '',
  },
  {
    date: '2026',
    slug: 'glacier-atlas',
    title: 'Glacier Atlas',
    gallery: [], // add { src: asset('images/activities/…jpg'), caption: '…' }
    type: 'Open data',
    place: 'Karakoram',
    text: 'An interactive 3D map of the ten largest glaciers of the Karakoram.',
    link: '/dashboard',
    linkLabel: 'Open the glacier dashboard',
    image: '',
    highlight: true,
  },
  {
    date: 'In progress',
    slug: 'open-data-catalogue',
    title: 'Open data catalogue',
    gallery: [], // add { src: asset('images/activities/…jpg'), caption: '…' }
    type: 'Open data',
    place: 'Hindu Kush, Karakoram, Himalaya',
    text: 'Glacier, river and community data for researchers, policymakers and communities.',
    image: '',
    highlight: true,
  },
  {
    date: '2025–2026',
    slug: 'running-for-the-third-pole-international',
    title: 'Running for the Third Pole: international races',
    type: 'Mountain sports',
    place: 'Helsinki, Vienna and Salzburg',
    text: 'We supported athletes from Gilgit-Baltistan to run under the Save The Third Pole banner in international races.',
    body: ['Athletes carried the message of the melting mountains to European audiences at races in Helsinki (2025), Vienna (2026) and the Salzburg Trail Run (2026).'],
    image: asset('activity/helsinki.jpg'),
    gallery: [
      { src: asset('activity/salzburg_run.jpeg'), caption: 'Salomon Geisberg Trail Running, Salzburg, 2026.' },
      { src: asset('activity/helsinki.jpg'), caption: 'Helsinki City Marathon, 2025.' },
    ],
    highlight: true,
  },
  {
    date: '2026',
    slug: 'running-for-the-third-pole-at-home',
    title: 'Running for the Third Pole: races at home',
    type: 'Mountain sports',
    place: 'Skardu and Hunza, Gilgit-Baltistan',
    text: 'We supported local athletes at the Sarfaranga National Marathon in Skardu and at the Passu race in Hunza.',
    image: asset('activity/hunza_run.jpeg'),
    gallery: [
      { src: asset('activity/hunza_run.jpeg'), caption: 'The first Hunza Marathon Race.' },
    ],
    highlight: true,
  },
  {
    slug: 'hunza-high-altitude-trail-run',
    title: 'First high-altitude trail run in Hunza',
    type: 'Mountain sports',
    place: 'Hunza, Gilgit-Baltistan',
    text: 'We organised Hunza’s first-ever high-altitude trail run, dedicated to glaciers and water.',
    image: asset('activity/murku.jpeg'),
    gallery: [
      { src: asset('activity/murku.jpeg'), caption: 'Participants at the Murku 10K in Hunza.' },
      { src: asset('activity/murku_1.jpeg'), caption: 'The Murku 10K awards ceremony.' },
    ],
    highlight: true,
  },
  {
    slug: 'hunza-premier-league-trophy',
    title: 'Hunza Premier League trophy',
    type: 'Community event',
    place: 'Hunza, Gilgit-Baltistan',
    text: 'We sponsored the Save The Third Pole theme at the Hunza Premier League. The winners’ trophy was designed to symbolise the melting Third Pole.',
    gallery: [],
  },
  {
    slug: 'cleaning-spantik-peak',
    title: 'Cleaning Spantik Peak',
    type: 'Mountain conservation',
    place: 'Spantik Peak, Karakoram',
    text: 'We supported Zuhaib Miandad in his high-altitude clean-up campaign on Spantik Peak.',
    image: asset('activity/spantik_leila1.jpeg'),
    gallery: [
      { src: asset('activity/spantik_leila1.jpeg'), caption: 'Carrying materials on Spantik Peak.' },
      { src: asset('activity/spantik_leila2.jpeg'), caption: 'Climbing with purpose on Spantik.' },
    ],
  },
  {
    slug: 'glaciers-and-mountains-art-competition',
    title: 'Art competition',
    type: 'Arts and culture',
    text: 'We launched an art competition on the theme of glaciers and mountains, inviting young artists to show what these landscapes mean to them.',
    gallery: [],
  },
  {
    date: '30 November 2023',
    slug: 'holy-mountains-salzburg',
    title: 'Holy Mountains event, Salzburg',
    type: 'Talk',
    place: 'Afro-Asiatic Institute, Salzburg, Austria',
    text: 'We presented “Holy Mountains” on indigenous knowledge and climate change.',
    image: asset('activity/ind.jpeg'),
    gallery: [
      { src: asset('activity/ind.jpeg'), caption: 'Community work in a mountain valley.' },
      { src: asset('activity/ind1.jpeg'), caption: 'Local knowledge shared in the Karakoram.' },
      { src: asset('activity/ind_2.jpeg'), caption: 'Mountain livelihoods and traditions.' },
      { src: asset('activity/ind_3.jpeg'), caption: 'Water practices in a high mountain valley.' },
    ],
  },
];

/** Finds an activity by its slug (used by the activity pages). */
export const findActivity = (slug) => ACTIVITIES.find((a) => a.slug === slug);

export const INSTAGRAM = [
  {
    handle: 'savethethirdpole',
    name: 'Save The Third Pole',
    text: 'Our campaign: glaciers, mountain communities and calls to action.',
    posts: [],
  },
  {
    handle: 'karakorambasecamp',
    name: 'KarakoramBaseCamp',
    text: 'Mountaineering heritage, news and climate stories from the Karakoram.',
    posts: [],
  },
];
