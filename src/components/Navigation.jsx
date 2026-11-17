import React, { useEffect, useState } from 'react';
import { useShortlist } from '../useShortlist';
export default function Navigation({ eventPage }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { saved } = useShortlist();
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    const close = () => setOpen(false);
    const key = e => { if(e.key === 'Escape') setOpen(false); };
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('hashchange', close); window.addEventListener('keydown', key);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('hashchange', close); window.removeEventListener('keydown', key); };
  }, []);
  return <header className={`site-nav ${scrolled || eventPage ? 'nav-solid' : ''}`}>
    <a className="brand" href="#home" aria-label="Tesseract home"><span className="brand-cube">◇</span><span>TESSERACT <b>2.0</b><small>GNIT · INTO THE MULTIVERSE</small></span></a>
    <button className="menu-toggle" aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>{open ? 'CLOSE ×' : 'MENU ☰'}</button>
    <nav id="main-menu" className={open ? 'site-menu menu-open' : 'site-menu'} aria-label="Main navigation">
      {[['#home','Home'],['#about','The mission'],['#/events','Events'],['#chronicles','Timeline'],['#sponsors','Partners'],['#team','Team']].map(([href,label]) => <a key={href} href={href} onClick={() => setOpen(false)} aria-current={eventPage && href === '#/events' ? 'page' : undefined}>{label}</a>)}
    </nav>
    <a className="mission-link" href="#/events?saved" aria-label={`Your mission shortlist, ${saved.length} events`}>MY MISSION <span>{String(saved.length).padStart(2,'0')}</span> ↗</a>
  </header>;
}
