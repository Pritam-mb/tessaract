import React, { lazy, Suspense } from "react";
import "./About.css";
const TesseractCube = lazy(() => import("./TesseractCube"));
export default function About() {
 return <section id="about" className="about-section">
  <div className="archive-top"><span>TVA / RESTRICTED ARCHIVES</span><span>CASE FILE 004 / THE MISSING ARTIFACT</span></div>
  <div className="about-content">
   <div className="about-text-column">
    <p className="archive-eyebrow">01 / THE ORIGIN</p>
    <h2 className="about-title">ONE CUBE.<br/>INFINITE<br/><em>CONSEQUENCES.</em></h2>
    <p className="about-lead">The Tesseract is missing.<br/>And every timeline is a suspect.</p>
    <p className="about-description">It began with Loki. A stolen cube. A broken timeline. Now the Tesseract is lost somewhere in the multiverse, and the TVA has forbidden anyone from crossing its branches.</p>
    <p className="about-description">At GNIT’s Tesseract 2.0, you are the variant they didn’t account for. Enter five realities, prove yourself across 25 events, and earn the stones that can bring the artifact home.</p>
    <a className="about-primary-btn" href="#events">DEFY THE TVA <span>↗</span></a>
   </div>
   <div className="artifact-display"><div className="artifact-cross cross-a">+</div><div className="artifact-cross cross-b">+</div><span className="artifact-id">EXHIBIT 001 / SPACE ARTIFACT</span><div className="artifact-orbit"/><div className="tesseract-3d-stage"><div className="tesseract-light-spill" aria-hidden="true"/><Suspense fallback={<div className="cube-loading" role="status">LOCATING THE ARTIFACT...</div>}><TesseractCube/></Suspense></div><div className="artifact-caption"><span className="signal-dot"/> SIGNATURE DETECTED <span className="artifact-coordinates">[ 616 / UNKNOWN ]</span></div><p className="artifact-hint">DRAG TO ROTATE / ARROW KEYS TO INSPECT</p></div>
  </div>
  <div className="mission-strip"><div><span>01</span><p>BREAK THE RULES<small>Cross the forbidden timelines.</small></p></div><div><span>02</span><p>EARN YOUR STONES<small>Prove your skill in the events.</small></p></div><div><span>03</span><p>RESTORE THE BALANCE<small>Bring the Tesseract home.</small></p></div></div>
 </section>;
}
