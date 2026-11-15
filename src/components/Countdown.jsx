import { useEffect, useState } from 'react';
import styles from './Countdown.module.css';

/** Splits milliseconds into days / hours / minutes / seconds. */
const parts = (ms) => ({
  days: Math.floor(ms / 86400000),
  hours: Math.floor((ms / 3600000) % 24),
  minutes: Math.floor((ms / 60000) % 60),
  seconds: Math.floor((ms / 1000) % 60),
});

/**
 * Countdown — live days/hours/minutes/seconds until `to`.
 * Renders `closedLabel` once the moment has passed.
 */
export default function Countdown({ to, closedLabel = 'Submissions are closed' }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const left = target - now;
  if (left <= 0) return <p className={styles.closed}>{closedLabel}</p>;

  const p = parts(left);
  const units = [
    ['days', p.days],
    ['hours', p.hours],
    ['min', p.minutes],
    ['sec', p.seconds],
  ];

  return (
    <div className={styles.wrap} role="timer" aria-label={`${p.days} days and ${p.hours} hours left to enter`}>
      {units.map(([label, value]) => (
        <div key={label} className={styles.unit} aria-hidden="true">
          <span className={styles.value}>{String(value).padStart(2, '0')}</span>
          <span className={styles.label}>{label}</span>
        </div>
      ))}
    </div>
  );
}
