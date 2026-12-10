import React, { useRef, useEffect, useState } from "react";
import { HyperText } from "./HyperText";
import "./Home.css";

const bgVideo = "/assets/dashboard.mp4";
const bgPoster = "/assets/dashboard-poster.png";
const FEST_TARGET_MS = new Date(
  import.meta.env.VITE_FEST_DATE || "2027-02-20T09:00:00+05:30"
).getTime();

function getTimeRemaining() {
  const diff = Math.max(0, FEST_TARGET_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

const Home = ({ ready = true }) => {
  const videoRef = useRef(null);
  const [countdown, setCountdown] = useState(getTimeRemaining);

  useEffect(() => {
    const id = setInterval(() => setCountdown(getTimeRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    const playVideo = () => {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn("Autoplay was prevented by browser:", err);
        });
      }
    };

    playVideo();

    const handleFirstInteraction = () => {
      if (video.paused) {
        video.muted = true;
        playVideo();
      }
    };

    window.addEventListener("click", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });
    window.addEventListener("touchstart", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
    };
  }, []);

  return (
    <div className="home" id="home">
      {/* Background Video */}
      <video
        ref={videoRef}
        className="bg-video"
        src={bgVideo}
        poster={bgPoster}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
      >
        <source src={bgVideo} type="video/mp4" />
      </video>

      {/* Hero Section */}
      <section className="hero">
        <p className="subheading">GNIT PRESENTS</p>
        <h1 className="title">
          <HyperText as="span" duration={950} delay={120} trigger={ready} animateOnHover>
            TESSERACT
          </HyperText>{" "}
          <span className="title-version">2.0</span>
        </h1>
        <p className="tagline">A MULTI-TIMELINE TECH FEST</p>

        <div className="description">
          <p>Tesseract is lost across multiple timelines.</p>
          <p>Explore distinct events, collect the Time Stones,</p>
          <p>and restore the Tesseract.</p>
        </div>

        {/* Live Temporal Countdown Timer */}
        <div className="fest-timer" aria-label="Countdown to Tesseract 2.0">
          <span className="timer-label">T-MINUS // TIMELINE CONVERGENCE</span>
          <div className="timer-grid">
            <div className="timer-unit"><strong>{countdown.days}</strong><small>DAYS</small></div>
            <span className="timer-sep" aria-hidden="true">:</span>
            <div className="timer-unit"><strong>{countdown.hours}</strong><small>HRS</small></div>
            <span className="timer-sep" aria-hidden="true">:</span>
            <div className="timer-unit"><strong>{countdown.minutes}</strong><small>MIN</small></div>
            <span className="timer-sep" aria-hidden="true">:</span>
            <div className="timer-unit"><strong>{countdown.seconds}</strong><small>SEC</small></div>
          </div>
        </div>
      </section>

      {/* Steps / Process */}
      <section className="steps-container">
        <div className="step-item">
          <div className="step-icon-wrap">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#e58a2b"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <p className="step-label">Find the Timelines</p>
        </div>

        <div className="step-connector" />

        <div className="step-item">
          <div className="step-icon-wrap">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#e58a2b"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <p className="step-label">Complete the Events</p>
        </div>

        <div className="step-connector" />

        <div className="step-item">
          <div className="step-icon-wrap">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#e58a2b"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <p className="step-label">Recover the Tesseract</p>
        </div>
      </section>

      {/* Continuous Marquee Strip */}
      <div className="home-marquee" aria-label="GNIT Tesseract 2.0 ticker">
        <div className="marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="marquee-group" aria-hidden={dup === 1 || undefined}>
              <span>GNIT TESSERACT 2.0</span>
              <span className="marquee-dot">◆</span>
              <span>25 EVENTS · 5 TIMELINES</span>
              <span className="marquee-dot">◆</span>
              <span>GNIT TESSERACT 2.0</span>
              <span className="marquee-dot">◆</span>
              <span>GURU NANAK INSTITUTE OF TECHNOLOGY · KOLKATA</span>
              <span className="marquee-dot">◆</span>
              <span>GNIT TESSERACT 2.0</span>
              <span className="marquee-dot">◆</span>
              <span>INTO THE MULTIVERSE</span>
              <span className="marquee-dot">◆</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
