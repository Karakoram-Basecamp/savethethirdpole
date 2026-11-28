import Icon from './Icon.jsx';
import styles from './InstagramEmbed.module.css';

/** Turns a post link (…/p/ID/ or …/reel/ID/) into Instagram's embed URL. */
const postEmbed = (url) => {
  const m = String(url).match(/instagram\.com\/(p|reel|tv)\/([\w-]+)/);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/embed/captioned/` : null;
};

/**
 * InstagramEmbed — shows an Instagram account on the page.
 * With no `posts`, embeds the public profile (photo grid and follow button,
 * via Instagram's own profile embed). With `posts`, embeds those posts.
 * In the static preview, where frames are blocked, shows a link card.
 */
export default function InstagramEmbed({ handle, name, text, posts = [] }) {
  const profileUrl = `https://www.instagram.com/${handle}/`;
  const isStaticPreview = import.meta.env.VITE_STATIC_PREVIEW === 'true';
  const frames = posts.length ? posts.map(postEmbed).filter(Boolean) : [`https://www.instagram.com/${handle}/embed/`];

  return (
    <article className={styles.account}>
      <header className={styles.head}>
        <span className={styles.avatar} aria-hidden="true">
          <Icon name="instagram" size={22} />
        </span>
        <div className={styles.who}>
          <h3>{name}</h3>
          <p>@{handle}</p>
        </div>
        <a className="btn btn--primary" href={profileUrl} target="_blank" rel="noopener noreferrer">
          Follow <span className="visually-hidden">@{handle} on Instagram (opens in a new tab)</span>
        </a>
      </header>
      {text && <p className={styles.text}>{text}</p>}

      {isStaticPreview ? (
        <a className={styles.fallback} href={profileUrl} target="_blank" rel="noopener noreferrer">
          <Icon name="instagram" size={30} />
          <strong>@{handle}</strong>
          <span>The latest posts appear here on the live site.</span>
        </a>
      ) : (
        <div className={posts.length > 1 ? styles.postGrid : undefined}>
          {frames.map((src) => (
            <iframe
              key={src}
              className={posts.length ? styles.postFrame : styles.profileFrame}
              src={src}
              title={`Instagram: ${name}`}
              loading="lazy"
              allowTransparency
              scrolling="no"
            />
          ))}
        </div>
      )}
    </article>
  );
}
