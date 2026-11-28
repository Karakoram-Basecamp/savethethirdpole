import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findActivity } from '../data/activities.js';

/**
 * ScrollManager — handles scroll position on navigation.
 *  - New page without a hash → jump to top
 *  - Link with a hash (e.g. /about#team) → smooth-scroll to that section,
 *    retrying briefly while the target page renders
 * Also keeps the document title in sync with the current page.
 */
const TITLES = {
  '/': 'Save The Third Pole',
  '/about': 'About us · Save The Third Pole',
  '/about/vision': 'Our vision · Save The Third Pole',
  '/about/mission': 'Our mission · Save The Third Pole',
  '/about/team': 'Our team · Save The Third Pole',
  '/activities': 'Activities · Save The Third Pole',
  '/dashboard': 'Glacier Dashboard · Save The Third Pole',
  '/competition': 'Mountain Day Competition · Save The Third Pole',
  '/contact': 'Contact · Save The Third Pole',
};

export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    // Activity pages (/activities/<slug>) take the activity's own title
    const activity = pathname.startsWith('/activities/') && findActivity(pathname.split('/')[2]);
    document.title = activity ? `${activity.title} · Save The Third Pole` : TITLES[pathname] || TITLES['/'];
  }, [pathname]);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }
    let tries = 0;
    let timer;
    const scroll = () => {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (tries++ < 10) {
        timer = setTimeout(scroll, 60);
      }
    };
    // Wait one frame so the new route has painted.
    timer = setTimeout(scroll, 30);
    return () => clearTimeout(timer);
  }, [pathname, hash, key]);

  return null;
}
