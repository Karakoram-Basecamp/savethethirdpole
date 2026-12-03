import { Link } from 'react-router-dom';
import Hero from '../components/Hero.jsx';
import { PAGE_HERO_SLIDES } from '../data/site.js';

/** 404 page — reuses the hero for a consistent look. */
export default function NotFound() {
  return (
    <Hero size="page" images={PAGE_HERO_SLIDES.notFound} eyebrow="404" title="This trail doesn’t go anywhere" subtitle="The page you were looking for has moved or no longer exists.">
      <Link to="/" className="btn btn--primary">
        Back to the home page
      </Link>
    </Hero>
  );
}
