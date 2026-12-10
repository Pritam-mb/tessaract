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
  const { saved, toggle } = useShortlist();
  const [registerEvent, setRegisterEvent] = useState(null);
  const listRef = useRef(null);

  useEffect(() => {
    document.title = `${TIMELINE_TITLES[realm.id] || realm.name} | Tesseract 2.0`;
  }, [realm]);

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.timeline-event-row',
        { autoAlpha: 0, x: -24 },
        { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', clearProps: 'all' }
      );
    }, listRef);
    return () => ctx.revert();
  }, [realm.id]);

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
        <div className="segment-stats">
          <span>0{realm.events.length} EVENTS IN THIS BRANCH</span>
          <span>·</span>
          <span>ONLINE QR REGISTRATION OPEN</span>
        </div>
      </header>

      <div ref={listRef} className="timeline-sequence">
        {realm.events.map((item, idx) => {
          const pricing = getEventPricing(item[0]);
          const isSaved = saved.includes(item[0]);
          const tierSummary = pricing.tiers.map((t) => t.label).join(' · ');
          const stepNo = String(idx + 1).padStart(2, '0');

          return (
            <article key={item[0]} className="timeline-event-row">
              <div className="sequence-rail" aria-hidden="true">
                <span className="sequence-dot">{stepNo}</span>
                {idx < realm.events.length - 1 && <span className="sequence-line" />}
              </div>

              <div className="sequence-card">
                <div className="sequence-card-head">
                  <div>
                    <span className="sequence-category">
                      {realm.name.toUpperCase()} // {item[2].toUpperCase()}
                    </span>
                    <h2>{item[0]}</h2>
                  </div>
                  <span className="sequence-step-tag">EVENT {stepNo} / 05</span>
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
              </div>
            </article>
          );
        })}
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
