import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SideSection from '../components/SideSection.jsx';
import EmbedFrame from '../components/EmbedFrame.jsx';
import ThirdPoleMap from '../components/ThirdPoleMap.jsx';
import { AspectRose, ElevationChart, GLACIERS, GlacierMap } from '../components/GlacierMap.jsx';
import Icon from '../components/Icon.jsx';
import { MEDIA, PAGE_HERO_SLIDES } from '../data/site.js';
import styles from './Dashboard.module.css';

/** Randolph Glacier Inventory references (NSIDC recommended citation). */
const RGI_LINKS = [
  { label: 'RGI 7.0 dataset at the National Snow and Ice Data Center (NSIDC)', url: 'https://nsidc.org/data/nsidc-0770/versions/7' },
  { label: 'Randolph Glacier Inventory on GLIMS', url: 'https://www.glims.org/RGI' },
  { label: 'RGI 7.0 user guide (PDF)', url: 'https://zenodo.org/records/8362857/files/rgi_v7.0_user_guide_v1.0.pdf' },
];

const TOTAL_AREA = GLACIERS.reduce((sum, g) => sum + g.area, 0);
const HIGHEST = GLACIERS.reduce((a, b) => (b.maxEle > a.maxEle ? b : a));
const LOWEST = GLACIERS.reduce((a, b) => (b.minEle < a.minEle ? b : a));

/**
 * Dashboard — the glacier map dashboard. The Glacier Atlas web map lives
 * only here, with maps and charts of the ten largest Karakoram glaciers
 * and the Randolph Glacier Inventory as the reference dataset.
 */
export default function Dashboard() {
  return (
    <>
      <Hero
        size="page"
        images={PAGE_HERO_SLIDES.dashboard}
        eyebrow="Glacier dashboard"
        title="The great glaciers of the Karakoram"
        subtitle="Maps and figures for the ten largest glaciers at the heart of the Third Pole, from our Glacier Atlas."
      />

      {/* Headline figures ------------------------------------------------- */}
      <section className="section section--tight" aria-label="Headline figures">
        <div className="container">
          <dl className={styles.headline}>
            <div>
              <dt>Glaciers mapped</dt>
              <dd>{GLACIERS.length}</dd>
            </div>
            <div>
              <dt>Ice-covered area</dt>
              <dd>{Math.round(TOTAL_AREA).toLocaleString('en-US')} km²</dd>
            </div>
            <div>
              <dt>Largest</dt>
              <dd>
                {GLACIERS[0].name} · {GLACIERS[0].area.toFixed(0)} km²
              </dd>
            </div>
            <div>
              <dt>Highest point</dt>
              <dd>
                {HIGHEST.maxEle.toLocaleString('en-US')} m · {HIGHEST.name}
              </dd>
            </div>
            <div>
              <dt>Lowest snout</dt>
              <dd>
                {LOWEST.minEle.toLocaleString('en-US')} m · {LOWEST.name}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Glacier Atlas -------------------------------------------------------- */}
      <SideSection
        id="atlas-title"
        eyebrow="Map 1 · Interactive"
        title="Glacier Atlas"
        intro="Explore the glaciers in 3D. Click a glacier to inspect it; hold Ctrl and drag to tilt the view."
        spacing="tight"
      >
        <Reveal>
          <EmbedFrame src={MEDIA.glacierMap.url} title={MEDIA.glacierMap.title} openHref={MEDIA.glacierMap.url} openLabel="Open full screen" icon="pin" className={styles.atlas} />
        </Reveal>
        <p className={styles.note}>{MEDIA.glacierMap.caption}</p>
      </SideSection>

      {/* Outline map with metrics --------------------------------------------- */}
      <SideSection
        id="glaciers-title"
        eyebrow="Map 2 · Compare"
        title="The ten largest glaciers"
        intro="Colour the outlines by size, elevation or steepness, and click a glacier or a bar to see its figures."
        spacing="tight"
      >
        <Reveal>
          <GlacierMap />
        </Reveal>
      </SideSection>

      {/* Locator ---------------------------------------------------------------- */}
      <SideSection
        id="locator-title"
        eyebrow="Map 3 · Context"
        title="Where they lie"
        intro="All ten glaciers sit in the central Karakoram of Gilgit-Baltistan, the western heart of the Third Pole."
        spacing="tight"
      >
        <Reveal>
          <ThirdPoleMap focus={{ west: 73.4, east: 77.0, south: 35.3, north: 37.0, label: 'Glaciers on this page' }} />
        </Reveal>
      </SideSection>

      {/* Aspect ----------------------------------------------------------------- */}
      <SideSection
        id="aspect-title"
        eyebrow="Map 4 · Orientation"
        title="Which way they face"
        intro="Each spoke points in the mean direction a glacier faces; longer spokes are larger glaciers. Aspect shapes how much sun the ice receives."
        spacing="tight"
      >
        <Reveal>
          <AspectRose />
        </Reveal>
      </SideSection>

      {/* Elevation ---------------------------------------------------------------- */}
      <SideSection
        id="elevation-title"
        eyebrow="Profile"
        title="From snout to summit"
        intro="The lowest and highest points of each glacier, with its mean elevation. Low-lying tongues are the first to feel warming."
        spacing="tight"
      >
        <Reveal>
          <ElevationChart />
        </Reveal>
      </SideSection>

      {/* Data source -------------------------------------------------------------- */}
      <SideSection id="rgi-title" eyebrow="Data source" title="Randolph Glacier Inventory" spacing="tight">
        <Reveal className={styles.rgi}>
          <p>
            The Glacier Atlas uses glacier outlines from the <strong>Randolph Glacier Inventory (RGI)</strong>, a global inventory of glacier outlines outside the
            Greenland and Antarctic ice sheets, with one outline per glacier from around the year 2000, plus attributes such as area, elevation, slope and aspect.
            Figures on this page come from the Atlas data; outlines are simplified for display.
          </p>
          <p className={styles.citation}>
            RGI Consortium (2023). <em>Randolph Glacier Inventory – A Dataset of Global Glacier Outlines, Version 7.</em> NASA National Snow and Ice Data Center
            Distributed Active Archive Center, Boulder, Colorado, USA.{' '}
            <a href="https://doi.org/10.5067/F6JMOVY5NAVZ" target="_blank" rel="noopener noreferrer">
              doi:10.5067/F6JMOVY5NAVZ
            </a>
          </p>
          <ul className={styles.links}>
            {RGI_LINKS.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  <Icon name="link" size={15} /> {l.label}
                </a>
              </li>
            ))}
            <li>
              <a href="https://github.com/Karakoram-Basecamp/Glacier-Web-Map" target="_blank" rel="noopener noreferrer">
                <Icon name="link" size={15} /> Glacier Atlas data and code on GitHub
              </a>
            </li>
          </ul>
        </Reveal>
      </SideSection>
    </>
  );
}
