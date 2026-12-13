import React, { useEffect, useRef } from 'react';
import './About.css';

const TEMPAD_VIDEO = '/assets/tempad-loki-branch-alert.mp4';
const TEMPAD_POSTER = '/assets/tempad-redline-pov.jpg';

export default function About() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.play().catch(() => {});
    }
  }, []);

  return (
    <section id="about" className="about-section">
      <video
        ref={videoRef}
        className="origin-background"
        src={TEMPAD_VIDEO}
        poster={TEMPAD_POSTER}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src={TEMPAD_VIDEO} type="video/mp4" />
      </video>
      <div className="origin-shade" aria-hidden="true" />

      <div className="archive-top">
        <span>TVA SCANNER // CASE 02</span>
        <span className="archive-alert">REDLINE IMMINENT · 1.87 UNITS</span>
      </div>

      <div className="about-content">
        <div className="about-text-column">
          <p className="archive-eyebrow">02 / WHAT IS TESSERACT · REDLINE BREACH</p>

          <h2 className="about-title">
            <span className="origin-title-line">IT’S</span>
            <em className="origin-title-line">BRANCHING.</em>
          </h2>

          <p className="about-lead">
            Look at your TemPad—at <strong>1.87 Units</strong>, the Sacred Timeline just split in your hands.
          </p>

          <p className="about-description">
            That golden spike climbing past <strong>Redline Imminent</strong> marks the moment containment around the Tesseract failed. One timeline couldn’t hold it—sending shockwaves outward across GNIT.
          </p>

          <p className="about-description">
            <strong>Tesseract 2.0</strong> is Guru Nanak Institute of Technology’s flagship multiverse tech fest forged inside that fracture: <strong>5 distinct domains</strong>—Tech, Art, Robotics, Gaming, and Arena—bringing together 25 competitions where every Variant can build, battle, and reclaim the cube.
          </p>

          <a className="about-primary-btn" href="#events">
            ENTER THE BRANCHES <span>↗</span>
          </a>
        </div>

        <div className="artifact-display">
          <div className="pov-spacer" aria-hidden="true" />
        </div>
      </div>

      <div className="mission-strip">
        <div>
          <span>01</span>
          <p>
            1.87 UNITS
            <small>Sacred Timeline breaches Redline</small>
          </p>
        </div>
        <div>
          <span>02</span>
          <p>
            5 DIVISIONS
            <small>Tech · Art · Robotics · Gaming · Arena</small>
          </p>
        </div>
        <div>
          <span>03</span>
          <p>
            25 LIVE EVENTS
            <small>Choose your Variant below to enter</small>
          </p>
        </div>
      </div>
    </section>
  );
}
