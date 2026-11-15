import { useCallback, useMemo, useState } from 'react';
import { useLiveEntries } from '../hooks/useLiveEntries.js';
import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import Countdown from '../components/Countdown.jsx';
import SubmissionForm from '../components/SubmissionForm.jsx';
import EntryDialog from '../components/EntryDialog.jsx';
import EmbedFrame from '../components/EmbedFrame.jsx';
import Icon from '../components/Icon.jsx';
import { img } from '../data/site.js';
import { COMPETITION, ENTRIES, MATERIALS } from '../data/competition.js';
import styles from './Competition.module.css';

/** "4 December 2026" style dates. */
const longDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Vienna' });

/** The real order of a competition — so these steps are numbered. */
const STEPS = [
  { title: 'Create', text: 'Make a photograph, piece of writing or artwork about the Third Pole.' },
  { title: 'Submit', text: `Upload it with the form below before ${longDate(COMPETITION.deadline)}.` },
  { title: 'Judging', text: 'Our team reviews every entry and selects winners and featured works.' },
  { title: 'Celebrate', text: `Results are announced on International Mountain Day, ${longDate(COMPETITION.eventDate)}.` },
];

const categoryLabel = (id) => COMPETITION.categories.find((c) => c.id === id)?.label ?? id;

/** Keeps the first entry for each id (newest sources come first). */
const dedupe = (list) => {
  const seen = new Set();
  return list.filter((e) => (seen.has(e.id) ? false : seen.add(e.id)));
};

/** Button to the Google Doc with instructions and Terms of Reference. */
function GuideButton({ variant = 'primary' }) {
  if (!COMPETITION.guideUrl) {
    return (
      <span className={`btn btn--glass ${styles.guideOff}`} aria-disabled="true">
        <Icon name="file" size={16} /> Instructions & ToR
      </span>
    );
  }
  return (
    <a className={`btn btn--${variant}`} href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
      <Icon name="file" size={16} /> Instructions & ToR <span className="visually-hidden">(Google Doc, opens in a new tab)</span>
    </a>
  );
}

/**
 * EntryMedia — picture for a gallery card. Falls back to the text excerpt
 * (writing) or an icon when there is no image or it can't be loaded.
 */
function EntryMedia({ entry }) {
  const [failed, setFailed] = useState(false);
  if (entry.image && !failed) return <img src={entry.image} alt="" loading="lazy" onError={() => setFailed(true)} />;
  if (entry.text) return <p className={styles.excerpt}>{entry.text.slice(0, 220)}</p>;
  return <Icon name={entry.category === 'writing' ? 'book' : 'file'} size={40} />;
}

/**
 * Competition page — Mountain Day Competition.
 * Hero → countdown → categories → how it works → rules + entry form (#enter)
 * → entries gallery (#entries) → embedded materials (#materials).
 * All content comes from src/data/competition.js.
 */
export default function Competition() {
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const closeEntry = useCallback(() => setOpen(null), []);

  // Gallery = entries submitted in this visit + live entries from the
  // Google Sheet + hand-added entries from competition.js (GitHub).
  const live = useLiveEntries();
  const [mine, setMine] = useState([]);
  const allEntries = useMemo(() => dedupe([...mine, ...live.entries, ...ENTRIES]), [mine, live.entries]);

  /** Called by the form when an entry is saved: show it at once, then sync. */
  const onSubmitted = useCallback(
    (entry) => {
      setMine((m) => [entry, ...m]);
      setFilter('all');
      setTimeout(live.refresh, 5000);
    },
    [live.refresh]
  );
  const isOpen = COMPETITION.active && new Date(COMPETITION.deadline).getTime() > Date.now();

  const shown = useMemo(() => (filter === 'all' ? allEntries : allEntries.filter((e) => e.category === filter)), [filter, allEntries]);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <Hero
        size="page"
        image={img(1036, 2000, 1200)}
        eyebrow={`International Mountain Day · ${longDate(COMPETITION.eventDate)}`}
        title={COMPETITION.title}
        subtitle={COMPETITION.tagline}
      >
        {isOpen && (
          <button type="button" className="btn btn--primary" onClick={() => scrollTo('enter')}>
            <Icon name="upload" size={16} /> Enter now
          </button>
        )}
        {COMPETITION.guideUrl && (
          <a className="btn btn--on-photo" href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="file" size={16} /> Instructions & ToR
          </a>
        )}
        <button type="button" className="btn btn--on-photo" onClick={() => scrollTo('entries')}>
          See the entries <Icon name="arrow-right" size={16} />
        </button>
      </Hero>

      {/* Countdown strip -------------------------------------------------- */}
      <section className={styles.strip} aria-label="Key dates">
        <div className="container">
          <Reveal className={`glass ${styles.stripInner}`}>
            <div className={styles.stripText}>
              <p className={styles.stripLabel}>
                <Icon name="calendar" size={16} /> {isOpen ? 'Entries close' : 'Entries closed'}
              </p>
              <p className={styles.stripDate}>{longDate(COMPETITION.deadline)}, 23:59 (Austrian time)</p>
            </div>
            <Countdown to={COMPETITION.deadline} closedLabel="Submissions are closed. Thank you to everyone who entered." />
            <div className={styles.stripGuide}>
              <GuideButton />
              <span className={styles.stripNote}>Read before you enter</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Intro + categories ----------------------------------------------- */}
      <section className="section" aria-labelledby="cats-title">
        <div className="container">
          <SectionHeader id="cats-title" eyebrow="Three ways to take part" title="Choose your category" intro={COMPETITION.intro} />
          <div className="grid grid--3">
            {COMPETITION.categories.map((c, i) => (
              <Reveal key={c.id} delay={i * 120} className={`glass ${styles.cat}`}>
                <span className={styles.catIcon}>
                  <Icon name={c.icon} size={22} />
                </span>
                <h3>{c.label}</h3>
                <p>{c.text}</p>
                <p className={styles.catHint}>{c.fileHint}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works ------------------------------------------------------ */}
      <section className="section section--tight" aria-labelledby="steps-title">
        <div className="container">
          <SectionHeader id="steps-title" eyebrow="How it works" title="From your idea to Mountain Day" align="center" />
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 120} className={styles.step}>
                <span className={styles.stepNum}>{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Rules + form ------------------------------------------------------ */}
      <section id="enter" className="section" aria-labelledby="enter-title">
        <div className={`container ${styles.enter}`}>
          <div className={styles.rulesCol}>
            <SectionHeader id="enter-title" eyebrow="Enter" title="Submit your entry" intro="It takes about five minutes. You will get a reference number when your entry is saved." />
            <Reveal className={styles.block}>
              <h3>
                <Icon name="trophy" size={18} /> Prizes
              </h3>
              <ul className={styles.prizes}>
                {COMPETITION.prizes.map((p) => (
                  <li key={p.place}>
                    <strong>{p.place}</strong>
                    <span>{p.text}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={100} className={styles.block}>
              <h3>
                <Icon name="shield" size={18} /> Rules
              </h3>
              <ul className={styles.rules}>
                {COMPETITION.rules.map((r) => (
                  <li key={r}>
                    <Icon name="check" size={16} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              {COMPETITION.guideUrl && (
                <a className={styles.fullTerms} href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
                  Read the full instructions and Terms of Reference <Icon name="arrow-right" size={15} />
                </a>
              )}
            </Reveal>
          </div>

          <Reveal delay={150} className={`glass ${styles.formCard}`}>
            {isOpen ? (
              <SubmissionForm onSubmitted={onSubmitted} />
            ) : (
              <div className={styles.closedCard}>
                <Icon name="calendar" size={28} />
                <h3>Submissions are closed</h3>
                <p>Thank you to everyone who took part. Browse the entries below, and follow us for the next edition.</p>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* Gallery ----------------------------------------------------------- */}
      <section id="entries" className="section" aria-labelledby="entries-title">
        <div className="container">
          <div className={styles.galleryHead}>
            <SectionHeader
              id="entries-title"
              eyebrow="Gallery"
              title={`Entries${allEntries.length ? ` (${allEntries.length})` : ''}`}
              intro="New entries appear here as soon as they are submitted, shared with the permission of their creators."
            />
            <Reveal className={styles.filters} role="group" aria-label="Filter entries by category">
              {[{ id: 'all', label: 'All' }, ...COMPETITION.categories].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`${styles.chip} ${filter === c.id ? styles.chipActive : ''}`}
                  aria-pressed={filter === c.id}
                  onClick={() => setFilter(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </Reveal>
          </div>

          {live.status === 'loading' && <p className={styles.feedNote}>Loading the latest entries…</p>}
          {live.status === 'error' && <p className={styles.feedNote}>The latest entries couldn’t be loaded just now. Showing saved entries.</p>}

          {shown.length ? (
            <div className={styles.gallery}>
              {shown.map((e, i) => (
                <Reveal key={`${filter}-${e.id}`} delay={(i % 3) * 110} className={e.isNew ? styles.newEntry : ''}>
                  <button type="button" className={`glass ${styles.entry}`} onClick={() => setOpen(e)} aria-haspopup="dialog">
                    <div className={styles.entryMedia}>
                      <EntryMedia entry={e} />
                      {e.isNew && <span className={styles.justIn}>Just submitted</span>}
                      {e.award && (
                        <span className={styles.award}>
                          <Icon name="trophy" size={13} /> {e.award}
                        </span>
                      )}
                    </div>
                    <div className={styles.entryBody}>
                      <span className={styles.entryCat}>{categoryLabel(e.category)}</span>
                      <h3>{e.title}</h3>
                      <p>
                        {e.author}
                        {e.location && ` · ${e.location}`}
                      </p>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className={`glass ${styles.empty}`}>
              {ENTRIES.length ? 'No entries in this category yet.' : 'Entries will appear here once judging begins. Yours could be the first.'}
            </p>
          )}
        </div>
      </section>

      {/* Embedded materials (hosted on GitHub) ------------------------------ */}
      {MATERIALS.length > 0 && (
        <section id="materials" className="section section--tight" aria-labelledby="materials-title">
          <div className="container">
            <SectionHeader id="materials-title" eyebrow="Resources" title="Materials and inspiration" intro="Explore the glaciers, read the full guide and download materials to share." />
            <div className={styles.materials}>
              {MATERIALS.map((m, i) =>
                m.type === 'link' ? (
                  <Reveal key={m.url} delay={i * 100}>
                    <a className={`glass ${styles.linkCard}`} href={m.url} target="_blank" rel="noopener noreferrer">
                      <span className={styles.catIcon}>
                        <Icon name="link" size={20} />
                      </span>
                      <span className={styles.linkText}>
                        <strong>{m.title}</strong>
                        <span>{m.caption}</span>
                      </span>
                      <Icon name="arrow-right" size={18} />
                    </a>
                  </Reveal>
                ) : (
                  <Reveal key={m.url} delay={i * 100} className={styles.embed}>
                    <div className={styles.embedHead}>
                      <h3>{m.title}</h3>
                      {m.caption && <p>{m.caption}</p>}
                    </div>
                    <EmbedFrame src={m.url} title={m.title} openHref={m.url} openLabel={m.type === 'pdf' ? 'Open PDF' : 'Open full screen'} icon={m.type === 'pdf' ? 'file' : 'mountain'} />
                  </Reveal>
                )
              )}
            </div>
          </div>
        </section>
      )}

      <EntryDialog entry={open} categoryLabel={open ? categoryLabel(open.category) : ''} onClose={closeEntry} />
    </>
  );
}
