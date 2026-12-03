import { Link } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SideSection from '../components/SideSection.jsx';
import ThirdPoleMap from '../components/ThirdPoleMap.jsx';
import PhotoPlaceholder from '../components/PhotoPlaceholder.jsx';
import Cite from '../components/Cite.jsx';
import NewsletterForm from '../components/NewsletterForm.jsx';
import Icon from '../components/Icon.jsx';
import CompetitionPopup from '../components/CompetitionPopup.jsx';
import { HERO_SLIDES, LOGO_SRC } from '../data/site.js';
import { DECLINE, MOMENTUM, THIRD_POLE_FACTS, WHAT_TEXT, WHERE_DETAILS, WHO_WE_ARE_SHORT } from '../data/thirdpole.js';
import { ACTIVITIES } from '../data/activities.js';
import styles from './Home.module.css';

/** Show highlighted activities with photos first, up to 3 total. */
const HIGHLIGHTS = ACTIVITIES
  .filter((a) => a.highlight)
  .sort((a, b) => Number(Boolean(b.image)) - Number(Boolean(a.image)))
  .slice(0, 3);

/**
 * Home page — short and visual.
 * Hero → What is the Third Pole? → Where is it? (map) → Why it matters
 * → Highlights (activities) → Who we are → Newsletter.
 * Text lives in src/data/thirdpole.js; highlights in src/data/activities.js.
 */
export default function Home() {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <Hero
        images={HERO_SLIDES}
        logo={LOGO_SRC}
        eyebrow="Hindu Kush · Karakoram · Pamir · Himalaya"
        title={
          <>
            The Third Pole is melting. <em>We can still change what comes next.</em>
          </>
        }
        subtitle={WHO_WE_ARE_SHORT}
        scrollCue={
          <button type="button" className={styles.cue} onClick={() => scrollTo('what')} aria-label="Scroll to: What is the Third Pole?">
            <span className={styles.cueLine} aria-hidden="true" />
            Scroll
          </button>
        }
      >
        <button type="button" className="btn btn--primary" onClick={() => scrollTo('where')}>
          <Icon name="pin" size={16} /> Where is the Third Pole?
        </button>
        <Link to="/about" className="btn btn--on-photo">
          About us <Icon name="arrow-right" size={16} />
        </Link>
      </Hero>

      {/* What is the Third Pole? ------------------------------------------ */}
      <SideSection anchor="what" id="what-title" eyebrow="The region" title="What is the Third Pole?">
        <Reveal>
          <p className={styles.lead}>
            {WHAT_TEXT}
            <Cite n={1} />
          </p>
        </Reveal>
        <dl className={styles.facts}>
          {THIRD_POLE_FACTS.map((f, i) => (
            <Reveal key={f.label} delay={i * 80} className={styles.fact}>
              <dt className={styles.factValue}>{f.value}</dt>
              <dd className={styles.factLabel}>
                {f.label}
                <Cite n={f.cite} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </SideSection>

      {/* Where is the Third Pole? ----------------------------------------- */}
      <SideSection anchor="where" id="where-title" eyebrow="Map" title="Where is the Third Pole?" spacing="tight">
        <Reveal>
          <ThirdPoleMap />
        </Reveal>
        <dl className={styles.details}>
          {WHERE_DETAILS.map((d) => (
            <div key={d.term} className={styles.detail}>
              <dt>{d.term}</dt>
              <dd>
                {d.text}
                {d.cite && <Cite n={d.cite} />}
              </dd>
            </div>
          ))}
        </dl>
        <Link className={styles.textLink} to="/dashboard">
          Explore the glaciers on our dashboard <Icon name="arrow-right" size={15} />
        </Link>
      </SideSection>

      {/* Why it matters --------------------------------------------------- */}
      <SideSection id="decline-title" eyebrow="Why it matters" title="A water tower in decline" tone="deep">
        <ul className={styles.findings}>
          {DECLINE.map((d, i) => (
            <Reveal as="li" key={d.title} delay={i * 80} className={styles.finding}>
              <h3>{d.title}</h3>
              <p>
                {d.text}
                <Cite n={d.cite} />
              </p>
            </Reveal>
          ))}
        </ul>
        <Reveal className={styles.momentum}>
          <p>
            {MOMENTUM.text}
            <Cite n={MOMENTUM.cite} />
          </p>
        </Reveal>
      </SideSection>

      {/* Highlights ------------------------------------------------------- */}
      <SideSection id="highlights-title" eyebrow="Highlights" title="What we are doing">
        <ul className={styles.highlights}>
          {HIGHLIGHTS.map((a, i) => (
            <Reveal as="li" key={a.title} delay={i * 90} className={styles.highlight}>
              {/* Opens the activity's own page with its photo gallery */}
              <Link to={`/activities/${a.slug}`} className={styles.highlightLink}>
                <PhotoPlaceholder src={a.image} alt={a.title} ratio="4 / 3" />
                <span className={styles.type}>{a.type}</span>
                <h3>{a.title}</h3>
                <p className={styles.when}>{a.date}</p>
              </Link>
            </Reveal>
          ))}
        </ul>
        <Link className={styles.textLink} to="/activities">
          All activities <Icon name="arrow-right" size={15} />
        </Link>
      </SideSection>

      {/* Who we are ------------------------------------------------------- */}
      <section className={styles.who} aria-labelledby="who-title">
        <div className={`container ${styles.whoInner}`}>
          <Reveal>
            <span className="eyebrow">Who we are</span>
            <h2 id="who-title" className={styles.whoText}>
              Indigenous activists from Gilgit-Baltistan, speaking for the mountains we live with.
            </h2>
          </Reveal>
          <Reveal delay={120} className={styles.whoActions}>
            <Link to="/about" className="btn btn--primary">
              About us <Icon name="arrow-right" size={16} />
            </Link>
            <Link to={{ pathname: '/contact', hash: '#donate' }} className="btn btn--glass">
              <Icon name="heart" size={16} /> Support our work
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Newsletter ----------------------------------------------------- */}
      <SideSection id="newsletter-title" eyebrow="Newsletter" title="Updates, once a month" spacing="tight">
        <NewsletterForm />
      </SideSection>

      <CompetitionPopup />
    </>
  );
}
