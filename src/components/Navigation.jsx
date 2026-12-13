import React, { useEffect, useState } from 'react';
import { useShortlist } from '../useShortlist';
import { useAuth } from '../context/AuthContext';
import {
  getThemeAudioState,
  subscribeThemeAudio,
  toggleThemeAudio,
} from '../lib/themeAudio';
import AuthModal from './AuthModal';

export default function Navigation({ eventPage, route = 'home' }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [audioState, setAudioState] = useState(() => getThemeAudioState());
  const { saved } = useShortlist();
  const { user, isAdmin } = useAuth();

  useEffect(() => subscribeThemeAudio(setAudioState), []);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    const close = () => setOpen(false);
    const key = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setAuthOpen(false);
      }
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('hashchange', close);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('hashchange', close);
      window.removeEventListener('keydown', key);
    };
  }, []);

  const links = [
    ['#home', 'Home', route === 'home'],
    ['#about', 'What is Tesseract', false],
    ['#events', 'Timelines', false],
    ['#/events', 'Events', route === 'events'],
    ['#/register', 'Register', route === 'register'],
    ['#faq', 'FAQ', false],
    ['#/account', 'My Tickets', route === 'account'],
  ];
  if (isAdmin) {
    links.push(['#/admin', 'Admin Queue', route === 'admin']);
  }

  return (
    <>
      <header className={`site-nav ${scrolled || eventPage ? 'nav-solid' : ''}`}>
        <a className="brand" href="#home" aria-label="Tesseract home">
          <img
            src="/assets/tesseract-logo.png"
            alt="Tesseract 2.0 Logo"
            className="brand-logo-img"
            width="40"
            height="40"
            draggable="false"
          />
          <span>
            TESSERACT <b>2.0</b>
            <small>GNIT · INTO THE MULTIVERSE</small>
          </span>
        </a>
        <button
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? 'CLOSE ×' : 'MENU ☰'}
        </button>
        <nav
          id="main-menu"
          className={open ? 'site-menu menu-open' : 'site-menu'}
          aria-label="Main navigation"
        >
          {links.map(([href, label, active]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            type="button"
            className={`nav-audio-btn ${audioState.playing ? 'is-playing' : ''}`}
            onClick={toggleThemeAudio}
            aria-pressed={audioState.playing}
            aria-label={audioState.playing ? 'Pause Loki background theme' : 'Play Loki background theme'}
            title={audioState.playing ? 'Pause Loki Theme' : 'Play Loki Theme'}
          >
            <span className="audio-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="audio-label">
              {audioState.playing ? 'THEME ON' : 'THEME OFF'}
            </span>
          </button>
          {user ? (
            <a className="nav-auth-btn" href="#/account" title={user.email}>
              ACCOUNT
            </a>
          ) : (
            <button
              type="button"
              className="nav-auth-btn"
              onClick={() => setAuthOpen(true)}
            >
              SIGN IN
            </button>
          )}
          <a
            className="mission-link"
            href="#/events?saved"
            aria-label={`Your mission shortlist, ${saved.length} events`}
          >
            MY MISSION <span>{String(saved.length).padStart(2, '0')}</span> ↗
          </a>
        </div>
      </header>
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
