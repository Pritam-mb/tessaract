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
      if (e.key === 'ArrowRight') setPageIndex((p) => (p + 1) % total);
      if (e.key === 'ArrowLeft') setPageIndex((p) => (p - 1 + total) % total);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total, registerEvent]);

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'all' }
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

      {/* One-by-One Event Pagination Bar */}
      <div className="pager-strip">
        <div className="pager-tabs" role="tablist" aria-label="Events in this timeline">
          {realm.events.map((ev, idx) => (
            <button
              key={ev[0]}
              type="button"
              role="tab"
              aria-selected={idx === pageIndex}
              className={`pager-step-btn ${idx === pageIndex ? 'active' : ''}`}
              onClick={() => setPageIndex(idx)}
            >
              <span>{String(idx + 1).padStart(2, '0')}</span>
              <small>{ev[0]}</small>
            </button>
          ))}
        </div>
        <span className="pager-counter">
          EVENT {stepNo} OF {totalNo}
        </span>
      </div>

      {/* Single Paginated Event Showcase Card */}
      <div className="timeline-sequence single-view">
        <article ref={cardRef} key={`${realm.id}-${item[0]}`} className="sequence-card">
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

        {/* Bottom Prev / Next Event Pagination Controls */}
        <div className="pager-nav">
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
