import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SideSection from '../components/SideSection.jsx';
import InstagramEmbed from '../components/InstagramEmbed.jsx';
import Icon from '../components/Icon.jsx';
import PhotoPlaceholder from '../components/PhotoPlaceholder.jsx';
import { PAGE_HERO_SLIDES } from '../data/site.js';
import { ACTIVITIES, INSTAGRAM, STREAMS } from '../data/activities.js';
import { COMPETITION, ENTRIES as COMPETITION_ENTRIES } from '../data/competition.js';
import EntryDialog from '../components/EntryDialog.jsx';
import { useLiveEntries } from '../hooks/useLiveEntries.js';
import styles from './Activities.module.css';

const FEATURED_ENTRY_COUNT = 3;
const ENTRY_ROTATION_MS = 20000;

/** Returns a random selection without mutating the source entries. */
function chooseEntries(entries) {
  const shuffled = [...entries];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, FEATURED_ENTRY_COUNT);
}

const categoryLabel = (id) => COMPETITION.categories.find((category) => category.id === id)?.label ?? 'Entry';

/** Internal links use the router; anything starting with http opens a new tab. */
function ActivityLink({ to, label = 'Read more' }) {
  if (!to) return null;
  const content = (
    <>
      {label} <Icon name="arrow-right" size={15} />
    </>
  );
  return to.startsWith('http') ? (
    <a className={styles.more} href={to} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <Link className={styles.more} to={to}>
      {content}
    </Link>
  );
}

/** A rotating sample of pictured entries from the competition exhibition. */
function ExhibitionHighlights() {
  const live = useLiveEntries();
  const availableEntries = useMemo(() => {
    const seen = new Set();
    return [...live.entries, ...COMPETITION_ENTRIES].filter((entry) => {
      if ((!entry.image && !entry.images?.some(Boolean)) || seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    });
  }, [live.entries]);
  const [entries, setEntries] = useState([]);
  const [open, setOpen] = useState(null);
  const closeEntry = useCallback(() => setOpen(null), []);

  useEffect(() => {
    setEntries(chooseEntries(availableEntries));
  }, [availableEntries]);

  useEffect(() => {
    if (availableEntries.length <= FEATURED_ENTRY_COUNT) return undefined;
    const timer = window.setInterval(() => setEntries(chooseEntries(availableEntries)), ENTRY_ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [availableEntries]);

  if (!COMPETITION.exhibitionOnly) return null;

  return (
    <SideSection
      id="exhibition-title"
      anchor="exhibition"
      eyebrow="Competition exhibition"
      title="Voices from the mountains"
      intro={`A rotating selection of pictured entries from the ${COMPETITION.title} exhibition.`}
      spacing="tight"
    >
      {entries.length ? (
        <div className={styles.entryGrid}>
          {entries.map((entry) => (
            <Reveal key={entry.id}>
              <button type="button" className={styles.entryCard} onClick={() => setOpen(entry)}>
                <PhotoPlaceholder src={entry.image || entry.images?.[0]} alt={entry.title} ratio="4 / 3" label="Entry artwork" />
                <span className={styles.type}>{categoryLabel(entry.category)}</span>
                <h3>{entry.title}</h3>
                <p>{entry.author}{entry.location && ` · ${entry.location}`}</p>
              </button>
            </Reveal>
          ))}
        </div>
      ) : (
        <p>{live.status === 'loading' ? 'Loading exhibition pictures…' : 'Exhibition pictures will appear here when available.'}</p>
      )}
      <Link className={styles.more} to="/competition#entries">
        View the full exhibition <Icon name="arrow-right" size={15} />
      </Link>
      <EntryDialog entry={open} categoryLabel={open ? categoryLabel(open.category) : ''} onClose={closeEntry} />
    </SideSection>
  );
}

/**
 * Activities page — what we do, what's on, and our Instagram accounts.
 * Content lives in src/data/activities.js.
 */
export default function Activities() {
  return (
    <>

    {/* Tab bar for the Activities pages */}
      <Hero
        size="page"
        images={PAGE_HERO_SLIDES.activities}
        eyebrow="Activities"
        title="From the mountains to the forums"
        subtitle="How we turn love for the mountains into action."
      />

      {/* How we work ------------------------------------------------------- */}
      <SideSection id="streams-title" eyebrow="How we work" title="What we do" >
        <ul className={styles.streams}>
          {STREAMS.map((s, i) => (
            <Reveal as="li" key={s.title} delay={(i % 2) * 90} className={styles.stream}>
              <Icon name={s.icon} size={22} />
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </SideSection>

      <ExhibitionHighlights />

      {/* Timeline ------------------------------------------------------------ */}
      <SideSection id="activities-title" eyebrow="Our work" title="Our activities so far" spacing="tight">
        <ol className={styles.timeline}>
          {ACTIVITIES.map((a, i) => (
            <Reveal as="li" key={a.title} delay={i * 70} className={styles.item}>
              {/* Photo and title open the activity's own page with its gallery */}
              <Link to={`/activities/${a.slug}`} className={styles.photoLink} aria-hidden="true" tabIndex={-1}>
                <PhotoPlaceholder src={a.image} alt={a.title} ratio="4 / 3" />
              </Link>
              <div className={styles.what}>
                <span className={styles.type}>
                  {a.type}
                  {a.date && <> · {a.date}</>}
                </span>
                <h3>
                  <Link to={`/activities/${a.slug}`} className={styles.titleLink}>
                    {a.title}
                  </Link>
                </h3>
                <p>{a.text}</p>
                {a.place && (
                  <p className={styles.place}>
                    <Icon name="pin" size={13} /> {a.place}
                  </p>
                )}
                <div className={styles.links}>
                  <Link className={styles.more} to={`/activities/${a.slug}`}>
                    Details and photos <Icon name="arrow-right" size={15} />
                  </Link>
                  <ActivityLink to={a.link} label={a.linkLabel} />
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </SideSection>

      {/* Instagram ----------------------------------------------------------- */}
      <SideSection
        id="instagram-title"
        eyebrow="Follow us"
        title="On Instagram"
        intro="The latest from Save The Third Pole and our partner platform KarakoramBaseCamp."
      >
        <div className={styles.insta}>
          {INSTAGRAM.map((acc) => (
            <InstagramEmbed key={acc.handle} {...acc} />
          ))}
        </div>
      </SideSection>
    </>
  );
}
