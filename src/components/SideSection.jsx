import Reveal from './Reveal.jsx';
import styles from './SideSection.module.css';

/**
 * SideSection — the site's "sideways" editorial layout.
 * Heading (eyebrow, title, intro) in a narrow left column that stays in view
 * while you scroll; the content flows in the wider right column.
 * On phones the two columns stack.
 *
 * @param {string} id      id for the <h2> (used by aria-labelledby)
 * @param {string} [anchor] id on the <section> for in-page links (#where …)
 * @param {'default'|'tight'} [spacing]
 */
export default function SideSection({ id, anchor, eyebrow, title, intro, children, spacing = 'default', tone }) {
  return (
    <section id={anchor} className={`section ${spacing === 'tight' ? 'section--tight' : ''} ${tone === 'deep' ? styles.deep : ''}`} aria-labelledby={id}>
      <div className={`container ${styles.grid}`}>
        <Reveal as="header" className={styles.head}>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 id={id} className={styles.title}>
            {title}
          </h2>
          {intro && <p className={styles.intro}>{intro}</p>}
        </Reveal>
        <div className={styles.body}>{children}</div>
      </div>
    </section>
  );
}
