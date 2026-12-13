import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import originImage from '../../assets/about.png';
import heroImage from '../../assets/Tesseract 4.0_ Timelines in Haze.png';
import './Preloader.css';

const faces = ['Georgia,serif', '"Orbitron",sans-serif', '"Rajdhani",sans-serif', '"Courier New",monospace', '"Times New Roman",serif'];
function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

export default function Preloader({ onComplete }) {
  const overlay = useRef(null);
  const [loaded, setLoaded] = useState(0);
  useEffect(() => {
    let cancelled = false, minimumTimer, maximumTimer;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const letters = [...overlay.current.querySelectorAll('.loki-letter')];
    const ctx = gsap.context(() => {
      if (reduced) return;
      let cycle = 0;
      gsap.timeline({ repeat: -1, repeatDelay: .1 })
        .to(letters, { opacity: .6, duration: .16, stagger: { each: .025, from: 'random' } })
        .call(() => {
          cycle++;
          letters.forEach((letter, i) => { letter.style.fontFamily = faces[(i + cycle) % faces.length]; });
        })
        .to(letters, { opacity: 1, duration: .2, stagger: .02 });
      gsap.to('.preloader-orbit', { rotation: 360, duration: 24, repeat: -1, ease: 'none' });
    }, overlay);
    const assets = [loadImage(heroImage), loadImage(originImage), loadImage('/assets/tesaract_final.jpg'), document.fonts.ready];
    let completed = 0;
    const ready = Promise.allSettled(assets.map(asset => Promise.resolve(asset).finally(() => {
      if (!cancelled) setLoaded(++completed);
    })));
    const minimum = new Promise(resolve => { minimumTimer = setTimeout(resolve, reduced ? 250 : 1700); });
    const maximum = new Promise(resolve => { maximumTimer = setTimeout(resolve, 5000); });
    Promise.all([minimum, Promise.race([ready, maximum])]).then(() => {
      if (cancelled) return;
      ctx.revert();
      if (reduced) { onComplete(); return; }
      ctx.add(() => {
        gsap.to(overlay.current, {
          autoAlpha: 0, yPercent: -5, duration: .6, ease: 'power2.inOut',
          onComplete: () => { if (!cancelled) onComplete(); },
        });
      });
    });
    return () => {
      cancelled = true;
      clearTimeout(minimumTimer); clearTimeout(maximumTimer);
      ctx.revert();
      document.body.style.overflow = previous;
    };
  }, [onComplete]);
  return <div ref={overlay} className="loki-preloader" aria-label="Loading Tesseract 2.0" role="status" aria-live="polite">
    <div className="preloader-top" aria-hidden="true"><span>TVA / TEMPORAL ACCESS DIVISION</span><span>VARIANT FILE 002</span></div>
    <div className="preloader-orbit" aria-hidden="true" />
    <div className="preloader-center">
      <img src="/assets/tesseract-logo.png" alt="" className="preloader-logo" width="60" height="60" aria-hidden="true" draggable="false" />
      <p className="preloader-classification" aria-hidden="true">A BRANCH HAS BEEN DETECTED</p>
      <div className="loki-wordmark" aria-hidden="true">{'TESSERACT'.split('').map((letter,i) => <span className="loki-letter" key={i} style={{fontFamily:faces[i%faces.length]}}>{letter}</span>)}</div>
      <div className="preloader-edition" aria-hidden="true"><span/> MULTIVERSE EDITION / 2.0 <span/></div>
      <p className="preloader-message">{loaded < 4 ? 'Locating the sacred timeline…' : 'Timeline located. Entering the multiverse.'}</p>
      <div className="preloader-track" aria-hidden="true"><span style={{width:`${loaded * 25}%`}}/></div>
      <p className="preloader-assets" aria-hidden="true">{String(loaded).padStart(2,'0')} / 04 SIGNALS RECEIVED</p>
    </div>
    <div className="preloader-bottom" aria-hidden="true"><span>FOR ALL TIME. ALWAYS.</span><span>GNIT / TESSERACT 2.0</span></div>
    <span className="sr-only">Preparing the festival website.</span>
  </div>;
}
