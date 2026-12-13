import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import './EventTrail.css';

gsap.registerPlugin(MotionPathPlugin);

const reducedMotion = '(prefers-reduced-motion: reduce)';

// Both ends of each row meet at the same positions when the next row is mirrored.
function Branches({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-stem`} x1="0" y1="0" x2="1" y2=".6">
        <stop stopColor="#3d7018" />
        <stop offset=".24" stopColor="#d8ed54" />
        <stop offset=".46" stopColor="#649624" />
        <stop offset=".72" stopColor="#f3ffa0" />
        <stop offset="1" stopColor="#47731b" />
      </linearGradient>
      <g id={`${id}-leaf`}>
        <path d="M0 0 Q-8 -23 -30 -17 Q-23 1 0 0" fill={`url(#${id}-stem)`} />
        <path d="M-28 -17 Q-10 -11 2 2" fill="none" stroke="#d6f59a" />
      </g>
      <g id={`${id}-branches`} fill="none" stroke={`url(#${id}-stem)`}>
        <g strokeWidth="2.1">
          <path d="M100 0 C100 76 5 101 73 178 S200 223 246 277 Q262 295 262 310" />
          <path d="M1100 0 C1100 68 1192 75 1132 183 S956 242 938 310" />
          <path d="M262 0 C262 50 523 1 590 65 C698 172 600 241 600 310" />
          <path d="M938 0 C938 70 682 -7 632 72 S704 238 600 279" />
          <path d="M100 310 C100 242 273 282 399 262 S566 247 612 200" />
          <path d="M1100 310 C1100 243 1023 225 1085 158 C1149 87 1068 60 1099 10" />
          <path d="M600 0 C600 71 692 51 633 174 Q610 230 533 238" />
        </g>
        <g strokeWidth="1.2">
          <path d="M84 0 C84 122 13 177 100 206 S209 210 278 310 M116 0 C116 91 -59 80 133 230 C197 280 316 251 398 269" />
          <path d="M1084 0 C1084 81 1228 70 1121 206 S986 222 922 310 M1116 0 C1116 55 1190 131 1118 160 S1079 255 1116 310" />
          <path d="M278 0 C278 66 595 -25 626 104 C643 169 689 187 574 254 S274 226 116 310" />
          <path d="M922 0 C848 79 665 -36 611 111 S584 270 584 310 M938 0 C914 94 712 -22 653 78 S616 261 616 310" />
          <path d="M584 0 C584 59 683 42 638 139 M616 0 C616 61 572 74 589 152" />
          <path d="M84 310 C110 260 204 211 331 256 S491 287 580 234 M1084 310 C1084 226 993 195 938 310" />
        </g>
      </g>
      <g id={`${id}-leaves`}>
        <use href={`#${id}-leaf`} transform="translate(64 79) rotate(19) scale(.8)" />
        <use href={`#${id}-leaf`} transform="translate(93 199) rotate(-31)" />
        <use href={`#${id}-leaf`} transform="translate(633 129) rotate(55) scale(.7)" />
        <use href={`#${id}-leaf`} transform="translate(1116 74) rotate(115)" />
        <use href={`#${id}-leaf`} transform="translate(1121 200) rotate(180) scale(.7)" />
        <use href={`#${id}-leaf`} transform="translate(1032 240) rotate(-16)" />
        <use href={`#${id}-leaf`} transform="translate(385 265) rotate(-61) scale(.8)" />
        <use href={`#${id}-leaf`} transform="translate(617 38) rotate(91) scale(.55)" />
        <use href={`#${id}-leaf`} transform="translate(717 37) rotate(121) scale(.65)" />
        <use href={`#${id}-leaf`} transform="translate(275 28) rotate(-42) scale(.6)" />
        <use href={`#${id}-leaf`} transform="translate(153 265) rotate(40) scale(.7)" />
      </g>
    </defs>
  );
}

function Keeper({ id }) {
  const scene = useRef(null);
  const [hovered, setHovered] = useState(false);

  useLayoutEffect(() => {
    const target = scene.current;
    if (matchMedia(reducedMotion).matches) {
      target.style.setProperty('--keeper-rise', hovered ? '0.55' : '0');
      return;
    }

    const motion = gsap.timeline();
    motion.to(target, {
      '--keeper-rise': hovered ? 1 : 0,
      duration: hovered ? 0.46 : 0.65,
      ease: 'sine.inOut',
    });
    if (hovered) {
      motion.to(target, {
        '--keeper-rise': 0.3,
        duration: 1.6,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }
    return () => motion.kill();
  }, [hovered]);

  return (
    <div ref={scene} className="trail-keeper" aria-hidden="true">
      <img className="keeper-nebula" src="/assets/nebula_texture.png" alt="" loading="lazy" />
      <div
        className="keeper-target"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerCancel={() => setHovered(false)}
      >
        <img className="keeper-figure" src="/assets/central_masked_character.png" alt="" loading="lazy" draggable="false" />
      </div>
      <svg viewBox="0 0 1200 560" fill="none">
        <defs>
          <path id={`${id}-thread`} d="M0 80 C279 99 209 29 456 237 C409 398 90 344 100 560" />
          <g id={`${id}-crown`} stroke={`url(#${id}-stem)`} strokeWidth="2">
            <use href={`#${id}-thread`} />
            <path d="M0 158 C104 53 335 110 456 237 C423 402 176 292 84 560" />
            <path d="M158 0 C299 60 400 85 456 237 C478 388 103 349 116 560" />
            <path d="M0 60 C314 116 274 33 456 237 C387 445 64 252 139 560" strokeWidth="1.1" />
            <path d="M0 187 C236 32 293 237 456 237 C416 399 188 379 205 486 S259 509 262 560" strokeWidth="1.3" />
            <path d="M215 0 C450 76 357 171 456 237 C421 340 64 352 68 560" strokeWidth="1" />
          </g>
        </defs>
        {[false, true].map((right) => (
          <g key={String(right)} transform={right ? 'translate(1200 0) scale(-1 1)' : undefined}>
            <use href={`#${id}-crown`} className="trail-glow" />
            <use href={`#${id}-crown`} />
            <use href={`#${id}-leaf`} transform="translate(174 90) scale(.85)" />
            <use href={`#${id}-leaf`} transform="translate(344 99) rotate(53)" />
            <use href={`#${id}-leaf`} transform="translate(302 353) rotate(24)" />
            <use href={`#${id}-leaf`} transform="translate(149 431) rotate(-50) scale(.7)" />
            <use href={`#${id}-leaf`} transform="translate(206 487) rotate(105) scale(.8)" />
            <use className="keeper-spark" href={`#${id}-thread`} />
            <circle className="keeper-light" cx="456" cy="237" r="14" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function TrailZoom({ children }) {
  const [zoom, setZoom] = useState(100);
  const viewport = useRef(null);
  const anchor = useRef(null);
  const trail = useRef(null);
  const previousWidth = useRef(0);

  function changeZoom(next) {
    if (next === zoom) return;
    // Measure the currently displayed size, including a zoom still in progress.
    previousWidth.current = trail.current.getBoundingClientRect().width;
    // Keep the event at the middle of the screen in view as the rows resize.
    const center = window.innerHeight / 2;
    const row = document.elementFromPoint(window.innerWidth / 2, center)?.closest('.trail-stop, .trail-keeper');
    if (row && viewport.current.getBoundingClientRect().top < 0 && viewport.current.contains(row)) {
      const bounds = row.getBoundingClientRect();
      anchor.current = { row, fraction: (center - bounds.top) / bounds.height };
    }
    setZoom(next);
  }

  useLayoutEffect(() => {
    const view = viewport.current;
    const content = trail.current;
    view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    let origin = 0;
    if (anchor.current) {
      const { row, fraction } = anchor.current;
      const bounds = row.getBoundingClientRect();
      const offset = bounds.top + bounds.height * fraction - window.innerHeight / 2;
      window.scrollBy({ top: Math.max(view.getBoundingClientRect().top, offset), behavior: 'instant' });
      const rect = content.getBoundingClientRect();
      origin = (window.innerHeight / 2 - rect.top) / rect.height;
      anchor.current = null;
    }
    if (!previousWidth.current || matchMedia(reducedMotion).matches) return;

    // Lay out once at the new zoom, then ease the previous scale into place.
    const scale = previousWidth.current / content.getBoundingClientRect().width;
    const animation = content.animate(
      { transform: [`scale(${scale})`, 'scale(1)'], transformOrigin: [`50% ${origin * 100}%`, `50% ${origin * 100}%`] },
      { duration: 340, easing: 'cubic-bezier(.22, .75, .23, 1)' }
    );
    return () => animation.cancel();
  }, [zoom]);

  return (
    <div className="trail-view">
      <div className="trail-zoom" role="group" aria-label="Event zoom">
        <button type="button" aria-label="Zoom out" disabled={zoom <= 70} onClick={() => changeZoom(zoom - 10)}>−</button>
        <button type="button" aria-label="Reset zoom" title="Reset zoom" onClick={() => changeZoom(100)}>
          <span aria-live="polite">{zoom}%</span>
        </button>
        <button type="button" aria-label="Zoom in" disabled={zoom >= 150} onClick={() => changeZoom(zoom + 10)}>+</button>
      </div>
      <div className="trail-viewport" ref={viewport} style={{ '--trail-scale': zoom / 100 }}>
        <div ref={trail} className="event-trail">{children}</div>
      </div>
    </div>
  );
}

export default function EventTrail({ results, saved, onOpen, filtered, selectedCategory }) {
  const id = useId();
  const worlds = useRef(null);
  const resultNames = results.map(({ item }) => item[0]).join('|');

  useLayoutEffect(() => {
    if (!worlds.current || matchMedia(reducedMotion).matches) return;

    // Animate the artwork once per entry, leaving each button's hit area fixed.
    const motion = gsap.context(() => {}, worlds);
    motion.add('reveal', (row) => {
      const fromLeft = row.matches(':nth-child(odd)');
      const cloud = row.querySelector('.trail-cloud');
      const brief = row.querySelector('.trail-brief');
      gsap.fromTo(cloud, { opacity: 0.45 }, {
        motionPath: fromLeft
          ? 'M-32,24 C-28,5 -10,-5 0,0'
          : 'M32,24 C28,5 10,-5 0,0',
        opacity: 1,
        duration: 0.85,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
      gsap.from(brief, {
        y: 15,
        opacity: 0.55,
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    });
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        motion.reveal(entry.target);
      }
    }, { rootMargin: '32px 0px' });
    for (const row of worlds.current.children) observer.observe(row);
    return () => {
      observer.disconnect();
      motion.revert();
    };
  }, [resultNames]);

  if (!results.length) return null;

  return (
    <TrailZoom>
      <svg width="0" height="0" aria-hidden="true" className="trail-definitions">
        <Branches id={id} />
      </svg>
      {!filtered && <Keeper id={id} />}
      <div className="trail-worlds" ref={worlds}>
        {results.map(({ item, realm, index, number }) => {
          const scene = (index * 5 + number - 1) % 6;
          return (
            <article
              className="trail-stop"
              key={item[0]}
              data-event-category={realm.id}
              data-category-emphasis={selectedCategory ? (selectedCategory === realm.id ? 'highlighted' : 'dimmed') : undefined}
              style={{ '--category-color': realm.color }}
            >
              <svg className="trail-vines" viewBox="0 0 1200 310" preserveAspectRatio="none" aria-hidden="true">
                <use href={`#${id}-branches`} className="trail-glow" />
                <use href={`#${id}-branches`} />
                <use href={`#${id}-leaves`} />
                <path className="trail-pulse" fill="none" d="M1100 0 C1100 68 1192 75 1132 183 S956 242 938 310" />
              </svg>
              <button
                className="trail-event"
                type="button"
                aria-label={`View ${item[0]} event details`}
                onClick={(e) => onOpen(e, item, realm)}
              >
                <span
                  className="trail-cloud"
                  aria-hidden="true"
                  style={{ backgroundPosition: `${(scene % 2) * 100}% ${Math.floor(scene / 2) * 50}%` }}
                />
                <span className="trail-brief">
                  <span className="trail-division">{realm.name} / {String(number).padStart(2, '0')}</span>
                  <span className="trail-name">{item[0]}</span>
                  <span className="trail-summary">{item[1]}</span>
                  <span className="trail-action">
                    {saved.includes(item[0]) ? 'View saved event' : 'Explore event'} <span aria-hidden="true">→</span>
                  </span>
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </TrailZoom>
  );
}
