import React, { useCallback, useEffect, useRef, useState } from 'react';
import Home from './components/Home';
import About from './components/About';
import Events from './components/Events';
import Navigation from './components/Navigation';
import Preloader from './components/Preloader';
import FestivalSections, { FestivalFooter } from './components/FestivalSections';
import AccountPortal from './components/AccountPortal';
import AdminDashboard from './components/AdminDashboard';
import { AuthProvider } from './context/AuthContext';
import { useMotion } from './useMotion';
import './index.css';
import './festival.css';

function getRoute(hash) {
  if (hash.startsWith('#/events')) return 'events';
  if (hash.startsWith('#/account')) return 'account';
  if (hash.startsWith('#/admin')) return 'admin';
  return 'home';
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const finishLoading = useCallback(() => setLoading(false), []);
  const [route, setRoute] = useState(() => getRoute(location.hash));
  const root = useRef(null);
  const isSubPage = route !== 'home';

  useEffect(() => {
    const navigate = () => {
      const next = getRoute(location.hash);
      setRoute(next);
      if (next === 'events') document.title = 'Event Explorer | Tesseract 2.0';
      else if (next === 'account') document.title = 'My Tickets & Account | Tesseract 2.0';
      else if (next === 'admin') document.title = 'Organizer Verification Queue | Tesseract 2.0';
      else document.title = 'Tesseract 2.0 | Into the Multiverse';

      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (next !== 'home') window.scrollTo({ top: 0, behavior: 'instant' });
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
          ) : route === 'account' ? (
            <AccountPortal />
          ) : route === 'admin' ? (
            <AdminDashboard />
          ) : (
            <>
              <Home />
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
