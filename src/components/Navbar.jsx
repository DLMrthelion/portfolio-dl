import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { navLinks } from '../data/site.js';
import { asset } from '../lib/asset.js';

const FADE_OUT = 200; // ms, same as pdlMenuOut in design-system.css

/** Light/dark switch. Shows the theme you would switch TO: moon in light, sun in dark. */
function ThemeToggle({ theme, onToggle }) {
  const isLight = theme === 'light';
  const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';
  return (
    <button type="button" className="pdl-iconbtn theme-toggle" aria-label={label} title={label} onClick={onToggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {isLight
          ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
          : <><circle cx="12" cy="12" r="4.25" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>}
      </svg>
    </button>
  );
}

/** Top bar: logo (left) · theme toggle (middle) · menu button (right). Logo: public/images/logo.svg */
function Bar({ toggle, button }) {
  return (
    <div className="pdl-nav-bar">
      <a href="/" aria-label="Home" className="pdl-logo"></a>
      {toggle}
      {button}
    </div>
  );
}

/** Sticky header + full-screen menu. The theme toggle sits in the bar of both. */
export default function Navbar({ theme, onToggleTheme }) {
  const [open, setOpen] = useState(false);
  // After closing, the menu button sits under the pointer; keep its plain 3-line look until the pointer leaves it.
  const [justClosed, setJustClosed] = useState(false);
  // The menu stays on the page while it fades out, then it is removed.
  const [closing, setClosing] = useState(false);
  const close = () => { setOpen(false); setClosing(true); setJustClosed(true); };
  const closeRef = useRef(null);
  const openRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!open) return;
    closeRef.current && closeRef.current.focus();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      openRef.current && openRef.current.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => setClosing(false), FADE_OUT);
    return () => clearTimeout(timer);
  }, [closing]);

  const isCurrent = (href) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/'));

  const toggle = <ThemeToggle theme={theme} onToggle={onToggleTheme} />;

  return (
    <>
      <header className="pdl-wrap site-header">
        <Bar
          toggle={toggle}
          button={
            <button ref={openRef} type="button" className={'pdl-iconbtn' + (justClosed ? ' just-closed' : '')} aria-label="Open menu" aria-expanded={open} onClick={() => { setClosing(false); setOpen(true); }} onPointerLeave={() => setJustClosed(false)}>
              <span className="pdl-menuicon" aria-hidden="true"><span></span><span></span><span></span></span>
            </button>
          }
        />
      </header>
      {(open || closing) && (
        <div role="dialog" aria-modal="true" aria-label="Site menu" className={'pdl-overlay' + (open ? '' : ' is-closing')} inert={open ? undefined : ''}>
          <div className="pdl-wrap">
            <Bar
              toggle={toggle}
              button={
                <button ref={closeRef} type="button" className="pdl-iconbtn pdl-close" aria-label="Close menu" onClick={close}>
                  <span></span><span></span>
                </button>
              }
            />
            <nav aria-label="Main" className="pdl-menu">
              <p className="pdl-menu-label">Lost?</p>
              <ul>
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.newTab ? asset(l.href) : l.href} target={l.newTab ? '_blank' : undefined} rel={l.newTab ? 'noopener' : undefined} className="pdl-serif pdl-t-display" style={{ letterSpacing: '-0.01em' }} aria-current={isCurrent(l.href) ? 'page' : undefined} onClick={close}>
                      <span className="pdl-menu-text">{l.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
