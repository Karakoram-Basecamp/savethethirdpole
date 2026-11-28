import { SOURCES } from '../data/thirdpole.js';
import styles from './Cite.module.css';

/**
 * Cite — small superscript number linking straight to its source (opens in a
 * new tab; hover shows the source name). Numbers refer to SOURCES in
 * src/data/thirdpole.js. Several at once: <Cite n={[1, 3]} />
 */
export default function Cite({ n }) {
  const list = (Array.isArray(n) ? n : [n]).map((num) => SOURCES.find((s) => s.n === num)).filter(Boolean);
  if (!list.length) return null;
  return (
    <sup className={styles.cite}>
      {list.map((s, i) => (
        <span key={s.n}>
          {i > 0 && ','}
          <a href={s.url} target="_blank" rel="noopener noreferrer" title={s.text}>
            {s.n}
            <span className="visually-hidden"> (source: {s.text}, opens in a new tab)</span>
          </a>
        </span>
      ))}
    </sup>
  );
}
