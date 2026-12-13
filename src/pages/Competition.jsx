import { useCallback, useMemo, useState } from 'react';
import { useLiveEntries, videoFromLink } from '../hooks/useLiveEntries.js';
import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import Countdown from '../components/Countdown.jsx';
import SubmissionForm from '../components/SubmissionForm.jsx';
import EntryDialog from '../components/EntryDialog.jsx';
import EmbedFrame from '../components/EmbedFrame.jsx';
import Icon from '../components/Icon.jsx';
import { PAGE_HERO_SLIDES } from '../data/site.js';
import { COMPETITION, ENTRIES, MATERIALS } from '../data/competition.js';
import styles from './Competition.module.css';

/** "4 December 2026" style dates. */
const longDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Vienna' });

/** Key dates, in order (from the Participant guide) — so they are numbered. */
const STEPS = [
  { title: 'Launch', date: longDate(COMPETITION.launchDate), text: 'Choose a category and create your original work.' },
  { title: 'Submit', date: longDate(COMPETITION.deadline), text: 'Send your entry with the form below by 23:59 Salzburg time.' },
  { title: 'Evaluation', date: COMPETITION.evaluation, text: 'The jury assesses every eligible entry.' },
  { title: 'Winners', date: longDate(COMPETITION.eventDate), text: 'Announced on International Mountain Day.' },
];

/** Highest mark among the criteria, used to size the judging bars. */
const TOP_MARK = Math.max(...COMPETITION.judging.map((j) => j.marks));
const TOTAL_MARKS = COMPETITION.judging.reduce((sum, j) => sum + j.marks, 0);

const categoryLabel = (id) => COMPETITION.categories.find((c) => c.id === id)?.label ?? 'Entry';
const shortLabel = (id) => COMPETITION.categories.find((c) => c.id === id)?.short ?? 'Entry';

/** How many entries the gallery shows before "See all". */
const FEATURED = COMPETITION.galleryFeatured ?? 20;

/** A random number fixed for this visit, so the selection doesn't reshuffle
 *  every time the list refreshes (entries would seem to jump or vanish). */
const visitSeed = (() => {
  try {
    const saved = sessionStorage.getItem('stp-gallery-seed');
    if (saved) return saved;
    const fresh = String(Math.random()).slice(2, 10);
    sessionStorage.setItem('stp-gallery-seed', fresh);
    return fresh;
  } catch {
    return String(Math.random()).slice(2, 10);
  }
})();

/** Small string hash used to shuffle entries in a stable random order. */
const hash = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** Entries this visitor submitted, kept for a day so they survive a reload. */
const MINE_KEY = `stp-my-entries-${COMPETITION.edition}`;
const loadMine = () => {
  try {
    const list = JSON.parse(localStorage.getItem(MINE_KEY) || '[]');
    const dayAgo = Date.now() - 86400000;
    return list.filter((e) => new Date(e.date).getTime() > dayAgo).map((e) => ({ ...e, isNew: false, isMine: true }));
  } catch {
    return [];
  }
};
const saveMine = (list) => {
  try {
    // Local previews (blob: links) don't survive a reload, so drop them.
    const keep = list.map(({ image, video, ...e }) => ({ ...e, image: image?.startsWith('blob:') ? null : image }));
    localStorage.setItem(MINE_KEY, JSON.stringify(keep.slice(0, 10)));
  } catch {
    /* ignore */
  }
};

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
        <Icon name="file" size={16} /> Instructions & ToR: coming soon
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
 * or an icon when there is no image or it can't be loaded.
 */
function EntryMedia({ entry }) {
  const [failed, setFailed] = useState(false);
  const playable = entry.embed || entry.video;
  const play = playable && (
    <span className={styles.play} aria-hidden="true">
      <Icon name="youtube" size={22} />
    </span>
  );
  if (entry.video && !entry.image) return (<><video src={entry.video} muted playsInline preload="metadata" />{play}</>);
  if (entry.image && !failed) return (<><img src={entry.image} alt="" loading="lazy" onError={() => setFailed(true)} />{play}</>);
  if (playable) return play;
  if (entry.text) return <p className={styles.excerpt}>{entry.text.slice(0, 220)}</p>;
  return <Icon name={entry.category === 'video' ? 'youtube' : entry.link ? 'link' : 'file'} size={40} />;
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
  const [mine, setMine] = useState(loadMine);
  const [showAll, setShowAll] = useState(false);
  // The live copy (with the Drive image) wins once it has arrived; until
  // then the visitor's own copy keeps their entry on screen.
  const allEntries = useMemo(() => {
    const liveIds = new Set(live.entries.map((e) => e.id));
    const pending = mine.filter((e) => e.isNew || !liveIds.has(e.id));
    return dedupe([...pending, ...live.entries, ...ENTRIES]);
  }, [mine, live.entries]);

  /** Called by the form when an entry is saved: show it at once, then sync. */
  const onSubmitted = useCallback(
    (entry) => {
      // A pasted YouTube/Vimeo/Drive link gets its thumbnail and player at once
      const linked = videoFromLink(entry.link);
      setMine((m) => {
        const next = [{ ...entry, image: entry.image || linked?.thumb || null, embed: linked?.embed || null }, ...m];
        saveMine(next);
        return next;
      });
      setShowAll(false);
      setFilter('all');
      setTimeout(live.refresh, 5000);
    },
    [live.refresh]
  );
  const isOpen = COMPETITION.active && new Date(COMPETITION.deadline).getTime() > Date.now();

  const shown = useMemo(() => (filter === 'all' ? allEntries : allEntries.filter((e) => e.category === filter)), [filter, allEntries]);

  // Featured selection: winners/featured and the visitor's own entries first,
  // then a random mix (fixed for this visit) up to FEATURED entries.
  const visible = useMemo(() => {
    if (showAll || shown.length <= FEATURED) return shown;
    const pinned = shown.filter((e) => e.isNew || e.isMine || e.award);
    const rest = shown
      .filter((e) => !(e.isNew || e.isMine || e.award))
      .sort((a, b) => hash(a.id + visitSeed) - hash(b.id + visitSeed));
    return [...pinned, ...rest].slice(0, Math.max(FEATURED, pinned.length));
  }, [shown, showAll]);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const topPrize = COMPETITION.prizes.find((prize) => prize.amount);

  if (COMPETITION.exhibitionOnly) {
    return (
      <>
        <Hero
          size="page"
          images={PAGE_HERO_SLIDES.competition}
          eyebrow="Competition exhibition"
          title={COMPETITION.title}
          subtitle={COMPETITION.subtitle}
        >
          <button type="button" className="btn btn--primary" onClick={() => scrollTo('entries')}>
            View the exhibition <Icon name="arrow-right" size={16} />
          </button>
        </Hero>

        <section className={`section section--tight ${styles.archiveSection}`}>
          <div className="container">
            <details className={styles.archiveDetails}>
              <summary>
                View archived competition details <Icon name="chevron" size={16} />
              </summary>
              <div className={styles.archiveContent}>
                <h2>{COMPETITION.subtitle}</h2>
                <p>{COMPETITION.intro}</p>

                <dl className={styles.archiveDates}>
                  <div>
                    <dt>Launched</dt>
                    <dd>{longDate(COMPETITION.launchDate)}</dd>
                  </div>
                  <div>
                    <dt>Submission deadline</dt>
                    <dd>{longDate(COMPETITION.deadline)}, 00:00 Salzburg time</dd>
                  </div>
                  <div>
                    <dt>Evaluation</dt>
                    <dd>{COMPETITION.evaluation}</dd>
                  </div>
                  <div>
                    <dt>Winners announced</dt>
                    <dd>{longDate(COMPETITION.eventDate)}</dd>
                  </div>
                </dl>

                <h3>Theme ideas</h3>
                <ul>
                  {COMPETITION.themeIdeas.map((idea) => <li key={idea}>{idea}</li>)}
                </ul>

                <h3>Categories</h3>
                <div className={styles.archiveCategories}>
                  {COMPETITION.categories.map((category) => (
                    <article key={category.id}>
                      <h4>{category.label}</h4>
                      <p>{category.text}</p>
                      <ul>
                        {category.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}
                      </ul>
                    </article>
                  ))}
                </div>

                <h3>Judging and prizes</h3>
                <ul>
                  {COMPETITION.judging.map((item) => (
                    <li key={item.criterion}>{item.criterion}: {item.marks} marks</li>
                  ))}
                  {COMPETITION.prizes.map((prize) => (
                    <li key={prize.place}>
                      {prize.place}{prize.amount ? ` — ${prize.amount}` : ''}: {prize.text}
                    </li>
                  ))}
                </ul>

                <h3>Rules</h3>
                <ul>
                  {COMPETITION.rules.map((rule) => <li key={rule}>{rule}</li>)}
                </ul>

                {COMPETITION.guideUrl && (
                  <a className="btn btn--glass" href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
                    <Icon name="file" size={16} /> Read the participant guide
                  </a>
                )}
              </div>
            </details>
          </div>
        </section>

        <section id="entries" className="section" aria-labelledby="entries-title">
          <div className="container">
            <div className={styles.galleryHead}>
              <SectionHeader
                id="entries-title"
                eyebrow="Exhibition"
                title={`Entries${allEntries.length ? ` (${allEntries.length})` : ''}`}
                intro="Explore the creative entries shared by participants for the Vanishing Ice, Rising Voices exhibition."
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
                    {c.short || c.label}
                  </button>
                ))}
              </Reveal>
            </div>

            {live.status === 'loading' && <p className={styles.feedNote}>Loading the exhibition…</p>}
            {live.status === 'error' && <p className={styles.feedNote}>The latest entries couldn’t be loaded just now. Showing saved entries.</p>}

            {shown.length ? (
              <div className={styles.gallery}>
                {visible.map((e, i) => (
                  <Reveal key={`${filter}-${e.id}`} delay={(i % 3) * 110}>
                    <button type="button" className={`glass ${styles.entry}`} onClick={() => setOpen(e)} aria-haspopup="dialog">
                      <div className={styles.entryMedia}>
                        <EntryMedia entry={e} />
                        {e.award && (
                          <span className={styles.award}>
                            <Icon name="trophy" size={13} /> {e.award}
                          </span>
                        )}
                      </div>
                      <div className={styles.entryBody}>
                        <span className={styles.entryCat}>{shortLabel(e.category)}</span>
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
              <p className={`glass ${styles.empty}`}>No exhibition entries are available yet.</p>
            )}

            {shown.length > FEATURED && (
              <div className={styles.moreRow}>
                <button
                  type="button"
                  className="btn btn--glass"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                >
                  {showAll ? 'Show a selection' : `See all ${shown.length} entries`}
                  <Icon name={showAll ? 'arrow-up' : 'arrow-right'} size={16} />
                </button>
              </div>
            )}
          </div>
        </section>

        <EntryDialog entry={open} categoryLabel={open ? categoryLabel(open.category) : ''} onClose={closeEntry} />
      </>
    );
  }

  return (
    <>
      <Hero
        size="page"
        images={PAGE_HERO_SLIDES.competition}
        eyebrow={`${COMPETITION.subtitle} · International Mountain Day`}
        title={COMPETITION.title}
        subtitle={COMPETITION.tagline}
      >
        {topPrize && (
          <div className={styles.heroPrize} aria-label={`${topPrize.amount} ${topPrize.place.toLowerCase()}`}>
            <Icon name="trophy" size={26} />
            <span className={styles.heroPrizeLabel}>{topPrize.place}</span>
            <strong className={styles.heroPrizeAmount}>{topPrize.amount}</strong>
          </div>
        )}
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
              <p className={styles.stripDate}>{longDate(COMPETITION.deadline)}, 23:59 (Salzburg time)</p>
            </div>
            <Countdown to={COMPETITION.deadline} closedLabel="Submissions are closed. Thank you to everyone who entered." />
            <div className={styles.stripGuide}>
              <GuideButton />
              <span className={styles.stripNote}>Read before you enter</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Intro, theme and categories ------------------------------------ */}
      <section className="section" aria-labelledby="cats-title">
        <div className="container">
          <SectionHeader id="cats-title" eyebrow="About the competition" title="Choose your category" intro={COMPETITION.intro} />

          {/* Theme ideas */}
          <Reveal className={`glass ${styles.theme}`}>
            <h3 className={styles.themeTitle}>
              Your entry should connect to <em>“{COMPETITION.title}”</em> and explore one or more of these ideas:
            </h3>
            <ul className={styles.themeList}>
              {COMPETITION.themeIdeas.map((idea) => (
                <li key={idea}>{idea}</li>
              ))}
            </ul>
          </Reveal>

          {/* One equal column per category; cards share a height and their
              footers line up, whatever the length of the text */}
          <div className={styles.catGrid} style={{ '--cols': COMPETITION.categories.length }}>
            {COMPETITION.categories.map((c, i) => (
              <Reveal key={c.id} delay={i * 120} className={`glass ${styles.cat}`}>
                <div className={styles.catTop}>
                  <span className={styles.catIcon}>
                    <Icon name={c.icon} size={22} />
                  </span>
                  <span className={styles.catNum}>Category {c.number}</span>
                </div>
                <h3>{c.label}</h3>
                <p className={styles.catLead}>{c.lead}</p>
                <p>{c.text}</p>

                <p className={styles.catLabel}>What to submit</p>
                <ul className={styles.catReqs}>
                  {c.requirements.map((r) => (
                    <li key={r}>
                      <Icon name="check" size={14} />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                {c.safety && <p className={styles.catSafety}>{c.safety}</p>}

                <div className={styles.catFoot}>
                  {c.inspiration?.length > 0 && (
                    <p>
                      <strong>For inspiration:</strong>{' '}
                      {c.inspiration.map((item, k) => {
                        // Accepts { title, url } or a plain string
                        const { title, url } = typeof item === 'string' ? { title: item, url: '' } : item;
                        return (
                          <span key={title}>
                            {k > 0 && ' · '}
                            {url ? (
                              <a className={styles.inspoLink} href={url} target="_blank" rel="noopener noreferrer">
                                {title}
                                <span className="visually-hidden"> (opens in a new tab)</span>
                              </a>
                            ) : (
                              title
                            )}
                          </span>
                        );
                      })}
                    </p>
                  )}
                  <p>
                    {c.fileHint} · {c.words[0]}–{c.words[1]} word description
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className={styles.catNote}>
            Inspiration examples are independent works, not previous entries. Don’t copy them; create your own original work. You may enter each category once.
          </p>
        </div>
      </section>

      {/* How it works ------------------------------------------------------ */}
      <section className="section section--tight" aria-labelledby="steps-title">
        <div className="container">
          <SectionHeader id="steps-title" eyebrow="Important dates" title="From your idea to Mountain Day" align="center" />
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 120} className={styles.step}>
                <span className={styles.stepNum}>{i + 1}</span>
                <h3>{s.title}</h3>
                <p className={styles.stepDate}>{s.date}</p>
                <p>{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Judging + respecting people ------------------------------------- */}
      <section className="section section--tight" aria-label="Judging and ethics">
        <div className={`container ${styles.twoCol}`}>
          <Reveal className={`glass ${styles.panelCard}`}>
            <h2 className={styles.panelTitle}>How entries will be judged</h2>
            <p className={styles.panelIntro}>A jury appointed by Save the Third Pole assesses eligible entries. The jury’s decision is final.</p>
            <table className={styles.judging}>
              <caption className="visually-hidden">Judging criteria and marks</caption>
              <thead>
                <tr>
                  <th scope="col">Criterion</th>
                  <th scope="col">Marks</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITION.judging.map((j) => (
                  <tr key={j.criterion}>
                    <th scope="row">
                      {j.criterion}
                      <span className={styles.bar} aria-hidden="true">
                        <span style={{ width: `${(j.marks / TOP_MARK) * 100}%` }} />
                      </span>
                    </th>
                    <td>{j.marks}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  <td>{TOTAL_MARKS}</td>
                </tr>
              </tfoot>
            </table>
          </Reveal>

          <Reveal delay={120} className={`glass ${styles.panelCard}`}>
            <h2 className={styles.panelTitle}>Respecting people and knowledge</h2>
            <p className={styles.panelIntro}>{COMPETITION.respect.text}</p>
            <ul className={styles.rules}>
              {COMPETITION.respect.points.map((r) => (
                <li key={r}>
                  <Icon name="users" size={16} />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Rules + form ------------------------------------------------------ */}
      <section id="enter" className="section" aria-labelledby="enter-title">
        <div className={`container ${styles.enter}`}>
          <div className={styles.rulesCol}>
            <SectionHeader id="enter-title" eyebrow="Enter" title="Submit your entry" intro="Have your file or link, title and description ready. It takes about five minutes, and you get a reference number when your entry is saved." />
            <Reveal className={styles.block}>
              <h3>
                <Icon name="trophy" size={18} /> Prizes
              </h3>
              <ul className={styles.prizes}>
                {COMPETITION.prizes.map((p) => (
                  <li key={p.place}>
                    <strong>{p.place}</strong>
                    <span>
                      {p.amount && <strong className={styles.prizeAmount}>{p.amount}</strong>}
                      {p.text}
                    </span>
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
                  Read the full Participant guide <Icon name="arrow-right" size={15} />
                </a>
              )}
            </Reveal>
            <Reveal delay={150} className={styles.block}>
              <h3>
                <Icon name="mail" size={18} /> Questions?
              </h3>
              <p className={styles.contact}>
                Write to <span className={styles.contactEmail}>{COMPETITION.contactEmail}</span>
              </p>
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
                  {c.short || c.label}
                </button>
              ))}
            </Reveal>
          </div>

          {/* Guide and README for visitors browsing the entries */}
          {(COMPETITION.guideUrl || COMPETITION.readmeUrl) && (
            <div className={styles.docLinks}>
              {COMPETITION.guideUrl && (
                <a className="btn btn--glass" href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
                  <Icon name="file" size={16} /> Participant guide
                </a>
              )}
              {COMPETITION.readmeUrl && (
                <a className="btn btn--glass" href={COMPETITION.readmeUrl} target="_blank" rel="noopener noreferrer">
                  <Icon name="link" size={16} /> Competition README on GitHub
                </a>
              )}
            </div>
          )}

          {live.status === 'loading' && <p className={styles.feedNote}>Loading the latest entries…</p>}
          {live.status === 'error' && <p className={styles.feedNote}>The latest entries couldn’t be loaded just now. Showing saved entries.</p>}

          {shown.length > FEATURED && !showAll && (
            <p className={styles.feedNote}>
              Showing a random selection of {visible.length} from {shown.length} entries. A new mix appears on every visit.
            </p>
          )}

          {shown.length ? (
            <div className={styles.gallery}>
              {visible.map((e, i) => (
                <Reveal key={`${filter}-${e.id}`} delay={(i % 3) * 110} className={e.isNew ? styles.newEntry : ''}>
                  <button type="button" className={`glass ${styles.entry}`} onClick={() => setOpen(e)} aria-haspopup="dialog">
                    <div className={styles.entryMedia}>
                      <EntryMedia entry={e} />
                      {(e.isNew || e.isMine) && <span className={styles.justIn}>{e.isNew ? 'Just submitted' : 'Your entry'}</span>}
                      {e.award && (
                        <span className={styles.award}>
                          <Icon name="trophy" size={13} /> {e.award}
                        </span>
                      )}
                    </div>
                    <div className={styles.entryBody}>
                      <span className={styles.entryCat}>{shortLabel(e.category)}</span>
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
              {allEntries.length ? 'No entries in this category yet.' : 'Entries will appear here once judging begins. Yours could be the first.'}
            </p>
          )}

          {/* See all / show fewer */}
          {shown.length > FEATURED && (
            <div className={styles.moreRow}>
              <button
                type="button"
                className="btn btn--glass"
                onClick={() => {
                  setShowAll((v) => !v);
                  if (showAll) document.getElementById('entries')?.scrollIntoView({ behavior: 'smooth' });
                }}
                aria-expanded={showAll}
              >
                {showAll ? 'Show a random selection' : `See all ${shown.length} entries`}
                <Icon name={showAll ? 'arrow-up' : 'arrow-right'} size={16} />
              </button>
            </div>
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
