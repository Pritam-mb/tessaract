import React, { useCallback, useEffect, useRef, useState } from 'react';
import Home from './components/Home';
import About from './components/About';
import Events from './components/Events';
import Navigation from './components/Navigation';
import Preloader from './components/Preloader';
import FestivalSections, { FestivalFooter } from './components/FestivalSections';
import { useMotion } from './useMotion';
import './index.css';
import './festival.css';
export default function App() {
 const [loading,setLoading] = useState(true);
 const finishLoading = useCallback(() => setLoading(false),[]);
 const [eventPage,setEventPage] = useState(location.hash.startsWith('#/events'));
 const root = useRef(null);
 useEffect(() => {
  const navigate = () => {
   const next = location.hash.startsWith('#/events');
   setEventPage(next);
   document.title = next ? 'Event Explorer | Tesseract 2.0' : 'Tesseract 2.0 | Into the Multiverse';
   requestAnimationFrame(() => requestAnimationFrame(() => {
    if(next) window.scrollTo({top:0,behavior:'instant'});
    else document.getElementById(location.hash.slice(1) || 'home')?.scrollIntoView({behavior:'instant'});
   }));
  };
  navigate(); window.addEventListener('hashchange',navigate);
  return () => window.removeEventListener('hashchange',navigate);
 },[]);
 useMotion(root,eventPage,!loading);
 return <>{loading && <Preloader onComplete={finishLoading}/>}<div className="App" ref={root} inert={loading ? '' : undefined} aria-hidden={loading ? true : undefined} aria-busy={loading}>
  <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}}>Skip to content</a>
  <Navigation eventPage={eventPage}/>
  <main id="main-content" tabIndex={-1}>{eventPage ? <Events key="explorer" standalone/> : <><Home/><About/><Events key="home-events"/><FestivalSections/></>}</main>
  <FestivalFooter/>
 </div></>;
}
