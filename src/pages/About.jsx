import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SideSection from '../components/SideSection.jsx';
import PhotoPlaceholder from '../components/PhotoPlaceholder.jsx';
import Cite from '../components/Cite.jsx';
import Icon from '../components/Icon.jsx';
import MemberCard from '../components/MemberCard.jsx';
import MemberDialog from '../components/MemberDialog.jsx';
import { ORG, PAGE_HERO_SLIDES } from '../data/site.js';
import { OPEN_ROLES, TEAM, TEAM_GROUPS } from '../data/content.js';
import { HOLY_MOUNTAINS, MISSION, MISSION_INTRO, VISION, WHY_DIFFERENT } from '../data/thirdpole.js';
import styles from './About.module.css';

/**
 * About us — four sub-pages sharing one header and tab bar:
 *   /about          Overview  (who we are + links to the sub-pages)
 *   /about/vision   Vision, roadmap and commitments (placeholders for now)
 *   /about/mission  Mission and Save the Holy Mountains
 *   /about/team     Team, in groups from TEAM_GROUPS (/about/team#founders …)
 * Text lives in src/data/thirdpole.js; team in src/data/content.js.
 */

/** Placeholders until the plan is final: replace text, remove `placeholder`. */
const ROADMAP = [
  { year: '2027', title: 'Milestone to be announced', placeholder: true },
  { year: '2028', title: 'Milestone to be announced', placeholder: true },
  { year: '2029', title: 'Milestone to be announced', placeholder: true },
  { year: '2030', title: 'Milestone to be announced', placeholder: true },
];
const COMMITMENTS = [
  { title: 'Commitment 1', text: 'Coming soon', placeholder: true },
  { title: 'Commitment 2', text: 'Coming soon', placeholder: true },
  { title: 'Commitment 3', text: 'Coming soon', placeholder: true },
  { title: 'Commitment 4', text: 'Coming soon', placeholder: true },
];

const TABS = [
  { label: 'Overview', to: '/about', end: true },
  { label: 'Vision', to: '/about/vision' },
  { label: 'Mission', to: '/about/mission' },
  { label: 'Team', to: '/about/team' },
];

/** Shared header + tab bar for every About page. */
function AboutShell({ title, subtitle, children }) {
  return (
    <>
    {/* Tab bar for the About pages */}
    
      <Hero size="page" images={PAGE_HERO_SLIDES.about} eyebrow="About us" title={title} subtitle={subtitle} />
      <nav className={styles.tabs} aria-label="About us">
        <div className="container">
          <ul>
            {TABS.map((t) => (
              <li key={t.to}>
                <NavLink to={t.to} end={t.end} className={({ isActive }) => (isActive ? styles.tabOn : undefined)}>
                  {t.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      {children}
    </>
  );
}

/* ── /about ────────────────────────────────────────────────────────────── */
export default function About() {
  const explore = [
    { title: 'Vision', text: 'The future we are working towards.', to: '/about/vision' },
    { title: 'Mission', text: 'How we inspire, document, preserve and advocate.', to: '/about/mission' },
    { title: 'Team', text: 'Founders, leadership and volunteers.', to: '/about/team' },
  ];
  return (
    <AboutShell title="Rooted in the mountains we protect" subtitle={`A registered non-profit association in ${ORG.city}, founded by people from Gilgit-Baltistan.`}>
      <SideSection id="who-title" eyebrow="Who we are" title="Why we are different">
        <div className={styles.whoGrid}>
          <Reveal>
            <p className={styles.statement}>{WHY_DIFFERENT}</p>
          </Reveal>
          <Reveal delay={120}>
            <PhotoPlaceholder alt="Our team in the mountains" ratio="4 / 5" />
          </Reveal>
        </div>
      </SideSection>

      <SideSection id="explore-title" eyebrow="More about us" title="Explore" spacing="tight">
        <ul className={styles.explore}>
          {explore.map((e, i) => (
            <Reveal as="li" key={e.to} delay={i * 80}>
              <Link to={e.to} className={styles.exploreLink}>
                <span>
                  <strong>{e.title}</strong>
                  <span>{e.text}</span>
                </span>
                <Icon name="arrow-right" size={20} />
              </Link>
            </Reveal>
          ))}
        </ul>
      </SideSection>
    </AboutShell>
  );
}

/* ── /about/vision ─────────────────────────────────────────────────────── */
export function AboutVision() {
  return (
    <AboutShell title="Our vision" subtitle="The future we are working towards.">
      <section className={styles.visionBand} aria-labelledby="vision-title">
        <div className="container">
          <Reveal className={styles.vision}>
            <span className="eyebrow">Vision</span>
            <h2 id="vision-title" className={styles.visionText}>
              {VISION}
            </h2>
          </Reveal>
        </div>
      </section>

      <SideSection id="roadmap-title" eyebrow="Roadmap" title="Our plan to 2030" intro="Our milestones are being finalised." spacing="tight">
        <ol className={styles.roadmap}>
          {ROADMAP.map((r) => (
            <li key={r.year} className={r.placeholder ? styles.isPlaceholder : undefined}>
              <span className={styles.roadYear}>{r.year}</span>
              <span>{r.title}</span>
            </li>
          ))}
        </ol>
      </SideSection>

      <SideSection id="commit-title" eyebrow="How we work" title="Our commitments" intro="Coming soon." spacing="tight">
        <ul className={styles.commitments}>
          {COMMITMENTS.map((c) => (
            <li key={c.title} className={c.placeholder ? styles.isPlaceholder : undefined}>
              <Icon name="check" size={16} />
              <div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </SideSection>
    </AboutShell>
  );
}

/* ── /about/mission ────────────────────────────────────────────────────── */
export function AboutMission() {
  const [activeMedia, setActiveMedia] = useState(null);
  const viewerRef = useRef(null);

  useEffect(() => {
    const dialog = viewerRef.current;
    if (!dialog) return;
    if (activeMedia && !dialog.open) dialog.showModal();
    if (!activeMedia && dialog.open) dialog.close();
  }, [activeMedia]);

  return (
    <AboutShell title="Our mission" subtitle="How we inspire, document, preserve and advocate for the Third Pole.">
      <SideSection id="mission-title" eyebrow="Mission" title="What we do" intro={MISSION_INTRO}>
        <ul className={styles.mission}>
          {MISSION.map((m, i) => (
            <Reveal as="li" key={m.verb} delay={i * 80} className={styles.missionItem}>
              <div className={styles.mediaGallery} aria-label={`${m.verb} gallery`}>
                {m.gallery.map((item, mediaIndex) => (
                  <button
                    key={item.src}
                    type="button"
                    className={styles.mediaButton}
                    aria-label={item.type === 'video' ? `Play enlarged video: ${item.title}` : `Enlarge photo ${mediaIndex + 1} for ${m.verb}`}
                    onClick={() => setActiveMedia({ ...item })}
                  >
                    {item.type === 'video' ? (
                      <>
                        <img src={item.poster} alt="" loading="lazy" />
                        <span className={styles.playLabel}>Play video</span>
                      </>
                    ) : (
                      <img src={item.src} alt="" loading="lazy" />
                    )}
                  </button>
                ))}
              </div>
              <h3>{m.verb}</h3>
              <p>{m.text}</p>
            </Reveal>
          ))}
        </ul>
      </SideSection>

      <SideSection id="holy-title" eyebrow="Indigenous knowledge" title={HOLY_MOUNTAINS.title} intro={HOLY_MOUNTAINS.intro}>
        <ul className={styles.practices}>
          {HOLY_MOUNTAINS.practices.map((p, i) => (
            <Reveal as="li" key={p.name} delay={i * 90} className={styles.practice}>
              {p.image ? (
                <button
                  type="button"
                  className={styles.mediaButton}
                  aria-label={`Enlarge photo: ${p.name}`}
                  onClick={() => setActiveMedia({ type: 'image', src: p.image, alt: p.imageAlt || p.name })}
                >
                  <PhotoPlaceholder src={p.image} alt="" ratio="3 / 2" />
                </button>
              ) : (
                <PhotoPlaceholder alt={p.name} ratio="3 / 2" />
              )}
              <h3>{p.name}</h3>
              <p>
                {p.text}
                {p.cite && <Cite n={p.cite} />}
              </p>
            </Reveal>
          ))}
        </ul>
        <p className={styles.closing}>{HOLY_MOUNTAINS.closing}</p>
        <h3 className={styles.videoHeading}>Videos from the mountains</h3>
        <div className={styles.mountainVideos}>
          {HOLY_MOUNTAINS.videos.map((video) => (
            <div key={video.src}>
              <button
                type="button"
                className={`${styles.mediaButton} ${styles.videoButton}`}
                aria-label={`Play enlarged video: ${video.title}`}
                onClick={() => setActiveMedia({ type: 'video', src: video.src, title: video.title })}
              >
                <img src={video.poster} alt="" loading="lazy" />
                <span className={styles.playLabel}>Play video</span>
              </button>
              <p className={styles.videoCaption}>{video.title}</p>
            </div>
          ))}
        </div>
        <dialog
          ref={viewerRef}
          className={styles.mediaViewer}
          aria-label={activeMedia?.title || activeMedia?.alt || 'Enlarged mountain photo'}
          onClose={() => setActiveMedia(null)}
          onClick={(event) => {
            if (event.target === viewerRef.current) viewerRef.current.close();
          }}
        >
          {activeMedia?.type === 'video' ? (
            <video src={activeMedia.src} controls autoPlay playsInline />
          ) : activeMedia ? (
            <img src={activeMedia.src} alt={activeMedia.alt} />
          ) : null}
          <button type="button" className={styles.mediaClose} onClick={() => viewerRef.current.close()} aria-label="Close enlarged media">
            <Icon name="close" size={20} />
          </button>
        </dialog>
      </SideSection>
    </AboutShell>
  );
}

/* ── /about/team ───────────────────────────────────────────────────────── */
export function AboutTeam() {
  // Team member whose profile dialog is open (null = closed)
  const [member, setMember] = useState(null);
  const closeMember = useCallback(() => setMember(null), []);

  return (
    <AboutShell title="Our team" subtitle="A small, volunteer-run team, growing with the work.">
      {/* In-page links to the groups */}
      <div className="container">
        <ul className={styles.groupNav} aria-label="Team groups">
          {TEAM_GROUPS.map((g) => (
            <li key={g.id}>
              <a href={`#${g.id}`} onClick={(e) => {
                e.preventDefault();
                document.getElementById(g.id)?.scrollIntoView({ behavior: 'smooth' });
              }}>
                {g.title}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {TEAM_GROUPS.map((g) => {
        const members = TEAM.filter((m) => m.group === g.id);
        const isVolunteers = g.id === 'volunteers';
        if (!members.length && !isVolunteers) return null;
        return (
          <section key={g.id} id={g.id} className={`section section--tight ${styles.group}`} aria-labelledby={`${g.id}-title`}>
            <div className="container">
              <header className={styles.groupHead}>
                <h2 id={`${g.id}-title`}>{g.title}</h2>
                {g.intro && <p>{g.intro}</p>}
              </header>

              {members.length > 0 && (
                <div className={styles.teamGrid}>
                  {members.map((m, i) => (
                    <Reveal key={m.id} delay={(i % 3) * 120}>
                      <MemberCard member={m} onOpen={setMember} />
                    </Reveal>
                  ))}
                </div>
              )}

              {isVolunteers && (
                <ul className={styles.roles}>
                  {OPEN_ROLES.map((r, i) => (
                    <Reveal as="li" key={r.title} delay={i * 90} className={styles.roleItem}>
                      <span className={styles.roleIcon}>
                        <Icon name="users" size={18} />
                      </span>
                      <div className={styles.roleText}>
                        <p className={styles.roleTitle}>
                          {r.title} <span className="pill">{r.place}</span>
                        </p>
                        <p className={styles.roleDesc}>{r.text}</p>
                      </div>
                      <Link to="/contact" className={styles.apply} aria-label={`Apply for ${r.title}`}>
                        Apply <Icon name="arrow-right" size={15} />
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      })}

      <MemberDialog member={member} onClose={closeMember} />
    </AboutShell>
  );
}
