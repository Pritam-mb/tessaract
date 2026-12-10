import React from 'react';
import './FestivalSections.css';

const chapters = [
  [
    '01',
    'THE FRACTURE',
    'LOKI / SACRED TIMELINE',
    'The Tesseract splits the timeline into five distinct branches.',
    'One stolen artifact shattered the TVA archive into parallel frequencies. Every branch now guards its own proving ground of code, art, machines, esports, and live stage.',
    '#52bdff',
    (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" />
        <polyline points="6,11 18,18 30,11" />
        <line x1="18" y1="18" x2="18" y2="32" />
      </svg>
    ),
  ],
  [
    '02',
    'THE FIVE DIVISIONS',
    'TECH · ART · ROBOTICS · GAMING · ARENA',
    'Twenty-five competitions await across the multiverse.',
    'Step through any Time Door into Super Coder, CTF, Robo War, Valorant, UI/UX Design, or twenty other battles crafted for builders, thinkers, and competitors.',
    '#ff6b78',
    (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="18" cy="18" r="12" strokeDasharray="4 3" />
        <circle cx="18" cy="18" r="6" />
        <line x1="18" y1="2" x2="18" y2="9" />
        <line x1="18" y1="27" x2="18" y2="34" />
        <line x1="2" y1="18" x2="9" y2="18" />
        <line x1="27" y1="18" x2="34" y2="18" />
      </svg>
    ),
  ],
  [
    '03',
    'THE TRIALS',
    'VERIFY · COMPETE · CONQUER',
    'Claim your entry pass and step into the arena.',
    'Verify your variant account via 3-digit email OTP, lock in your event tier via UPI QR, and unlock your verified digital pass inside My Tickets.',
    '#65db9e',
    (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="18,4 32,18 18,32 4,18" />
        <polyline points="12,18 16,22 25,13" />
      </svg>
    ),
  ],
  [
    '04',
    'THE CONVERGENCE',
    'GNIT KOLKATA // FINALE',
    'All branches meet on one campus.',
    'Coders, artists, robot builders, and squad leaders converge at Guru Nanak Institute of Technology to claim glory across Tesseract 2.0.',
    '#f4cd71',
    (
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="18" cy="18" r="13" />
        <polygon points="18,8 21,15 28,18 21,21 18,28 15,21 8,18 15,15" />
      </svg>
    ),
  ],
];

const crewTeams = [
  {
    no: '01',
    title: 'THE ARCHITECTS',
    role: 'ORGANISATION & OPERATIONS',
    body: 'Coordinating timelines, schedules, venues, and hospitality so every division runs like clockwork.',
    accent: '#52bdff',
    sigil: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polygon points="24,4 42,14 42,34 24,44 6,34 6,14" />
        <polygon points="24,12 35,18 35,30 24,36 13,30 13,18" />
      </svg>
    ),
  },
  {
    no: '02',
    title: 'THE BUILDERS',
    role: 'TECHNOLOGY & ARENA ENGINEERING',
    body: 'Powering the digital portal, bots arenas, esports servers, and technical challenge tracks.',
    accent: '#65db9e',
    sigil: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="24" cy="24" r="17" strokeDasharray="5 4" />
        <polyline points="17,19 12,24 17,29" />
        <polyline points="31,19 36,24 31,29" />
        <line x1="26" y1="16" x2="22" y2="32" />
      </svg>
    ),
  },
  {
    no: '03',
    title: 'THE STORYTELLERS',
    role: 'DESIGN, MEDIA & COMMUNITY',
    body: 'Crafting the multiverse visual identity, photography, reels, and campus energy.',
    accent: '#bc8aff',
    sigil: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="24" cy="24" r="7" />
        <path d="M24 5v8M24 35v8M5 24h8M35 24h8M10.5 10.5l5.5 5.5M32 32l5.5 5.5M37.5 10.5L32 16M16 32l-5.5 5.5" />
      </svg>
    ),
  },
];

const faqs = [
  [
    'What is Tesseract 2.0?',
    'Tesseract 2.0 is the annual technology and multiverse festival hosted by Guru Nanak Institute of Technology (GNIT), Kolkata, featuring 25 events across five divisions: Tech, Art, Robotics, Gaming, and Arena.',
  ],
  [
    'How do the five divisions work?',
    'Each division opens a Time Door into five specialized competitions. Pick any division on the Events timeline to inspect its events one by one with full rules context and register directly.',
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
    <>
      {/* 03 / Chronicles */}
      <section id="chronicles" className="festival-section chronicles">
        <div className="section-kicker reveal">
          03 / THE SACRED CHRONICLES <span>FOLLOW THE BRANCH</span>
        </div>
        <div className="section-intro reveal">
          <h2>
            EVERY BRANCH.
            <br />A NEW <em>DESTINY.</em>
          </h2>
          <p>
            From the TVA throne room to five live proving grounds, one artifact connects every challenge. This season, you step inside the multiverse.
          </p>
        </div>
        <div className="chapter-list">
          {chapters.map(([no, title, era, lead, body, color, icon]) => (
            <article
              key={no}
              className="chapter reveal"
              style={{ '--chapter': color }}
            >
              <div className="chapter-marker" aria-hidden="true" />
              <span className="chapter-no">{no}</span>
              <div>
                <p className="micro-label">{era}</p>
                <h3>{title}</h3>
                <h4>{lead}</h4>
                <p>{body}</p>
              </div>
              <span className="chapter-symbol" aria-hidden="true">
                {icon}
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* Variant Callout Banner */}
      <section className="festival-banner reveal">
        <p>TVA TEMPORAL DISRUPTION // VARIANT DETECTED</p>
        <h2>
          THAT’S WHAT MAKES
          <br />
          YOU A <em>VARIANT.</em>
        </h2>
        <div className="banner-cta-row">
          <a className="portal-primary-btn" href="#/events">
            EXPLORE ALL 25 EVENTS →
          </a>
          <a className="portal-secondary-btn" href="#/account">
            OPEN MY TICKETS
          </a>
        </div>
        <span className="banner-orbit" aria-hidden="true" />
      </section>

      {/* 04 / Allies & Host */}
      <section id="sponsors" className="festival-section partners">
        <div className="section-kicker reveal">
          04 / ALLIES ACROSS REALITIES <span>PARTNERSHIPS</span>
        </div>
        <div className="section-intro reveal">
          <h2>
            GREAT IDEAS NEED
            <br />
            <em>POWERFUL ALLIES.</em>
          </h2>
          <p>
            Partner with GNIT’s flagship student tech fest and connect directly with developers, builders, and innovators across campuses.
          </p>
        </div>

        <div className="partner-grid reveal">
          <div className="host-partner">
            <div>
              <span>HOST INSTITUTION</span>
              <strong>GNIT</strong>
              <p>
                Guru Nanak Institute of Technology
                <br />
                157/F Nilgunj Road, Panihati, Kolkata – 700114
              </p>
            </div>
            <div className="host-badges">
              <span>25 EVENTS</span>
              <span>5 DIVISIONS</span>
              <span>ONE CAMPUS</span>
            </div>
          </div>

          <div className="partner-announcement">
            <div>
              <div className="partner-status-row">
                <span className="signal-dot" />
                <p>PARTNER TRANSMISSION OPEN</p>
              </div>
              <h3>Join the Tesseract 2.0 Alliance.</h3>
              <p>
                Official sponsor and community collaborator slots are open. Reach out to co-brand stages, arenas, esports brackets, or developer tracks.
              </p>
              <div className="partner-tiers">
                <div className="partner-tier-slot">
                  <span>TIER 01</span>
                  <strong>Title Partner</strong>
                </div>
                <div className="partner-tier-slot">
                  <span>TIER 02</span>
                  <strong>Division Sponsor</strong>
                </div>
                <div className="partner-tier-slot">
                  <span>TIER 03</span>
                  <strong>Community Ally</strong>
                </div>
              </div>
            </div>
            <div className="partner-actions">
              <a className="portal-primary-btn" href="mailto:tesseract.2k26@gmail.com?subject=Tesseract%202.0%20Sponsorship%20Inquiry">
                BECOME A PARTNER →
              </a>
              <a className="portal-secondary-btn" href="#faq">
                FESTIVAL GUIDE
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 05 / Crew */}
      <section id="team" className="festival-section team-section">
        <div className="section-kicker reveal">
          05 / THE PEOPLE BEHIND THE PORTAL <span>THE COLLECTIVE</span>
        </div>
        <div className="section-intro reveal">
          <h2>
            BUILT BY STUDENTS.
            <br />
            <em>FOR THE EXTRAORDINARY.</em>
          </h2>
          <p>
            Every timeline, arena, and portal runs on student passion, engineering grit, and creative obsession across GNIT.
          </p>
        </div>

        <div className="crew-grid">
          {crewTeams.map((crew) => (
            <article
              className="crew-card reveal"
              key={crew.no}
              style={{ '--crew-accent': crew.accent }}
            >
              <span className="micro-label">CREW // {crew.no}</span>
              <div className="crew-sigil" aria-hidden="true">
                {crew.sigil}
              </div>
              <h3>{crew.title}</h3>
              <p className="crew-role">{crew.role}</p>
              <p>{crew.body}</p>
              <small>Core team roster updating soon</small>
            </article>
          ))}
        </div>
      </section>

      {/* 06 / Variant Field Guide (FAQ) */}
      <section id="faq" className="festival-section faq-section">
        <div className="section-kicker reveal">
          06 / VARIANT FIELD GUIDE <span>QUESTIONS, ANSWERED</span>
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

      {/* Final Portal Callout */}
      <section id="register" className="join-section reveal">
        <p className="micro-label">YOUR TIMELINE STARTS HERE</p>
        <h2>
          DARE TO
          <br />
          <em>DISRUPT.</em>
        </h2>
        <p>The Time Doors are open. Pick your division, submit your proof, and claim your pass.</p>
        <div className="join-actions">
          <a className="portal-primary-btn" href="#/events">
            EXPLORE EVENTS &amp; REGISTER →
          </a>
          <a className="portal-secondary-btn" href="#/account">
            VIEW MY TICKETS
          </a>
        </div>
        <small>Verified via Email OTP · Instant Organizer Queue · Digital QR Pass</small>
      </section>
    </>
  );
}

export function FestivalFooter(){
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
          <a className="footer-brand" href="#home">TESSERACT <span>2.0</span></a>
          <p className="footer-tagline">Multiple timelines. One tech fest.</p>
          <p className="footer-address">
            Guru Nanak Institute of Technology (GNIT)<br />
            157/F Nilgunj Road, Panihati, Kolkata – 700114
          </p>

          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#/events">Events ↗</a>
            <a href="#/account">My Tickets</a>
            <a href="#/admin">Admin Queue</a>
            <a href="#faq">Field guide</a>
            <a href="#team">Our team</a>
            <a href="#home">Origin ↑</a>
          </nav>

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
                  <span className="social-icon" aria-hidden="true">{s.icon}</span>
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
