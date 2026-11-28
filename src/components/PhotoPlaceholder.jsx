import Icon from './Icon.jsx';
import styles from './PhotoPlaceholder.module.css';

/**
 * PhotoPlaceholder — shows `src` when given, otherwise a calm placeholder
 * box ("Photo coming soon") of the same shape, so layouts stay intact until
 * real pictures are added.
 */
export default function PhotoPlaceholder({ src, alt = '', ratio = '4 / 3', label = 'Photo coming soon' }) {
  if (src) return <img className={styles.img} src={src} alt={alt} loading="lazy" style={{ aspectRatio: ratio }} />;
  return (
    <div className={styles.box} style={{ aspectRatio: ratio }} role="img" aria-label={alt ? `${alt} (photo coming soon)` : label}>
      <Icon name="camera" size={26} />
      <span>{label}</span>
    </div>
  );
}
