import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import styles from './EntryDialog.module.css';

/**
 * EntryDialog — shows one competition entry large, with its details.
 * Native <dialog>: focus is trapped, Escape or a backdrop click closes it.
 */
export default function EntryDialog({ entry, categoryLabel, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (entry && !dialog.open) {
      dialog.showModal();
      document.body.classList.add('no-scroll');
    }
    const handleClose = () => {
      document.body.classList.remove('no-scroll');
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [entry, onClose]);

  // Photo stories: which picture is shown large (reset for each entry)
  const [current, setCurrent] = useState(0);
  useEffect(() => setCurrent(0), [entry]);

  if (!entry) return null;
  const close = () => ref.current?.close();
  const pictures = entry.images?.length ? entry.images : entry.image ? [entry.image] : [];
  const shown = pictures[Math.min(current, pictures.length - 1)];
  const embedded = entry.embed && import.meta.env.VITE_STATIC_PREVIEW !== 'true';

  return (
    <dialog ref={ref} className={styles.dialog} onClick={(e) => e.target === ref.current && close()} aria-labelledby="entry-dialog-title">
      <article className={styles.panel}>
        <button type="button" className={styles.close} onClick={close} aria-label="Close entry">
          <Icon name="close" size={20} />
        </button>
        {embedded && (
          <div className={styles.player}>
            <iframe src={entry.embed} title={entry.title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
          </div>
        )}
        {entry.video && (
          <video className={styles.image} src={entry.video} controls playsInline />
        )}
        {shown && (!embedded || entry.images?.length > 0) && (
          <img
            key={shown}
            className={styles.image}
            src={shown.replace(/sz=w\d+/, 'sz=w2400')}
            alt={`${entry.title} by ${entry.author}${pictures.length > 1 ? `, photo ${current + 1} of ${pictures.length}` : ''}`}
            onError={(e) => (e.currentTarget.hidden = true)}
          />
        )}
        {/* Photo story: thumbnails to switch between up to six pictures */}
        {pictures.length > 1 && (
          <div className={styles.thumbs} role="group" aria-label="Photos in this story">
            {pictures.map((src, i) => (
              <button
                key={src}
                type="button"
                className={`${styles.thumb} ${i === current ? styles.thumbActive : ''}`}
                onClick={() => setCurrent(i)}
                aria-label={`Show photo ${i + 1} of ${pictures.length}`}
                aria-pressed={i === current}
              >
                <img src={src.replace(/sz=w\d+/, 'sz=w300')} alt="" />
              </button>
            ))}
          </div>
        )}
        <div className={styles.body}>
          <div className={styles.tags}>
            <span className="pill">{categoryLabel}</span>
            {entry.award && (
              <span className={`pill ${styles.award}`}>
                <Icon name="trophy" size={13} /> {entry.award}
              </span>
            )}
          </div>
          <h2 id="entry-dialog-title" className={styles.title}>
            {entry.title}
          </h2>
          <p className={styles.by}>
            {entry.author}
            {entry.location && ` · ${entry.location}`}
          </p>
          {entry.placeDate && (
            <p className={styles.by}>
              <Icon name="pin" size={14} /> {entry.placeDate}
            </p>
          )}
          {entry.description && <p>{entry.description}</p>}
          {entry.text && <blockquote className={styles.text}>{entry.text}</blockquote>}
          {entry.link && (
            <a className="btn btn--glass" href={entry.link} target="_blank" rel="noopener noreferrer" style={{ justifySelf: 'start' }}>
              <Icon name="link" size={16} /> Open the link
            </a>
          )}
          {entry.fileUrl && (
            <a className="btn btn--glass" href={entry.fileUrl} target="_blank" rel="noopener noreferrer" style={{ justifySelf: 'start' }}>
              <Icon name="file" size={16} /> Open the original file
            </a>
          )}
        </div>
      </article>
    </dialog>
  );
}
