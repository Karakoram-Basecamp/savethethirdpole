import { Link, Navigate, useParams } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import Reveal from '../components/Reveal.jsx';
import SideSection from '../components/SideSection.jsx';
import PhotoPlaceholder from '../components/PhotoPlaceholder.jsx';
import Gallery from '../components/Gallery.jsx';
import Icon from '../components/Icon.jsx';
import { PAGE_HERO_SLIDES } from '../data/site.js';
import { ACTIVITIES, findActivity } from '../data/activities.js';
import styles from './ActivityDetail.module.css';

/**
 * One activity: /activities/:slug
 * Details, a link if there is one, and the photo gallery (placeholders until
 * photos are added to `gallery` in src/data/activities.js).
 */
export default function ActivityDetail() {
  const { slug } = useParams();
  const activity = findActivity(slug);
  if (!activity) return <Navigate to="/activities" replace />;

  const i = ACTIVITIES.indexOf(activity);
  const prev = ACTIVITIES[i - 1];
  const next = ACTIVITIES[i + 1];
  const isExternal = activity.link?.startsWith('http');
  const activitySlides = activity.gallery?.filter((photo) => photo.src).map((photo) => ({
    src: photo.src,
    alt: photo.caption || activity.title,
  }));
  const heroSlides = activitySlides?.length
    ? activitySlides
    : activity.image
      ? [{ src: activity.image, alt: activity.title }]
      : PAGE_HERO_SLIDES.activities;

  return (
    <>
      <Hero size="page" images={heroSlides} eyebrow={`${activity.type}${activity.date ? ` · ${activity.date}` : ''}`} title={activity.title} subtitle={activity.text} />

      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <div className="container">
          <Link to="/activities">Activities</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{activity.title}</span>
        </div>
      </nav>

      <SideSection id="about-activity" eyebrow="About" title="Details" spacing="tight">
        <div className={styles.details}>
          <Reveal>
            <PhotoPlaceholder src={activity.image} alt={activity.title} ratio="16 / 10" />
          </Reveal>
          <dl className={styles.facts}>
            {activity.date && (
              <div>
                <dt>When</dt>
                <dd>{activity.date}</dd>
              </div>
            )}
            {activity.place && (
              <div>
                <dt>Where</dt>
                <dd>{activity.place}</dd>
              </div>
            )}
            <div>
              <dt>Type</dt>
              <dd>{activity.type}</dd>
            </div>
          </dl>
          {activity.body?.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
          {activity.link &&
            (isExternal ? (
              <a className="btn btn--primary" href={activity.link} target="_blank" rel="noopener noreferrer">
                {activity.linkLabel || 'Read more'} <Icon name="arrow-right" size={16} />
              </a>
            ) : (
              <Link className="btn btn--primary" to={activity.link}>
                {activity.linkLabel || 'Read more'} <Icon name="arrow-right" size={16} />
              </Link>
            ))}
        </div>
      </SideSection>

      <SideSection id="gallery-title" eyebrow="Photo gallery" title="Moments" spacing="tight">
        <Gallery photos={activity.gallery || []} title={activity.title} />
      </SideSection>

      {/* Previous / next activity */}
      <nav className={styles.pager} aria-label="More activities">
        <div className="container">
          {prev ? (
            <Link to={`/activities/${prev.slug}`} className={styles.pagerLink}>
              <span>
                <Icon name="arrow-left" size={14} /> Previous
              </span>
              <strong>{prev.title}</strong>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/activities/${next.slug}`} className={`${styles.pagerLink} ${styles.pagerNext}`}>
              <span>
                Next <Icon name="arrow-right" size={14} />
              </span>
              <strong>{next.title}</strong>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </nav>
    </>
  );
}
