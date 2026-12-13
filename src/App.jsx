import React, { useCallback, useEffect, useRef, useState } from 'react';
import Home from './components/Home';
import About from './components/About';
import Events from './components/Events';
import Navigation from './components/Navigation';
import Preloader from './components/Preloader';
import FestivalSections, { FestivalFooter } from './components/FestivalSections';
import AccountPortal from './components/AccountPortal';
import AdminDashboard from './components/AdminDashboard';
import TimelinePage from './components/TimelinePage';
import RegistrationPage from './components/RegistrationModal';
import { AuthProvider } from './context/AuthContext';
import { initThemeAudio } from './lib/themeAudio';
import { useMotion } from './useMotion';
import './index.css';
import './festival.css';
import './components/FestivalSections.css';
import './cursor.css';

function parseRoute(hash) {
  if (hash.startsWith('#/events')) return { route: 'events', divisionId: null };
  if (hash.startsWith('#/register')) return { route: 'register', divisionId: hash };
  if (hash.startsWith('#/timeline/')) {
    const divisionId = hash.slice('#/timeline/'.length).split('?')[0].toLowerCase();
    return { route: 'timeline', divisionId };
  }
  if (hash.startsWith('#/account')) return { route: 'account', divisionId: null };
  if (hash.startsWith('#/admin')) return { route: 'admin', divisionId: null };
  return { route: 'home', divisionId: null };
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const finishLoading = useCallback(() => setLoading(false), []);
  const [{ route, divisionId }, setNavState] = useState(() => parseRoute(location.hash));
  const root = useRef(null);
  const isSubPage = route !== 'home';

  useEffect(() => {
    initThemeAudio();
  }, []);

  useEffect(() => {
    const navigate = () => {
      const next = parseRoute(location.hash);
      setNavState(next);
      if (next.route === 'events') document.title = 'Event Explorer | Tesseract 2.0';
      else if (next.route === 'register') document.title = 'Event Registration | Tesseract 2.0';
      else if (next.route === 'account') document.title = 'My Tickets & Account | Tesseract 2.0';
      else if (next.route === 'admin') document.title = 'Organizer Verification Queue | Tesseract 2.0';
      else if (next.route !== 'timeline') document.title = 'Tesseract 2.0 | Into the Multiverse';

      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (next.route !== 'home') window.scrollTo({ top: 0, behavior: 'instant' });
          else document.getElementById(location.hash.slice(1) || 'home')?.scrollIntoView({ behavior: 'instant' });
        })
      );
    };
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useMotion(root, isSubPage, !loading);

  return (
    <AuthProvider>
      {loading && <Preloader onComplete={finishLoading} />}
      <div
        className="App"
        ref={root}
        inert={loading ? '' : undefined}
        aria-hidden={loading ? true : undefined}
        aria-busy={loading}
      >
        <a
          className="skip-link"
          href="#main-content"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById('main-content')?.focus();
          }}
        >
          Skip to content
        </a>
        <Navigation eventPage={isSubPage} route={route} />
        <main id="main-content" tabIndex={-1}>
          {route === 'events' ? (
            <Events key="explorer" standalone />
          ) : route === 'register' ? (
            <RegistrationPage hash={divisionId} />
          ) : route === 'timeline' ? (
            <TimelinePage key={divisionId} divisionId={divisionId} />
          ) : route === 'account' ? (
            <AccountPortal />
          ) : route === 'admin' ? (
            <AdminDashboard />
          ) : (
            <>
              <Home ready={!loading} />
              <About />
              <Events key="home-events" />
              <FestivalSections />
            </>
          )}
        </main>
        <FestivalFooter />
      </div>
    </AuthProvider>
  );
}
