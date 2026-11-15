import { useEffect, useRef } from 'react';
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

  if (!entry) return null;
  const close = () => ref.current?.close();

  return (
    <dialog ref={ref} className={styles.dialog} onClick={(e) => e.target === ref.current && close()} aria-labelledby="entry-dialog-title">
      <article className={styles.panel}>
        <button type="button" className={styles.close} onClick={close} aria-label="Close entry">
          <Icon name="close" size={20} />
        </button>
        {entry.image && (
          <img
            className={styles.image}
            src={entry.image.replace(/sz=w\d+/, 'sz=w2400')}
            alt={`${entry.title} by ${entry.author}`}
            onError={(e) => (e.currentTarget.hidden = true)}
          />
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
          {entry.description && <p>{entry.description}</p>}
          {entry.text && <blockquote className={styles.text}>{entry.text}</blockquote>}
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
