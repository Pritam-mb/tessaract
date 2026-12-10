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
        { autoAlpha: 0, x: 18 },
        { autoAlpha: 1, x: 0, duration: 0.34, ease: 'power2.out', clearProps: 'all' }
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

      {/* Two-Section Parallel View: TemPad Navigator (Left) + Event Card (Right) */}
      <div className="tempad-parallel-grid">
        {/* LEFT SECTION: TVA TemPad with Miss Minutes + Interactive CRT Event Menu */}
        <div className="tempad-column">
          <div className="tempad-console-bar">
            <span className="tempad-console-tag">TVA TEMPAD // MISS MINUTES OS</span>
            <span className="tempad-console-slot">
              NODE {stepNo} OF {totalNo}
            </span>
          </div>

          <div className="tempad-stage">
            <img
              src="/assets/tva-tempad-shell.jpg"
              alt="TVA TemPad with Miss Minutes pointing to timeline events"
              className="tempad-hardware-img"
              draggable="false"
            />

            {/* Subtle CRT scanline sheen over screen window */}
            <div className="tempad-crt-scanlines" aria-hidden="true" />

            {/* Interactive Menu Box inside CRT screen right of Miss Minutes */}
            <div
              className="tempad-menu-box"
              role="tablist"
              aria-label={`${realm.name} events on TemPad`}
            >
              {realm.events.map((ev, idx) => {
                const active = idx === pageIndex;
                return (
                  <button
                    key={ev[0]}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`tempad-menu-btn ${active ? 'active' : ''}`}
                    onClick={() => setPageIndex(idx)}
                    title={ev[0]}
                  >
                    <span className="tempad-menu-star" aria-hidden="true">
                      *
                    </span>
                    <span className="tempad-menu-label">{ev[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* Bottom CRT Coordinate & Date Telemetry */}
            <div className="tempad-crt-footer" aria-hidden="true">
              <span>04.12.2026</span>
              <span>22.69°N\88.37°E</span>
            </div>

            {/* Bottom-right Classic TVA CRT Emblem */}
            <div className="tempad-crt-tva" aria-hidden="true">
              <span>TVA</span>
            </div>
          </div>

          <div className="tempad-helper-bar">
            <span>SELECT ANY * EVENT ON THE TEMPAD OR PRESS ↑ / ↓</span>
            <span className="tempad-division-code">{realm.name.toUpperCase()} SECTOR</span>
          </div>
        </div>

        {/* RIGHT SECTION: Active Event Card */}
        <div className="event-detail-column">
          <article
            ref={cardRef}
            key={`${realm.id}-${item[0]}`}
            className="sequence-card tempad-event-card"
          >
            <div className="sequence-card-head">
              <div>
                <span className="sequence-category">
                  {realm.name.toUpperCase()} // {item[2].toUpperCase()}
                </span>
                <h2>{item[0]}</h2>
              </div>
              <span className="sequence-step-tag">
                EVENT {stepNo} / {totalNo}
              </span>
            </div>

            <p className="sequence-lead">{item[1]}</p>
            <p className="sequence-full-desc">{item[3] || item[1]}</p>

            <div className="sequence-meta-strip">
              <div>
                <span>PARTICIPATION OPTIONS</span>
                <strong>{tierSummary}</strong>
              </div>
              <div>
                <span>REGISTRATION FLOW</span>
                <strong>Select Tier → Scan UPI QR → Upload Proof → Ticket by Email</strong>
              </div>
            </div>

            <div className="sequence-actions">
              <button
                type="button"
                className="portal-primary-btn"
                onClick={() => setRegisterEvent(item)}
              >
                REGISTER IN THIS EVENT →
              </button>
              <button
                type="button"
                className="portal-secondary-btn"
                aria-pressed={isSaved}
                onClick={() => toggle(item[0])}
              >
                {isSaved ? '◆ SAVED TO MY MISSION' : '+ SAVE TO MY MISSION'}
              </button>
            </div>
          </article>

          <div className="pager-nav tempad-pager-nav">
            <button
              type="button"
              className="pager-nav-btn"
              onClick={() => setPageIndex(prevIdx)}
            >
              <span>← PREVIOUS EVENT</span>
              <strong>{realm.events[prevIdx][0]}</strong>
            </button>
            <button
              type="button"
              className="pager-nav-btn next"
              onClick={() => setPageIndex(nextIdx)}
            >
              <span>NEXT EVENT →</span>
              <strong>{realm.events[nextIdx][0]}</strong>
            </button>
          </div>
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
