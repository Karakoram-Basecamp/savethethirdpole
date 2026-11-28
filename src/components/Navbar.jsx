import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { LOGO_SRC, ORG } from '../data/site.js';
import { NAV_MENU } from '../data/navigation.js';
import styles from './Navbar.module.css';

/**
 * Navbar — fixed top navigation with dropdown menus.
 *  - Transparent over the hero, solid once the page scrolls.
 *  - "About us" and "Activities" open dropdowns (hover, focus or click on
 *    the arrow). Team shows its groups indented underneath.
 *  - Below 1180px everything collapses into a hamburger menu, where the
 *    dropdowns become expandable sections.
 *  - Menu content is built in src/data/navigation.js.
 */

/** Link for one menu entry; external links open in a new tab. */
function MenuLink({ item, className, onClick, children }) {
  if (item.href) {
    return (
      <a className={className} href={item.href} target={item.external ? '_blank' : undefined} rel={item.external ? 'noopener noreferrer' : undefined}>
        {children}
        {item.external && (
          <>
            <span className={styles.ext} aria-hidden="true">
              ↗
            </span>
            <span className="visually-hidden"> (opens in a new tab)</span>
          </>
        )}
      </a>
    );
  }
  return (
    <Link className={className} to={{ pathname: item.to, hash: item.hash ? `#${item.hash}` : '' }} onClick={onClick}>
      {children}
    </Link>
  );
}

/** Hover-to-open only on desktop pointers (touch taps use the arrow button). */
const canHover = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (min-width: 1181px)').matches;

export default function Navbar() {
  const { pathname, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu
  const [openSub, setOpenSub] = useState(null); // label of the open dropdown
  const [openNested, setOpenNested] = useState(null); // label of an open nested dropdown
  const navRef = useRef(null);

  // Switch to the solid style after a small scroll distance.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus whenever the route changes.
  useEffect(() => {
    setOpen(false);
    setOpenSub(null);
    setOpenNested(null);
  }, [pathname, hash]);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.classList.toggle('no-scroll', open);
  }, [open]);

  // Escape closes menus; a click outside closes a dropdown.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpenSub(null);
      setOpenNested(null);
      setOpen(false);
    };
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenSub(null);
        setOpenNested(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
    };
  }, []);

  /** Active when the path matches (parents: when any child page is open). */
  const isActive = (item) => {
    if (!item.to) return false;
    if (item.hash) return pathname === item.to && hash === `#${item.hash}`;
    if (item.children) return pathname === item.to || pathname.startsWith(`${item.to}/`);
    return pathname === item.to;
  };

  const solid = scrolled || open;

  return (
    <header className={`${styles.nav} ${solid ? styles.solid : ''}`}>
      <nav ref={navRef} className={styles.inner} aria-label="Main">
        <Link to="/" className={styles.brand} aria-label={`${ORG.name} — home`}>
          <img className={styles.mark} src={LOGO_SRC} alt="" width="40" height="40" />
          <span className={styles.brandText}>
            Save The <strong>Third Pole</strong>
          </span>
        </Link>

        {/* Hamburger toggle (mobile/tablet only) */}
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="primary-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`${styles.burger} ${open ? styles.burgerOpen : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>

        <div id="primary-menu" className={`${styles.menu} ${open ? styles.menuOpen : ''}`}>
          <ul className={styles.links}>
            {NAV_MENU.map((link, i) => {
              const active = isActive(link);
              const linkClass = `${styles.link} ${active ? styles.active : ''}`;

              if (!link.children) {
                return (
                  <li key={link.label} style={{ '--i': i }}>
                    <MenuLink item={link} className={linkClass}>
                      {link.label}
                      {link.badge && <span className={styles.badge}>{link.badge}</span>}
                    </MenuLink>
                  </li>
                );
              }

              const subOpen = openSub === link.label;
              const panelId = `submenu-${i}`;
              return (
                <li
                  key={link.label}
                  style={{ '--i': i }}
                  className={`${styles.hasSub} ${subOpen ? styles.subOpen : ''}`}
                  onMouseEnter={() => canHover() && setOpenSub(link.label)}
                  onMouseLeave={() => {
                    if (canHover()) {
                      setOpenSub((cur) => (cur === link.label ? null : cur));
                      setOpenNested(null);
                    }
                  }}
                >
                  <div className={styles.parentRow}>
                    <MenuLink item={link} className={linkClass}>
                      {link.label}
                    </MenuLink>
                    <button
                      type="button"
                      className={styles.subToggle}
                      aria-expanded={subOpen}
                      aria-controls={panelId}
                      aria-label={`${link.label} menu`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenSub(subOpen ? null : link.label);
                        setOpenNested(null);
                      }}
                    >
                      <Icon name="chevron" size={14} />
                    </button>
                  </div>

                  <div id={panelId} className={styles.panel}>
                    <ul className={styles.subList}>
                      {link.children.map((item, itemIndex) => {
                        const nestedIsOpen = openNested === item.label;
                        const nestedPanelId = `${panelId}-nested-${itemIndex}`;
                        return (
                          <li key={item.label + (item.hash || '')}>
                            <div className={item.children ? `${styles.nestedRow} ${nestedIsOpen ? styles.nestedRowOpen : ''}` : undefined}>
                              <MenuLink item={item} className={`${styles.subLink} ${isActive(item) && !item.children ? styles.subActive : ''}`}>
                                <span>{item.label}</span>
                                {item.note && <span className={styles.subNote}>{item.note}</span>}
                              </MenuLink>
                              {item.children && (
                                <button
                                  type="button"
                                  className={styles.nestedToggle}
                                  aria-expanded={nestedIsOpen}
                                  aria-controls={nestedPanelId}
                                  aria-label={`${item.label} groups`}
                                  onClick={() => setOpenNested(nestedIsOpen ? null : item.label)}
                                >
                                  <Icon name="chevron" size={14} />
                                </button>
                              )}
                            </div>
                            {item.children && (
                              <ul id={nestedPanelId} className={`${styles.subSub} ${nestedIsOpen ? styles.subSubOpen : ''}`}>
                                {item.children.map((sub) => (
                                  <li key={sub.label}>
                                    <MenuLink item={sub} className={`${styles.subSubLink} ${isActive(sub) ? styles.subActive : ''}`}>
                                      {sub.label}
                                    </MenuLink>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link to={{ pathname: '/contact', hash: '#donate' }} className={`btn btn--primary ${styles.cta}`}>
            <Icon name="heart" size={16} /> Donate
          </Link>
        </div>
      </nav>
    </header>
  );
}
