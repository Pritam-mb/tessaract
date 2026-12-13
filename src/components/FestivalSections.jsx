import React from 'react';
import './FestivalSections.css';

const faqs = [
  [
    'What is Tesseract 2.0?',
    'Tesseract 2.0 is the annual technology and multiverse festival hosted by Guru Nanak Institute of Technology (GNIT), Kolkata, featuring 25 events across five divisions: Tech, Art, Robotics, Gaming, and Arena.',
  ],
  [
    'How do the five divisions work?',
    'Each division opens into five specialized competitions inside the Events tab. Pick any domain on the Loki timeline wheel to jump straight to its events and register directly.',
  ],
  [
    'How do I register and receive my ticket?',
    'Create a participant account (verified instantly with a 3-digit email OTP), select your event & entry tier, pay the fee using the displayed UPI QR code, and upload your payment screenshot. Once organizers verify your payment, your digital QR pass arrives by email and unlocks inside My Tickets.',
  ],
  [
    'When and where is the festival?',
    'Tesseract 2.0 takes place at Guru Nanak Institute of Technology, 157/F Nilgunj Road, Panihati, Kolkata. Watch the live countdown on the dashboard and use the campus map below for directions.',
  ],
  [
    'Can I take part in more than one event?',
    'Yes. You can register for multiple events across different divisions or bookmark favorites into My Mission first. Just check event schedules once finalized so rounds do not overlap.',
  ],
  [
    'How do I track my payment verification status?',
    'Sign in anytime and open My Tickets (#/account) from the top bar. You will see whether your payment proof is awaiting verification or confirmed with a scannable entry pass.',
  ],
];

export default function FestivalSections() {
  return (
    <section id="faq" className="festival-section faq-section">
      <div className="section-kicker reveal">
        03 / VARIANT FIELD GUIDE <span>QUESTIONS, ANSWERED</span>
      </div>
      <div className="faq-layout">
        <div className="faq-sticky-head reveal">
          <h2>
            BEFORE YOU
            <br />
            <em>CROSS OVER.</em>
          </h2>
          <p className="faq-sticky-note">
            Everything you need to know about entering the 5 divisions, UPI QR registration, payment verification, and your digital pass.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map(([q, a]) => (
            <details className="reveal" key={q}>
              <summary>
                {q}
                <span>+</span>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FestivalFooter() {
  const socials = [
    {
      name: 'Instagram',
      handle: '@tesseract.gnit',
      href: 'https://instagram.com',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      handle: 'GNIT Tesseract',
      href: 'https://youtube.com',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="20" height="14" rx="4" />
          <polygon points="10 9 16 12 10 15 10 9" fill="currentColor" />
        </svg>
      ),
    },
    {
      name: 'LinkedIn',
      handle: 'Tesseract GNIT',
      href: 'https://linkedin.com',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="3" />
          <line x1="8" y1="11" x2="8" y2="17" />
          <circle cx="8" cy="7.5" r="0.8" fill="currentColor" />
          <path d="M12 17v-6m0 2a3 3 0 0 1 6 0v4" />
        </svg>
      ),
    },
    {
      name: 'X',
      handle: '@tesseract_gnit',
      href: 'https://x.com',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      ),
    },
    {
      name: 'Email',
      handle: 'tesseract.2k26@gmail.com',
      href: 'mailto:tesseract.2k26@gmail.com',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <polyline points="2 6 12 13 22 6" />
        </svg>
      ),
    },
  ];

  return (
    <footer className="site-footer">
      <div className="footer-main-grid">
        <div className="footer-col-brand">
          <a className="footer-brand" href="#home">
            <img
              src="/assets/tesseract-logo.png"
              alt=""
              className="footer-brand-logo"
              width="34"
              height="34"
              aria-hidden="true"
              draggable="false"
            />
            TESSERACT <span>2.0</span>
          </a>
          <p className="footer-tagline">Multiple timelines. One tech fest.</p>
          <p className="footer-address">
            Guru Nanak Institute of Technology (GNIT)
            <br />
            157/F Nilgunj Road, Panihati, Kolkata – 700114
          </p>

          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#/events">Events ↗</a>
            <a href="#/account">My Tickets</a>
            <a href="#/admin">Admin Queue</a>
            <a href="#about">What is Tesseract</a>
            <a href="#faq">FAQ</a>
            <a href="#home">Origin ↑</a>
          </nav>

          <div className="footer-dev-team" aria-label="Development team">
            <span className="footer-sublabel">DEV TEAM // BUILT BY</span>
            <div className="dev-team-links">
              <a
                href="https://pritam21.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-chip"
              >
                <strong>PRITAM</strong>
                <small>pritam21.vercel.app ↗</small>
              </a>
              <a
                href="https://subarnamaity.xyz/"
                target="_blank"
                rel="noopener noreferrer"
                className="dev-chip"
              >
                <strong>SUBARNA</strong>
                <small>subarnamaity.xyz ↗</small>
              </a>
            </div>
          </div>

          <div className="footer-socials" aria-label="Social media handles">
            <span className="footer-sublabel">CONNECT ACROSS TIMELINES</span>
            <div className="social-links-grid">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target={s.href.startsWith('http') ? '_blank' : undefined}
                  rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="social-chip"
                >
                  <span className="social-icon" aria-hidden="true">
                    {s.icon}
                  </span>
                  <span>
                    <strong>{s.name}</strong>
                    <small>{s.handle}</small>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-col-map">
          <div className="footer-map-head">
            <span className="footer-sublabel">TVA PORTAL COORDINATES // CAMPUS MAP</span>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Guru+Nanak+Institute+of+Technology+Panihati+Kolkata"
              target="_blank"
              rel="noopener noreferrer"
              className="map-external-link"
            >
              OPEN IN MAPS ↗
            </a>
          </div>
          <div className="footer-map-frame">
            <iframe
              title="Guru Nanak Institute of Technology Kolkata Location Map"
              src="https://maps.google.com/maps?q=Guru%20Nanak%20Institute%20of%20Technology%20Panihati%20Kolkata&t=&z=15&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>GNIT · KOLKATA</span>
        <span>STUDENT FESTIVAL · MULTIVERSE EDITION</span>
        <span>FOR ALL TIME. ALWAYS.</span>
      </div>
    </footer>
  );
}
