/**
 * ── MENU ────────────────────────────────────────────────────────────────────
 * Builds the navigation bar from NAV_LINKS (src/data/site.js), adding the
 * dropdowns:
 *   About us   → Overview, Vision, Mission, Team (+ its groups)
 *   Activities → All activities + one entry per activity
 * Team groups come from TEAM_GROUPS (data/content.js); activities from
 * ACTIVITIES (data/activities.js), so the menu updates itself when you add
 * a group or an activity.
 */
import { NAV_LINKS } from './site.js';
import { TEAM_GROUPS } from './content.js';
import { ACTIVITIES } from './activities.js';

const SUBMENUS = {
  about: [
    { label: 'Overview', to: '/about' },
    { label: 'Vision', to: '/about/vision' },
    { label: 'Mission', to: '/about/mission' },
    {
      label: 'Team',
      to: '/about/team',
      children: TEAM_GROUPS.map((g) => ({ label: g.title, to: '/about/team', hash: g.id })),
    },
  ],
  activities: [
    { label: 'All activities', to: '/activities' },
    ...ACTIVITIES.filter((a) => a.slug).map((a) => ({ label: a.title, to: `/activities/${a.slug}`, note: a.date })),
  ],
};

export const NAV_MENU = NAV_LINKS.map((link) => (link.submenu ? { ...link, children: SUBMENUS[link.submenu] || [] } : link));
