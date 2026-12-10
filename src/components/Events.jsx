import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { realms } from './eventData';
import { useShortlist } from '../useShortlist';
import RegistrationModal from './RegistrationModal';
import './Events.css';

const SUBTITLES = {
  tech: 'CODE & CYBER',
  art: 'DESIGN & MEDIA',
  robotics: 'BOTS & HARDWARE',
  gaming: 'ESPORTS & STRATEGY',
  arena: 'QUESTS & TALENT',
};

const PORTAL_LAYOUT = [
  {
    id: 'tech',
    pos: 'portal-left-top',
    stream: 'M 500 345 C 415 322, 315 278, 175 215',
    forks: [
      'M 382 308 C 338 258, 286 210, 215 162',
      'M 326 286 C 288 265, 248 272, 185 288',
      'M 262 254 C 218 228, 165 218, 92 192',
      'M 218 234 C 175 188, 128 158, 52 138',
      'M 288 266 C 258 212, 232 170, 176 128',
    ],
    twigs: [
      'M 302 224 C 272 186, 245 156, 202 126',
      'M 185 206 C 144 196, 102 204, 48 222',
    ],
    junctions: [[382, 308], [326, 286], [262, 254], [175, 215]],
  },
  {
    id: 'art',
    pos: 'portal-left-bottom',
    stream: 'M 500 362 C 405 376, 300 404, 150 432',
    forks: [
      'M 398 378 C 344 412, 284 446, 205 492',
      'M 332 394 C 282 372, 232 365, 162 356',
      'M 255 412 C 198 440, 140 468, 58 508',
      'M 196 424 C 138 416, 88 402, 22 390',
    ],
    twigs: [
      'M 308 426 C 276 462, 246 492, 198 525',
      'M 162 456 C 118 476, 78 490, 26 518',
    ],
    junctions: [[398, 378], [332, 394], [255, 412], [150, 432]],
  },
  {
    id: 'gaming',
    pos: 'portal-right-top',
    stream: 'M 500 344 C 588 308, 695 258, 835 198',
    forks: [
      'M 612 296 C 654 246, 704 198, 772 152',
      'M 678 268 C 722 252, 768 258, 832 268',
      'M 738 242 C 792 206, 852 178, 932 146',
      'M 785 220 C 840 198, 902 192, 978 190',
    ],
    twigs: [
      'M 692 212 C 722 174, 754 146, 796 116',
      'M 848 188 C 888 158, 932 138, 988 118',
    ],
    junctions: [[612, 296], [678, 268], [738, 242], [835, 198]],
  },
  {
    id: 'robotics',
    pos: 'portal-right-mid',
    stream: 'M 500 356 C 612 344, 732 346, 865 320',
    forks: [
      'M 624 348 C 682 322, 742 302, 818 282',
      'M 698 344 C 758 364, 822 384, 908 402',
      'M 768 338 C 836 324, 906 312, 988 294',
      'M 822 328 C 878 344, 936 356, 998 362',
    ],
    twigs: [
      'M 734 306 C 776 286, 820 274, 876 258',
      'M 806 378 C 858 402, 914 418, 982 434',
    ],
    junctions: [[624, 348], [698, 344], [768, 338], [865, 320]],
  },
  {
    id: 'arena',
    pos: 'portal-right-bottom',
    stream: 'M 500 370 C 585 412, 672 442, 765 448',
    forks: [
      'M 605 414 C 654 452, 710 486, 788 524',
      'M 672 436 C 728 424, 786 420, 858 424',
      'M 720 444 C 788 464, 856 488, 944 516',
      'M 642 426 C 674 470, 704 504, 738 542',
    ],
    twigs: [
      'M 688 476 C 728 506, 772 528, 826 550',
      'M 812 472 C 862 486, 916 494, 980 502',
    ],
    junctions: [[605, 414], [672, 436], [720, 444], [765, 448]],
  },
];

function TimelineIcon({ id }) {
  switch (id) {
    case 'tech':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="node-icon">
          <polyline points="15 17 20 12 15 7" />
          <polyline points="9 7 4 12 9 17" />
          <line x1="13" y1="5" x2="11" y2="19" />
        </svg>
      );
    case 'art':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="node-icon">
          <path d="M12 19l7-7 3 3-7 7-3-3z" />
          <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
          <path d="M2 2l7.586 7.586" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      );
    case 'robotics':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="node-icon">
          <path d="M5 20h10" />
          <path d="M8 20v-4l5.5-5.5" />
          <circle cx="14.5" cy="9.5" r="2" />
          <path d="M13 8L9 4.5 12 3l4.5 4" />
          <path d="M16.5 9.5L20 11l-1.5 2.5" />
        </svg>
      );
    case 'gaming':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="node-icon">
          <rect x="2" y="7" width="20" height="11" rx="5" />
          <line x1="6" y1="12.5" x2="10" y2="12.5" />
          <line x1="8" y1="10.5" x2="8" y2="14.5" />
          <circle cx="15.5" cy="11.5" r="0.8" fill="currentColor" />
          <circle cx="17.5" cy="13.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'arena':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="node-icon">
          <path d="M6 9H4a2 2 0 0 1-2-2V5h4" />
          <path d="M18 9h2a2 2 0 0 0 2-2V5h-4" />
          <path d="M6 4h12v6a6 6 0 0 1-12 0V4z" />
          <line x1="12" y1="16" x2="12" y2="20" />
          <path d="M8 20h8" />
        </svg>
      );
  }
}

function PortalScene({ id, color }) {
  switch (id) {
    case 'tech':
      return (
        <svg viewBox="0 0 220 130" className="portal-art" aria-hidden="true">
          <defs>
            <linearGradient id="spSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#071a2b" />
              <stop offset="100%" stopColor="#0d354f" />
            </linearGradient>
          </defs>
          <rect width="220" height="130" fill="url(#spSky)" />
          <g stroke={color} strokeOpacity="0.25" strokeWidth="0.7">
            <line x1="0" y1="95" x2="220" y2="95" />
            <line x1="0" y1="112" x2="220" y2="112" />
            <line x1="40" y1="75" x2="10" y2="130" />
            <line x1="110" y1="75" x2="110" y2="130" />
            <line x1="180" y1="75" x2="210" y2="130" />
          </g>
          <rect x="28" y="34" width="16" height="58" fill="#091f33" stroke={color} strokeOpacity="0.45" />
          <rect x="52" y="20" width="22" height="72" fill="#0b2840" stroke={color} strokeOpacity="0.65" />
          <rect x="84" y="42" width="18" height="50" fill="#082032" stroke={color} strokeOpacity="0.4" />
          <rect x="122" y="26" width="26" height="66" fill="#0d2e49" stroke={color} strokeOpacity="0.7" />
          <rect x="158" y="38" width="20" height="54" fill="#092136" stroke={color} strokeOpacity="0.5" />
          <circle cx="110" cy="48" r="18" fill="none" stroke="#9ce8ff" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x="110" y="52" textAnchor="middle" fill="#b8f0ff" fontSize="11" fontFamily="monospace">&lt;/&gt;</text>
        </svg>
      );
    case 'art':
      return (
        <svg viewBox="0 0 220 130" className="portal-art" aria-hidden="true">
          <defs>
            <linearGradient id="rlSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1c0d18" />
              <stop offset="100%" stopColor="#2c1738" />
            </linearGradient>
          </defs>
          <rect width="220" height="130" fill="url(#rlSky)" />
          <circle cx="155" cy="36" r="22" fill={color} fillOpacity="0.18" stroke={color} strokeOpacity="0.55" />
          <polygon points="20,104 65,44 105,104" fill="#21102a" stroke="#b97cff" strokeOpacity="0.6" />
          <polygon points="75,104 120,34 165,104" fill="#2b1332" stroke={color} strokeOpacity="0.75" />
          <polygon points="138,104 172,56 205,104" fill="#1d0e24" stroke="#b97cff" strokeOpacity="0.5" />
          <line x1="0" y1="104" x2="220" y2="104" stroke={color} strokeOpacity="0.5" />
        </svg>
      );
    case 'robotics':
      return (
        <svg viewBox="0 0 220 130" className="portal-art" aria-hidden="true">
          <defs>
            <linearGradient id="pwSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#140f24" />
              <stop offset="100%" stopColor="#261b38" />
            </linearGradient>
          </defs>
          <rect width="220" height="130" fill="url(#pwSky)" />
          <path d="M58 118 L78 82 L124 44 L158 58" fill="none" stroke="#f2b950" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 118 L78 82 L124 44 L158 58" fill="none" stroke="#ffe5a3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="78" cy="82" r="7" fill="#1b1429" stroke={color} strokeWidth="2" />
          <circle cx="124" cy="44" r="8" fill="#1b1429" stroke="#f2b950" strokeWidth="2" />
          <path d="M158 58 L174 48 M158 58 L172 72" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="78" cy="118" rx="46" ry="6" fill={color} fillOpacity="0.25" />
        </svg>
      );
    case 'gaming':
      return (
        <svg viewBox="0 0 220 130" className="portal-art" aria-hidden="true">
          <defs>
            <linearGradient id="tmSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071d18" />
              <stop offset="100%" stopColor="#123e31" />
            </linearGradient>
          </defs>
          <rect width="220" height="130" fill="url(#tmSky)" />
          <circle cx="110" cy="60" r="36" fill="none" stroke={color} strokeOpacity="0.45" strokeWidth="1.2" />
          <circle cx="110" cy="60" r="22" fill="none" stroke="#f0c86d" strokeOpacity="0.55" strokeDasharray="4 4" />
          <line x1="110" y1="16" x2="110" y2="104" stroke={color} strokeOpacity="0.35" />
          <line x1="66" y1="60" x2="154" y2="60" stroke={color} strokeOpacity="0.35" />
          <circle cx="110" cy="60" r="4" fill={color} />
        </svg>
      );
    case 'arena':
    default:
      return (
        <svg viewBox="0 0 220 130" className="portal-art" aria-hidden="true">
          <defs>
            <linearGradient id="mnSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#151b26" />
              <stop offset="100%" stopColor="#252c22" />
            </linearGradient>
          </defs>
          <rect width="220" height="130" fill="url(#mnSky)" />
          <rect x="26" y="64" width="14" height="46" fill="#1c2430" stroke={color} strokeOpacity="0.4" />
          <rect x="46" y="48" width="16" height="62" fill="#202938" stroke={color} strokeOpacity="0.55" />
          <rect x="68" y="34" width="20" height="76" fill="#263142" stroke={color} strokeOpacity="0.7" />
          <rect x="96" y="22" width="28" height="88" fill="#2b3749" stroke={color} strokeOpacity="0.85" />
          <rect x="132" y="40" width="18" height="70" fill="#212a38" stroke={color} strokeOpacity="0.6" />
          <rect x="158" y="54" width="22" height="56" fill="#1b2330" stroke={color} strokeOpacity="0.45" />
          <circle cx="110" cy="18" r="3" fill={color} />
          <line x1="15" y1="110" x2="205" y2="110" stroke={color} strokeOpacity="0.55" />
        </svg>
      );
  }
}

export default function Events({ standalone = false }) {
  const [active, setActive] = useState(standalone ? -1 : 0);
  const [hovered, setHovered] = useState(null);
  const [event, setEvent] = useState(null);
  const [registerTarget, setRegisterTarget] = useState(null);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(location.hash.includes('?saved'));
  const { saved, toggle } = useShortlist();
  const buttons = useRef([]);
  const modal = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);

  const realm = realms[active];
  const focusIndex = hovered !== null ? hovered : active;
  const all = realms.flatMap((r, index) =>
    r.events.map((item, i) => ({ item, realm: r, index, number: i + 1 }))
  );
  const results = all.filter(
    ({ item, index }) =>
      (active === -1 || index === active) &&
      (!savedOnly || saved.includes(item[0])) &&
      item.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  );

  useEffect(() => {
    const sync = () => {
      const only = location.hash.includes('?saved');
      setSavedOnly(only);
      if (only) setActive(-1);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.event-card',
        { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.04, ease: 'power2.out', clearProps: 'all' }
      );
    }, panel);
    return () => ctx.revert();
  }, [active, query, savedOnly, saved.length]);

  useEffect(() => {
    if (!event) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modal.current?.querySelector('button')?.focus();
    const ctx = gsap.context(() => {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          modal.current,
          { opacity: 0, y: 25, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' }
        );
      }
    });
    const key = (e) => {
      if (e.key === 'Escape') setEvent(null);
      if (e.key === 'Tab') {
        const nodes = [...modal.current.querySelectorAll('button,a[href],input')];
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
        if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    return () => {
      ctx.revert();
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', key);
      trigger.current?.focus();
    };
  }, [event]);

  function switchTimeline(e, index) {
    let next;
    if (e.key === 'ArrowRight') next = (index + 1) % 5;
    if (e.key === 'ArrowLeft') next = (index + 4) % 5;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = 4;
    if (next !== undefined) {
      e.preventDefault();
      setActive(next);
      buttons.current[next]?.focus();
    }
  }

  const selectTimeline = (idx, scrollToPanel = false) => {
    setActive(idx);
    if (scrollToPanel) {
      panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="events"
      className={`events-section ${standalone ? 'event-page' : ''}`}
      style={{ '--stone': realm?.color || '#65db9e' }}
    >
      {/* Multiverse Hero & Branching Timeline Stage */}
      <div className="multiverse-stage">
        <div className="multiverse-dome" aria-hidden="true" />
        <div className="multiverse-mist" aria-hidden="true" />

        {/* Subtle Side TVA Pillars with Tesseract Crest */}
        <div className="tva-banner tva-banner-left" aria-hidden="true">
          <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.2">
            <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" />
            <polyline points="6,11 18,18 30,11" />
            <line x1="18" y1="18" x2="18" y2="32" />
          </svg>
        </div>
        <div className="tva-banner tva-banner-right" aria-hidden="true">
          <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.2">
            <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" />
            <polyline points="6,11 18,18 30,11" />
            <line x1="18" y1="18" x2="18" y2="32" />
          </svg>
        </div>

        {/* Golden Branching Streams SVG */}
        <svg
          className="multiverse-streams"
          viewBox="0 0 1000 560"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="wideAura" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
            <radialGradient id="nexusCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe7a3" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#7ed99c" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#08130f" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Central Temporal Nexus Halo */}
          <ellipse cx="500" cy="360" rx="190" ry="150" fill="url(#nexusCore)" />

          {/* Central Sacred Timeline Spine */}
          <path
            d="M 500 545 C 500 470, 500 405, 500 335"
            stroke="#ffe8a6"
            strokeWidth="2.4"
            strokeOpacity="0.85"
            filter="url(#goldGlow)"
            fill="none"
          />
          <path
            d="M 500 545 C 500 470, 500 405, 500 335"
            stroke="#e8b354"
            strokeWidth="9"
            strokeOpacity="0.22"
            filter="url(#wideAura)"
            fill="none"
          />

          {/* 5 Recursive Branching Timelines */}
          {PORTAL_LAYOUT.map((branch) => {
            const idx = realms.findIndex((r) => r.id === branch.id);
            const r = realms[idx];
            const isActive = idx === focusIndex;
            return (
              <g key={branch.id} className={isActive ? 'stream-group active' : 'stream-group'}>
                {/* Soft outer aura along main branch */}
                <path
                  d={branch.stream}
                  stroke={isActive ? r.color : '#d9a44b'}
                  strokeWidth={isActive ? 11 : 5}
                  strokeOpacity={isActive ? 0.34 : 0.12}
                  filter="url(#wideAura)"
                  fill="none"
                />
                {/* Continuous glowing primary branch */}
                <path
                  d={branch.stream}
                  className="stream-filament"
                  stroke={isActive ? '#fff1c2' : '#e4b768'}
                  strokeWidth={isActive ? 2.6 : 1.35}
                  strokeOpacity={isActive ? 0.96 : 0.52}
                  strokeLinecap="round"
                  filter={isActive ? 'url(#goldGlow)' : undefined}
                  fill="none"
                />
                {/* Secondary branches forking out from the primary branch */}
                {branch.forks.map((d, fi) => (
                  <g key={fi}>
                    <path
                      d={d}
                      stroke={isActive ? r.color : '#d8a653'}
                      strokeWidth={isActive ? 4.5 : 2}
                      strokeOpacity={isActive ? 0.2 : 0.08}
                      filter="url(#wideAura)"
                      fill="none"
                    />
                    <path
                      d={d}
                      className="stream-fork"
                      stroke={isActive ? '#fde49e' : '#deb062'}
                      strokeWidth={isActive ? 1.55 : 0.9}
                      strokeOpacity={isActive ? 0.85 : 0.38}
                      strokeLinecap="round"
                      filter={isActive ? 'url(#goldGlow)' : undefined}
                      fill="none"
                    />
                  </g>
                ))}
                {/* Tertiary fine tendrils branching out from sub-branches */}
                {branch.twigs.map((d, ti) => (
                  <path
                    key={ti}
                    d={d}
                    className="stream-twig"
                    stroke={isActive ? r.color : '#c9984c'}
                    strokeWidth={isActive ? 1.05 : 0.65}
                    strokeOpacity={isActive ? 0.68 : 0.24}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
                {/* Luminous fork junction nodes */}
                {branch.junctions.map(([cx, cy], ji) => (
                  <circle
                    key={ji}
                    cx={cx}
                    cy={cy}
                    r={isActive ? 2.6 : 1.5}
                    fill={isActive ? '#fff4cc' : '#e5b96d'}
                    fillOpacity={isActive ? 0.9 : 0.45}
                    filter={isActive ? 'url(#goldGlow)' : undefined}
                  />
                ))}
              </g>
            );
          })}
        </svg>

        {/* Top Header */}
        <header className="multiverse-header">
          <div className="events-kicker">
            <span aria-hidden="true" />
            <span>{standalone ? 'EVENT EXPLORER' : 'EVENTS'}</span>
            <span aria-hidden="true" />
          </div>
          <h2 className="multiverse-title">
            THE MULTIVERSE OF <em>EVENTS</em>
          </h2>
          <p className="multiverse-meta">
            25 EVENTS <span aria-hidden="true">·</span> 5 DIVISIONS <span aria-hidden="true">·</span> ONE TESSERACT
          </p>
          <p className="multiverse-quote">
            Across five divisions lie challenges of code, design, robotics, gaming, and stage.
            <br />
            Explore each branch, take part in its events, and bring the Tesseract back to its place.
          </p>
        </header>

        {/* Interactive Stage: Floating Timeline Windows + Central Keeper Emblem + Explore CTA */}
        <div className="multiverse-canvas">
          {/* Central Loki / Multiverse Keeper Silhouette & Temporal Aura */}
          <div className="nexus-keeper" aria-hidden="true">
            <svg viewBox="0 0 260 320" className="keeper-svg">
              <defs>
                <radialGradient id="keeperAura" cx="50%" cy="46%" r="48%">
                  <stop offset="0%" stopColor="#f5c969" stopOpacity="0.55" />
                  <stop offset="45%" stopColor="#3c9e6c" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#07130e" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="capeGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1f5a3c" />
                  <stop offset="55%" stopColor="#0d2a1c" />
                  <stop offset="100%" stopColor="#06120c" />
                </linearGradient>
                <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9c7333" />
                  <stop offset="50%" stopColor="#f7d57e" />
                  <stop offset="100%" stopColor="#8c6428" />
                </linearGradient>
              </defs>
              <circle cx="130" cy="145" r="120" fill="url(#keeperAura)" />
              {/* Horns / Crown hint */}
              <path d="M114 70 C106 46, 114 28, 122 22 C117 40, 118 55, 121 68 Z" fill="url(#goldTrim)" opacity="0.85" />
              <path d="M146 70 C154 46, 146 28, 138 22 C143 40, 142 55, 139 68 Z" fill="url(#goldTrim)" opacity="0.85" />
              {/* Head & Shoulders */}
              <ellipse cx="130" cy="78" rx="17" ry="21" fill="#13251c" stroke="url(#goldTrim)" strokeWidth="0.9" />
              {/* Flowing Emerald & Gold Cloak */}
              <path d="M112 100 C84 118, 42 186, 18 292 L226 292 C196 196, 174 130, 148 100 Z" fill="url(#capeGrad)" />
              <path d="M112 100 C95 142, 74 205, 58 292" stroke="url(#goldTrim)" strokeWidth="1.4" fill="none" opacity="0.7" />
              <path d="M148 100 C162 142, 178 205, 192 292" stroke="url(#goldTrim)" strokeWidth="1.4" fill="none" opacity="0.7" />
              {/* Outstretched Hand Holding Glowing Temporal Energy */}
              <path d="M112 122 L84 152 L66 154" stroke="#183827" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="66" cy="150" r="16" fill="#f7d57e" opacity="0.22" />
              <circle cx="66" cy="150" r="6" fill="#fff3c4" opacity="0.85" />
              {/* Chest Temporal Seal */}
              <polygon points="130,114 142,126 130,138 118,126" fill="none" stroke="url(#goldTrim)" strokeWidth="1.2" opacity="0.8" />
            </svg>
          </div>

          {/* 5 Floating Portal Preview Windows */}
          {PORTAL_LAYOUT.map((portal) => {
            const idx = realms.findIndex((r) => r.id === portal.id);
            const r = realms[idx];
            const isSelected = idx === active;
            const isHovered = idx === hovered;
            return (
              <button
                key={r.id}
                type="button"
                className={`timeline-portal ${portal.pos} ${isSelected ? 'active' : ''} ${isHovered ? 'hovered' : ''}`}
                style={{ '--gem': r.color }}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => selectTimeline(idx, true)}
                aria-label={`Explore ${r.name} timeline: ${SUBTITLES[r.id]}`}
              >
                <div className="portal-frame">
                  <PortalScene id={r.id} color={r.color} />
                  <div className="portal-overlay">
                    <span className="portal-tag">{r.name.toUpperCase()}</span>
                    <span className="portal-sub">{SUBTITLES[r.id]}</span>
                  </div>
                </div>
              </button>
            );
          })}

          {/* Centered Chamfered Explore Timelines CTA */}
          <button
            type="button"
            className="explore-timelines-btn"
            onClick={() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            <span>EXPLORE TIMELINES</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* Bottom 5-Node Timeline Selector Bar (Matches Image 1) */}
        <div className="timeline-bar-wrap">
          <div className="timeline-track-line" aria-hidden="true">
            <span className="track-diamond" />
            <span className="track-diamond" />
            <span className="track-diamond" />
            <span className="track-diamond" />
          </div>
          <div className="timeline-bar" role="tablist" aria-label="Choose a timeline">
            {realms.map((r, i) => {
              const isSelected = i === active;
              return (
                <button
                  ref={(el) => (buttons.current[i] = el)}
                  key={r.id}
                  role="tab"
                  id={`stone-${r.id}`}
                  aria-selected={isSelected}
                  aria-controls="realm-events"
                  tabIndex={isSelected || (active === -1 && i === 0) ? 0 : -1}
                  onKeyDown={(e) => switchTimeline(e, i)}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => selectTimeline(i)}
                  className={`timeline-node ${isSelected ? 'selected' : ''}`}
                  style={{ '--gem': r.color }}
                >
                  <span className="node-icon-wrap" aria-hidden="true">
                    <TimelineIcon id={r.id} />
                  </span>
                  <strong className="node-name">{r.name.toUpperCase()}</strong>
                  <span className="node-sub">{SUBTITLES[r.id]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Standalone Search & Filter Toolbar */}
      {standalone && (
        <div className="event-toolbar">
          <label className="event-search">
            <span aria-hidden="true">&#9906;</span>
            <input
              aria-label="Search events"
              placeholder="Search your next challenge..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search">
                &#215;
              </button>
            )}
          </label>
          <button
            className={active === -1 ? 'filter-button on' : 'filter-button'}
            aria-pressed={active === -1}
            onClick={() => setActive(-1)}
          >
            ALL DIVISIONS
          </button>
          <button
            className={savedOnly ? 'filter-button on' : 'filter-button'}
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly(!savedOnly)}
          >
            MY MISSION <span>{saved.length}</span>
          </button>
        </div>
      )}

      {/* Selected Division Event Cards */}
      <div
        ref={panel}
        id="realm-events"
        role={active === -1 ? 'region' : 'tabpanel'}
        aria-labelledby={active === -1 ? 'all-realms-title' : `stone-${realm.id}`}
        tabIndex={0}
        className="realm-panel"
      >
        <div className="realm-heading">
          <div>
            <p className="archive-eyebrow">
              {realm?.domain || 'EVERY DIVISION. EVERY CHALLENGE.'}
            </p>
            <h3 id="all-realms-title">
              {savedOnly
                ? 'Your mission shortlist'
                : realm
                ? `${realm.name} Division`
                : 'All divisions'}
              <span> / {String(results.length).padStart(2, '0')}</span>
            </h3>
            <p className="realm-quote">
              {savedOnly
                ? 'Saved on this device. Official registration opens soon.'
                : realm?.quote || 'Find the event that brings out your extraordinary.'}
            </p>
          </div>
          <p className="programme-note">
            PROVISIONAL PROGRAMME
            <br />
            <span>Official events &amp; registration coming soon</span>
          </p>
        </div>
        <p className="sr-only" role="status">
          {results.length} events found
        </p>

        <div className="event-grid">
          {results.map(({ item, realm: r, number }) => (
            <button
              className="event-card"
              key={item[0]}
              style={{ '--stone': r.color }}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                setEvent({ item, realm: r });
              }}
            >
              <div className="event-card-top">
                <span>
                  {r.id.slice(0, 3).toUpperCase()} / 0{number}
                </span>
                <span>{saved.includes(item[0]) ? '◆' : '↗'}</span>
              </div>
              <span className="event-category">{item[2]}</span>
              <h4>{item[0]}</h4>
              <p>{item[1]}</p>
              <span className="event-open">
                {saved.includes(item[0]) ? 'IN YOUR MISSION' : 'VIEW BRIEF'} <span>&#8599;</span>
              </span>
            </button>
          ))}
        </div>

        {!results.length && (
          <div className="event-empty">
            <span>&#8769;</span>
            <h3>{savedOnly ? 'No saved events in this division.' : 'No signal found.'}</h3>
            <p>
              {savedOnly
                ? 'Open an event brief and add it to your mission.'
                : 'Try another search or explore a different division.'}
            </p>
            <button
              className="filter-button"
              onClick={() => {
                setQuery('');
                setSavedOnly(false);
                setActive(-1);
              }}
            >
              EXPLORE ALL EVENTS &#8599;
            </button>
          </div>
        )}
      </div>

      <div className="events-end">
        <span>THE TVA IS WATCHING.</span>
        <p>Give them something to remember.</p>
        <a className="solid-cta" href={standalone ? '#register' : '#/events'}>
          {standalone ? 'REGISTRATION UPDATES' : 'OPEN THE EVENT EXPLORER'} &#8599;
        </a>
      </div>

      {event && (
        <div
          className="event-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEvent(null);
          }}
        >
          <div
            ref={modal}
            className="event-modal"
            style={{ '--stone': event.realm.color }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-title"
            aria-describedby="event-description"
          >
            <button
              className="modal-close"
              onClick={() => setEvent(null)}
              aria-label="Close event details"
            >
              &#215;
            </button>
            <p className="archive-eyebrow">
              {event.realm.name.toUpperCase()} DIVISION / {event.item[2].toUpperCase()}
            </p>
            <h3 id="event-title">{event.item[0]}</h3>
            <p id="event-description">{event.item[1]}</p>
            <div className="brief-facts">
              <div>
                <span>DIVISION</span>
                <strong>{event.realm.era}</strong>
              </div>
              <div>
                <span>ACCESS</span>
                <strong>UPI QR Registration Open</strong>
              </div>
            </div>
            <div className="modal-status">REGISTRATION OPEN</div>
            <p className="modal-note">
              Click below to view the entry fee &amp; UPI QR code, upload your payment proof screenshot, and receive your ticket in your account &amp; email after verification.
            </p>
            <div className="modal-action-row">
              <button
                className="portal-primary-btn"
                onClick={() => {
                  const chosen = event;
                  setEvent(null);
                  setRegisterTarget(chosen);
                }}
              >
                REGISTER IN THIS EVENT →
              </button>
              <button
                className="shortlist-button"
                aria-pressed={saved.includes(event.item[0])}
                onClick={() => toggle(event.item[0])}
              >
                {saved.includes(event.item[0])
                  ? 'SAVED TO MY MISSION - REMOVE'
                  : '+ ADD TO MY MISSION'}
              </button>
            </div>
            <p className="shortlist-explainer" role="status">
              {saved.includes(event.item[0])
                ? 'Saved on this device. Register above to submit payment proof.'
                : 'Or bookmark this event to your shortlist.'}
            </p>
            <span className="modal-footer">
              COMPETE. MASTER YOUR TIMELINE. RESTORE THE TESSERACT.
            </span>
          </div>
        </div>
      )}

      {registerTarget && (
        <RegistrationModal
          event={registerTarget.item}
          realm={registerTarget.realm}
          onClose={() => setRegisterTarget(null)}
        />
      )}
    </section>
  );
}
