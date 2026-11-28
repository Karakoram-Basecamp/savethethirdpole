import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import PhotoPlaceholder from './PhotoPlaceholder.jsx';
import styles from './Gallery.module.css';

/**
 * Gallery — photo grid with a full-screen viewer (arrows, ←/→ keys, Escape).
 * @param {{src:string, caption?:string}[]} photos
 * @param {number} [placeholders=6] Empty slots shown while there are no photos yet.
 */
export default function Gallery({ photos = [], placeholders = 6, title = 'Photo' }) {
  const [index, setIndex] = useState(null); // open photo, or null
  const ref = useRef(null);
  const count = photos.length;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (index !== null && !dialog.open) dialog.showModal();
    if (index === null && dialog.open) dialog.close();
    const onClose = () => setIndex(null);
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, [index]);

  const step = (d) => setIndex((i) => (i + d + count) % count);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  };

  if (!count) {
    return (
      <ul className={styles.grid} aria-label="Photos coming soon">
        {Array.from({ length: placeholders }, (_, i) => (
          <li key={i}>
            <PhotoPlaceholder ratio="4 / 3" label={i === 0 ? 'Photos coming soon' : ''} />
          </li>
        ))}
      </ul>
    );
  }

  const open = index !== null ? photos[index] : null;
  return (
    <>
      <ul className={styles.grid}>
        {photos.map((p, i) => (
          <li key={p.src}>
            <button type="button" className={styles.thumb} onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1} of ${count}${p.caption ? `: ${p.caption}` : ''}`}>
              <img src={p.src} alt="" loading="lazy" />
            </button>
            {p.caption && <p className={styles.caption}>{p.caption}</p>}
          </li>
        ))}
      </ul>

      <dialog ref={ref} className={styles.viewer} onKeyDown={onKey} onClick={(e) => e.target === ref.current && ref.current.close()} aria-label={`${title} gallery`}>
        {open && (
          <figure className={styles.figure}>
            <img src={open.src} alt={open.caption || `${title}, photo ${index + 1}`} />
            <figcaption>
              <span>{open.caption}</span>
              <span className={styles.counter}>
                {index + 1} / {count}
              </span>
            </figcaption>
          </figure>
        )}
        <button type="button" className={`${styles.nav} ${styles.close}`} onClick={() => ref.current.close()} aria-label="Close">
          <Icon name="close" size={20} />
        </button>
        {count > 1 && (
          <>
            <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => step(-1)} aria-label="Previous photo">
              <Icon name="arrow-left" size={20} />
            </button>
            <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => step(1)} aria-label="Next photo">
              <Icon name="arrow-right" size={20} />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
