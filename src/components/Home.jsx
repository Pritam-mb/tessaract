import React, { useRef, useEffect } from "react";
import { HyperText } from "./HyperText";
import "./Home.css";

const bgVideo = "/assets/dashboard.mp4";
const bgPoster = "/assets/dashboard-poster.png";

const Home = ({ ready = true }) => {
  const videoRef = useRef(null);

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

  const handleWatchTrailer = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.muted = false;
    videoRef.current.play();
  };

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

        <div className="cta">
          <button className="primary-btn" onClick={() => document.getElementById("events")?.scrollIntoView({behavior: "smooth"})}>Explore Events →</button>
          <button className="secondary-btn" onClick={handleWatchTrailer}>
            <span className="play-circle">▷</span>
            <span>Watch Trailer</span>
          </button>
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

      {/* Footer Info Bar */}
      <footer className="info-bar">
        <div className="info-item">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#e58a2b"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>Coming Soon</span>
        </div>

        <div className="info-divider" />

        <div className="info-item">
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#e58a2b"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>GNIT, Kolkata</span>
        </div>

        <div className="info-divider" />

        <div className="info-item">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#e58a2b"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18.178 8c5.096 0 5.096 8 0 8-2.678 0-4.526-2.883-6.178-5.333C10.352 8.217 8.504 5.333 5.822 5.333c-5.096 0-5.096 8 0 8 2.678 0 4.526-2.883 6.178-5.333C13.648 10.45 15.5 13.333 18.178 13.333z" />
          </svg>
          <span>Multiple Timelines <span className="dot">•</span> One Tech Fest</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
