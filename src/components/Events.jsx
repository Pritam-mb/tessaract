import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { realms } from './eventData';
import { useShortlist } from '../useShortlist';
import RegistrationModal from './RegistrationModal';
import './Events.css';

const EVENTS_VIDEO = '/assets/tesseract_throne_wheel_timelines_HQ_v3.mp4';
const EVENTS_POSTER = '/assets/events-throne-poster.png';
const TRANSITION_VIDEO = '/assets/tva-timedoor-transition.mp4';

const SUBTITLES = {
  tech: 'CODE & CYBER',
  art: 'DESIGN & MEDIA',
  robotics: 'BOTS & HARDWARE',
  gaming: 'ESPORTS & STRATEGY',
  arena: 'QUESTS & TALENT',
};

const TIMELINE_TITLES = {
  tech: 'TECHNICAL TIMELINE',
  art: 'ART & DESIGN TIMELINE',
  robotics: 'ROBOTICS TIMELINE',
  gaming: 'GAMING TIMELINE',
  arena: 'ARENA TIMELINE',
};

const TIMELINE_ANCHORS = [
  { id: 'tech', pos: 'orb-left-top' },
  { id: 'art', pos: 'orb-left-bottom' },
  { id: 'gaming', pos: 'orb-right-top' },
  { id: 'robotics', pos: 'orb-right-mid' },
  { id: 'arena', pos: 'orb-right-bottom' },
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

export default function Events({ standalone = false }) {
  const [active, setActive] = useState(standalone ? -1 : 0);
  const [hovered, setHovered] = useState(null);
  const [portalJump, setPortalJump] = useState(null);
  const [portalProgress, setPortalProgress] = useState(0);
  const [event, setEvent] = useState(null);
  const [registerTarget, setRegisterTarget] = useState(null);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(location.hash.includes('?saved'));
  const { saved, toggle } = useShortlist();
  const buttons = useRef([]);
  const modal = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);
  const videoRef = useRef(null);
  const portalVideoRef = useRef(null);
  const jumpTimerRef = useRef(null);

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
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    const play = () => video.play().catch(() => {});
    play();
    const unlock = () => {
      if (video.paused) {
        video.muted = true;
        play();
      }
    };
    window.addEventListener('click', unlock, { once: true });
    return () => window.removeEventListener('click', unlock);
  }, []);

  useEffect(() => {
    const sync = () => {
      const only = location.hash.includes('?saved');
      setSavedOnly(only);
      if (only) setActive(-1);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    return () => {
      if (jumpTimerRef.current) clearTimeout(jumpTimerRef.current);
    };
  }, []);

  // Play the 3s TVA Time Door video cleanly + drive loading progress bar
  useEffect(() => {
    if (!portalJump) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setPortalProgress(0);

    const pv = portalVideoRef.current;
    if (pv) {
      pv.defaultMuted = true;
      pv.muted = true;
      pv.currentTime = 0;
      pv.play().catch(() => {});
    }

    const durationMs = 2950;
    const startedAt = performance.now();
    let rafId = null;
    const tick = (now) => {
      const pct = Math.min(100, Math.round(((now - startedAt) / durationMs) * 100));
      setPortalProgress(pct);
      if (pct < 100) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onEsc = (e) => {
      if (e.key === 'Escape') finishPortalJump(portalJump.index);
    };
    document.addEventListener('keydown', onEsc);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onEsc);
    };
  }, [portalJump]);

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

  function finishPortalJump(targetIdx) {
    if (jumpTimerRef.current) {
      clearTimeout(jumpTimerRef.current);
      jumpTimerRef.current = null;
    }
    const target = realms[targetIdx];
    setActive(targetIdx);
    setPortalJump(null);
    if (target) {
      location.hash = `#/timeline/${target.id}`;
    }
  }

  function enterTimelineWithPortal(idx) {
    const target = realms[idx];
    if (!target) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(idx);
      location.hash = `#/timeline/${target.id}`;
      return;
    }
    if (jumpTimerRef.current) clearTimeout(jumpTimerRef.current);
    setPortalJump({ index: idx, realm: target });
    jumpTimerRef.current = setTimeout(() => {
      finishPortalJump(idx);
    }, 3000);
  }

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

  return (
    <section
      id="events"
      className={`events-section ${standalone ? 'event-page' : ''}`}
      style={{ '--stone': realm?.color || '#82cca0' }}
    >
      {/* Full-Bleed Loki Throne & Timeline Streams Video Stage */}
      <div className="multiverse-stage">
        <video
          ref={videoRef}
          className="events-bg-video"
          src={EVENTS_VIDEO}
          poster={EVENTS_POSTER}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          <source src={EVENTS_VIDEO} type="video/mp4" />
        </video>
        <div className="events-video-scrim" aria-hidden="true" />

        {/* Compact Top Header */}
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
            CHOOSE A TIMELINE PORTAL <span aria-hidden="true">·</span> STEP THROUGH THE TIME DOOR
          </p>
        </header>

        {/* Minimal Icon Orbs Placed on Loki's Timeline Streams */}
        <div className="timeline-overlay-stage">
          {TIMELINE_ANCHORS.map((anchor) => {
            const idx = realms.findIndex((r) => r.id === anchor.id);
            const r = realms[idx];
            const isActive = idx === focusIndex;
            return (
              <button
                key={r.id}
                type="button"
                className={`timeline-orb-btn ${anchor.pos} ${isActive ? 'active' : ''}`}
                style={{ '--gem': r.color }}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => enterTimelineWithPortal(idx)}
                aria-label={`Enter ${TIMELINE_TITLES[r.id]} (${SUBTITLES[r.id]})`}
              >
                <span className="orb-ring" aria-hidden="true">
                  <span className="orb-core">
                    <TimelineIcon id={r.id} />
                  </span>
                </span>
                <span className="orb-label">{r.name.toUpperCase()}</span>
                <span className="orb-hint">{SUBTITLES[r.id]}</span>
              </button>
            );
          })}

          <button
            type="button"
            className="explore-timelines-btn"
            onClick={() => enterTimelineWithPortal(active === -1 ? 0 : active)}
          >
            <span>ENTER PORTAL</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* Bottom 5-Node Timeline Selector Bar */}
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
                  onClick={() => enterTimelineWithPortal(i)}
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
            ONLINE QR REGISTRATION
            <br />
            <span>Select any event to register &amp; upload proof</span>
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
                {saved.includes(item[0]) ? 'IN YOUR MISSION' : 'VIEW & REGISTER'} <span>&#8599;</span>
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

      {/* TVA Time Door Video Transition Overlay */}
      {portalJump && (
        <div
          className="timedoor-transition"
          style={{ '--stone': portalJump.realm.color }}
          role="dialog"
          aria-modal="true"
          aria-label={`Moving to ${TIMELINE_TITLES[portalJump.realm.id]}`}
        >
          <video
            ref={portalVideoRef}
            className="timedoor-video"
            src={TRANSITION_VIDEO}
            autoPlay
            muted
            playsInline
            aria-hidden="true"
          />
          <div className="timedoor-hud">
            <p className="timedoor-kicker">TVA TIME GATE // STABILIZING CORRIDOR</p>
            <div className="timedoor-icon-badge" aria-hidden="true">
              <TimelineIcon id={portalJump.realm.id} />
            </div>
            <p className="timedoor-moving">ENTERING THE TIME GATE TO</p>
            <h3 className="timedoor-target">{TIMELINE_TITLES[portalJump.realm.id]}</h3>
            <p className="timedoor-sub">{SUBTITLES[portalJump.realm.id]} · LOADING 05 EVENTS</p>
            <div className="timedoor-loader" role="progressbar" aria-valuenow={portalProgress} aria-valuemin={0} aria-valuemax={100}>
              <div className="timedoor-loader-track">
                <div className="timedoor-loader-fill" style={{ width: `${portalProgress}%` }} />
              </div>
              <div className="timedoor-loader-meta">
                <span>{portalProgress < 35 ? 'OPENING TIME DOOR...' : portalProgress < 75 ? 'LOCKING BRANCH COORDINATES...' : 'CROSSING THRESHOLD...'}</span>
                <strong>{String(portalProgress).padStart(2, '0')}%</strong>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="timedoor-skip"
            onClick={() => finishPortalJump(portalJump.index)}
          >
            SKIP PORTAL →
          </button>
        </div>
      )}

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
              Click below to view the entry fee &amp; UPI QR code, upload your payment proof
              screenshot, and receive your ticket in your account &amp; email after verification.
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
