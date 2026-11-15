import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { COMPETITION } from '../data/competition.js';
import styles from './CompetitionPopup.module.css';

const DELAY_MS = 1500; // wait a moment so the hero can be seen first
const storageKey = `popup-dismissed-${COMPETITION.edition}`;

/** Safe sessionStorage access (it can throw in private windows / sandboxes). */
const wasDismissed = () => {
  try {
    return sessionStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
};
const rememberDismissed = () => {
  try {
    sessionStorage.setItem(storageKey, '1');
  } catch {
    /* ignore */
  }
};

/**
 * CompetitionPopup — promotes the competition on the home page.
 * Appears once per browser session, while the competition is open.
 * Closing it (×, "Maybe later", Escape, backdrop) keeps it closed until the
 * visitor's next session. Change COMPETITION.edition to show it to everyone again.
 */
export default function CompetitionPopup() {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  const isOpen = COMPETITION.active && new Date(COMPETITION.deadline).getTime() > Date.now();

  useEffect(() => {
    if (!isOpen || wasDismissed()) return undefined;
    const id = setTimeout(() => setShow(true), DELAY_MS);
    return () => clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    const dialog = ref.current;
    if (!show || !dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    const onClose = () => {
      rememberDismissed();
      setShow(false);
    };
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, [show]);

  if (!show) return null;
  const close = () => ref.current?.close();
  const { popup } = COMPETITION;
  const deadline = new Date(COMPETITION.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/Vienna' });

  return (
    <dialog ref={ref} className={styles.dialog} onClick={(e) => e.target === ref.current && close()} aria-labelledby="popup-title" aria-describedby="popup-text">
      <div className={styles.panel}>
        <button type="button" className={styles.close} onClick={close} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
        <div className={styles.media}>
          <img src={popup.image} alt="" />
          <span className={styles.eyebrow}>
            <Icon name="trophy" size={14} /> {popup.eyebrow}
          </span>
        </div>
        <div className={styles.body}>
          <h2 id="popup-title" className={styles.title}>
            {popup.title}
          </h2>
          <p id="popup-text" className={styles.text}>
            {popup.text}
          </p>
          <ul className={styles.facts}>
            {COMPETITION.categories.map((c) => (
              <li key={c.id}>
                <Icon name={c.icon} size={15} /> {c.short || c.label}
              </li>
            ))}
          </ul>
          <p className={styles.deadline}>
            <Icon name="calendar" size={15} /> Entries close {deadline}
          </p>
          <div className={styles.actions}>
            <Link to={{ pathname: '/competition', hash: '#enter' }} className="btn btn--primary" onClick={rememberDismissed}>
              {popup.cta} <Icon name="arrow-right" size={16} />
            </Link>
            <button type="button" className={`btn btn--glass ${styles.later}`} onClick={close}>
              Maybe later
            </button>
          </div>
          {COMPETITION.guideUrl && (
            <a className={styles.guide} href={COMPETITION.guideUrl} target="_blank" rel="noopener noreferrer">
              <Icon name="file" size={15} /> Read the instructions & Terms of Reference
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
