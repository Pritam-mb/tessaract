import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { realms, getEventPricing } from './eventData';
import { useShortlist } from '../useShortlist';
import RegistrationModal from './RegistrationModal';
import './TimelinePage.css';

const TIMELINE_TITLES = {
  tech: 'TECHNICAL TIMELINE',
  art: 'ART & DESIGN TIMELINE',
  robotics: 'ROBOTICS TIMELINE',
  gaming: 'GAMING TIMELINE',
  arena: 'ARENA TIMELINE',
};

export default function TimelinePage({ divisionId }) {
  const activeIndex = Math.max(
    0,
    realms.findIndex((r) => r.id === divisionId)
  );
  const realm = realms[activeIndex] || realms[0];
  const [pageIndex, setPageIndex] = useState(0);
  const { saved, toggle } = useShortlist();
  const [registerEvent, setRegisterEvent] = useState(null);
  const cardRef = useRef(null);

  const total = realm.events.length;
  const item = realm.events[pageIndex] || realm.events[0];
  const pricing = getEventPricing(item[0]);
  const isSaved = saved.includes(item[0]);
  const tierSummary = pricing.tiers.map((t) => t.label).join(' · ');
  const stepNo = String(pageIndex + 1).padStart(2, '0');
  const totalNo = String(total).padStart(2, '0');

  useEffect(() => {
    setPageIndex(0);
    document.title = `${TIMELINE_TITLES[realm.id] || realm.name} | Tesseract 2.0`;
  }, [realm.id, realm.name]);

  useEffect(() => {
    const onKey = (e) => {
      if (registerEvent) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (e.key === 'ArrowDown') e.preventDefault();
        setPageIndex((p) => (p + 1) % total);
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (e.key === 'ArrowUp') e.preventDefault();
        setPageIndex((p) => (p - 1 + total) % total);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total, registerEvent]);

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'all' }
      );
    });
    return () => ctx.revert();
  }, [realm.id, pageIndex]);

  const prevIdx = (pageIndex - 1 + total) % total;
  const nextIdx = (pageIndex + 1) % total;

  return (
    <section
      className="timeline-segment-page"
      style={{ '--stone': realm.color }}
    >
      <div className="segment-backdrop-glow" aria-hidden="true" />

      <div className="segment-topbar">
        <a href="#events" className="segment-back-link">
          ← BACK TO MULTIVERSE
        </a>
        <nav className="segment-switcher" aria-label="Switch timeline division">
          {realms.map((r) => (
            <a
              key={r.id}
              href={`#/timeline/${r.id}`}
              className={`segment-pill ${r.id === realm.id ? 'active' : ''}`}
              style={{ '--gem': r.color }}
              aria-current={r.id === realm.id ? 'page' : undefined}
            >
              {r.name.toUpperCase()}
            </a>
          ))}
        </nav>
      </div>

      <header className="segment-header">
        <p className="portal-eyebrow">
          TVA BRANCH ACCESS // {realm.domain}
        </p>
        <h1>{TIMELINE_TITLES[realm.id] || `${realm.name.toUpperCase()} TIMELINE`}</h1>
        <p className="segment-quote">{realm.quote}</p>
      </header>

      {/* Unified TVA TemPad Console: Miss Minutes + All Events + Pagination + Event Card all inside ONE screen */}
      <div className="tempad-device-shell" role="region" aria-label="TVA TemPad Event Console">
        {/* Left Metallic Grip Module matching reference TemPad */}
        <div className="tempad-grip-module" aria-hidden="true">
          <div className="tempad-grip-cap top" />
          <div className="tempad-grip-well">
            <div className="tempad-crescent-ring" />
          </div>
          <div className="tempad-grip-cap bottom" />
        </div>

        {/* Main Brushed-Metal CRT Body */}
        <div className="tempad-chassis-body">
          <div className="tempad-crt-monitor">
            <div className="crt-scanline-layer" aria-hidden="true" />

            {/* Top CRT Status & Pagination Tabs Bar inside TemPad */}
            <div className="crt-top-bar">
              <div className="crt-top-status">
                <span className="crt-pulse-dot" aria-hidden="true" />
                <span>MISS MINUTES OS // {realm.name.toUpperCase()}</span>
              </div>

              <div className="crt-pagination-tabs" role="tablist" aria-label="Event page numbers">
                {realm.events.map((ev, idx) => {
                  const active = idx === pageIndex;
                  return (
                    <button
                      key={`tab-${ev[0]}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`crt-page-tab ${active ? 'active' : ''}`}
                      onClick={() => setPageIndex(idx)}
                      title={ev[0]}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>

              <span className="crt-top-counter">
                FILE {stepNo}/{totalNo}
              </span>
            </div>

            {/* Inner CRT Split: Miss Minutes + Event List (Left) | Event Details Card (Right) */}
            <div className="crt-interior-grid">
              {/* Left Pane inside TemPad CRT: Miss Minutes + * Event Selector + Prev/Next */}
              <div className="crt-left-pane">
                <div className="crt-miss-row">
                  <div className="crt-left-glyphs" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <img
                    src="/assets/miss-minutes-crt.png"
                    alt="Miss Minutes pointing toward the timeline events"
                    className="crt-miss-minutes-img"
                    draggable="false"
                  />
                </div>

                <div
                  className="crt-event-menu"
                  role="tablist"
                  aria-label={`${realm.name} events inside TemPad`}
                >
                  <div className="crt-menu-heading">BRANCH EVENTS ({totalNo})</div>
                  {realm.events.map((ev, idx) => {
                    const active = idx === pageIndex;
                    return (
                      <button
                        key={ev[0]}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        className={`crt-menu-item ${active ? 'active' : ''}`}
                        onClick={() => setPageIndex(idx)}
                      >
                        <span className="crt-menu-star" aria-hidden="true">
                          *
                        </span>
                        <span className="crt-menu-name">{ev[0]}</span>
                        <span className="crt-menu-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Prev / Next Quick Stepper inside TemPad CRT */}
                <div className="crt-step-controls">
                  <button
                    type="button"
                    className="crt-step-btn"
                    onClick={() => setPageIndex(prevIdx)}
                  >
                    ← PREV
                  </button>
                  <span className="crt-step-hint">↑ / ↓ SWITCH</span>
                  <button
                    type="button"
                    className="crt-step-btn"
                    onClick={() => setPageIndex(nextIdx)}
                  >
                    NEXT →
                  </button>
                </div>
              </div>

              {/* Right Pane inside TemPad CRT: Full Active Event Briefing */}
              <article
                ref={cardRef}
                key={`${realm.id}-${item[0]}`}
                className="crt-event-window"
              >
                <div className="crt-event-head">
                  <div>
                    <span className="crt-event-category">
                      {realm.name.toUpperCase()} // {item[2].toUpperCase()}
                    </span>
                    <h2>{item[0]}</h2>
                  </div>
                  <span className="crt-event-badge">
                    NODE {stepNo} / {totalNo}
                  </span>
                </div>

                <p className="crt-event-lead">{item[1]}</p>
                <p className="crt-event-desc">{item[3] || item[1]}</p>

                <div className="crt-meta-box">
                  <div>
                    <span>PARTICIPATION OPTIONS</span>
                    <strong>{tierSummary}</strong>
                  </div>
                  <div>
                    <span>REGISTRATION FLOW</span>
                    <strong>Select Tier → Scan UPI QR → Upload Proof → Email Ticket</strong>
                  </div>
                </div>

                <div className="crt-event-actions">
                  <button
                    type="button"
                    className="crt-register-btn"
                    onClick={() => setRegisterEvent(item)}
                  >
                    REGISTER IN THIS EVENT →
                  </button>
                  <button
                    type="button"
                    className={`crt-save-btn ${isSaved ? 'saved' : ''}`}
                    aria-pressed={isSaved}
                    onClick={() => toggle(item[0])}
                  >
                    {isSaved ? '◆ SAVED TO MISSION' : '+ SAVE TO MY MISSION'}
                  </button>
                </div>
              </article>
            </div>

            {/* Bottom Telemetry Bar inside TemPad CRT */}
            <div className="crt-bottom-footer" aria-hidden="true">
              <div className="crt-coords">
                <span>04.12.2026</span>
                <span>22.69°N \ 88.37°E</span>
                <span>GNIT · KOLKATA</span>
              </div>
              <div className="crt-tva-emblem">TVA</div>
            </div>
          </div>

          <span className="tempad-stamped-tva" aria-hidden="true">
            TVA
          </span>
        </div>
      </div>

      {registerEvent && (
        <RegistrationModal
          event={registerEvent}
          realm={realm}
          onClose={() => setRegisterEvent(null)}
        />
      )}
    </section>
  );
}
