import React from 'react';
import './About.css';

export default function About() {
  return (
    <section id="about" className="about-section">
      <img
        className="origin-background"
        src="/assets/ob-workshop.jpg"
        alt="Ouroboros in TVA Repairs and Advancement tinkering with a glowing temporal core"
        decoding="async"
      />
      <div className="origin-shade" aria-hidden="true" />

      <div className="archive-top">
        <span>TVA REPAIRS &amp; ADVANCEMENT // SUB-LEVEL 09</span>
        <span>ENGINEER ON DUTY: OUROBOROS (O.B.) · BREACH LOG 02</span>
      </div>

      <div className="about-content">
        <div className="about-text-column">
          <p className="archive-eyebrow">02 / WHAT IS TESSERACT · O.B.’S WORKSHOP</p>

          <h2 className="about-title">
            <span className="origin-title-line">THE CUBE FELL.</span>
            <span className="origin-title-line">O.B. ROUTED</span>
            <em className="origin-title-line">FIVE TIMELINES.</em>
          </h2>

          <p className="about-lead">
            Down in TVA Repairs &amp; Advancement, Ouroboros kept reality wired together—until the Tesseract slipped loose.
          </p>

          <p className="about-description">
            Every meter along O.B.’s curved workbench redlined when containment broke. Before the Temporal Core could implode, he spliced the surge into five navigable branches: <strong>Tech</strong>, <strong>Art</strong>, <strong>Robotics</strong>, <strong>Gaming</strong>, and <strong>Arena</strong>.
          </p>

          <p className="about-description">
            <strong>Tesseract 2.0</strong> at GNIT is your Variant summons: 25 live events rigged inside those five timelines. Sync with Miss Minutes, step through a Time Door below, and help O.B. pull the artifact home.
          </p>

          <a className="about-primary-btn" href="#events">
            ENTER THE TIMELINE WHEEL <span>↗</span>
          </a>
        </div>

        <div className="artifact-display">
          <div className="miss-holo-stage">
            <div className="miss-holo-glow" aria-hidden="true" />
            <div className="miss-holo-ring outer" aria-hidden="true" />
            <div className="miss-holo-ring inner" aria-hidden="true" />
            <img
              src="/assets/miss-minutes-crt.png"
              alt="Miss Minutes TVA Temporal Guide"
              className="miss-holo-mascot"
              draggable="false"
            />
          </div>

          <p className="miss-holo-quote">
            “HEY Y’ALL! O.B. SPLIT THE SURGE INTO 5 BRANCHES — PICK YOURS BELOW!”
          </p>

          <p className="artifact-caption">
            <span className="signal-dot" aria-hidden="true" />
            MISS MINUTES // O.B. WORKBENCH FEED
          </p>
        </div>
      </div>

      <div className="mission-strip">
        <div>
          <span>01</span>
          <p>
            O.B.’S OVERLOAD ALERT
            <small>Down in Repairs &amp; Advancement, Ouroboros traced the power spike to a missing Tesseract core.</small>
          </p>
        </div>
        <div>
          <span>02</span>
          <p>
            FIVE BRANCHES SPLICED
            <small>He routed the fracture into Tech, Art, Robotics, Gaming &amp; Arena—25 trials ready on your TemPad.</small>
          </p>
        </div>
        <div>
          <span>03</span>
          <p>
            STEP INTO THE EVENTS WHEEL
            <small>Scroll below to spin the timelines, inspect each event inside Miss Minutes’ TemPad, and register.</small>
          </p>
        </div>
      </div>
    </section>
  );
}
