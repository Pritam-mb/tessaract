import React from 'react';
const chapters = [
  ['01','THE ORIGIN','LOKI / TVA','A cube disappears. A timeline breaks.','Loki’s escape sets our story in motion. The TVA wants order. You see an opportunity.','#6fcfbe'],
  ['02','THE FRACTURE','INFINITY WAR','Every reality has something to lose.','The stones are scattered across five branches. Every event is a chance to prove you belong.','#c098ed'],
  ['03','THE ASSEMBLY','ENDGAME','Different skills. One impossible mission.','Coders, creators, engineers and competitors assemble. Build your team and face the trials.','#80b7f1'],
  ['04','THE RECKONING','DOOMSDAY','The next chapter belongs to you.','Earn your stones through the official challenges. Restore the Tesseract before the branches fall.','#e5b77c']
];
export default function FestivalSections() {
  return <>
    <section id="chronicles" className="festival-section chronicles">
      <div className="section-kicker reveal">03 / THE MULTIVERSE CHRONICLES <span>FOLLOW THE BRANCH</span></div>
      <div className="section-intro reveal"><h2>EVERY ENDING.<br/>A NEW <em>BEGINNING.</em></h2><p>From the TVA’s corridors to the edge of Doomsday, one artifact connects our story. This time, you’re part of it.</p></div>
      <div className="chapter-list">{chapters.map(([no,title,era,lead,body,color]) => <article key={no} className="chapter reveal" style={{'--chapter':color}}><span className="chapter-no">{no}</span><div className="chapter-marker"/><div><p className="micro-label">{era}</p><h3>{title}</h3><h4>{lead}</h4><p>{body}</p></div><span className="chapter-symbol" aria-hidden="true">{no === '01' ? '◈' : no === '02' ? '✳' : no === '03' ? '◎' : '⌁'}</span></article>)}</div>
    </section>
    <section className="festival-banner reveal"><p>YOU WEREN’T SUPPOSED TO BE HERE.</p><h2>THAT’S WHAT MAKES<br/>YOU A <em>VARIANT.</em></h2><a className="solid-cta" href="#/events">FIND YOUR CHALLENGE ↗</a><span className="banner-orbit" aria-hidden="true"/></section>
    <section id="sponsors" className="festival-section partners">
      <div className="section-kicker reveal">04 / ALLIES ACROSS REALITIES <span>PARTNERSHIPS</span></div>
      <div className="section-intro reveal"><h2>GREAT IDEAS NEED<br/><em>POWERFUL ALLIES.</em></h2><p>Help the next generation build what comes next. Our partner lineup will be announced here.</p></div>
      <div className="partner-grid reveal"><div className="host-partner"><span>HOST INSTITUTE</span><strong>GNIT</strong><p>Guru Nanak Institute of Technology<br/>Kolkata</p></div><div className="partner-announcement"><span className="signal-dot"/><p>PARTNER TRANSMISSION INCOMING</p><h3>The alliance is forming.</h3><p>Official sponsors and collaborators will be revealed soon.</p><a href="#faq">Explore festival information ↗</a></div></div>
    </section>
    <section id="team" className="festival-section team-section">
      <div className="section-kicker reveal">05 / THE PEOPLE BEHIND THE PORTAL <span>THE COLLECTIVE</span></div>
      <div className="section-intro reveal"><h2>BUILT BY STUDENTS.<br/><em>FOR THE EXTRAORDINARY.</em></h2><p>A festival comes alive because people care enough to make it happen. Meet the teams shaping Tesseract 2.0.</p></div>
      <div className="crew-grid">{[['01','THE ARCHITECTS','Organisation & operations','Connecting every part of the festival.'],['02','THE BUILDERS','Technology & production','Turning impossible ideas into experiences.'],['03','THE STORYTELLERS','Design & community','Giving the multiverse a voice and a visual identity.']].map(([n,title,role,body])=><article className="crew-card reveal" key={n}><span className="micro-label">CREW / {n}</span><div className="crew-sigil" aria-hidden="true">{n === '01' ? '◇' : n === '02' ? '⌘' : '✳'}</div><h3>{title}</h3><p className="crew-role">{role}</p><p>{body}</p><small>Member announcements coming soon</small></article>)}</div>
    </section>
    <section id="faq" className="festival-section faq-section">
      <div className="section-kicker reveal">06 / VARIANT FIELD GUIDE <span>QUESTIONS, ANSWERED</span></div>
      <div className="faq-layout"><h2 className="reveal">BEFORE YOU<br/><em>CROSS OVER.</em></h2><div className="faq-list">{[
        ['What is Tesseract 2.0?','Tesseract 2.0 is GNIT’s technology festival, imagined as a journey through the multiverse. Explore technical, creative and competitive challenges across five stone-themed realities.'],
        ['How do the five stones work?','Each stone groups five events. Choose a stone to discover its challenges. Stones belong to the festival’s story: official participation and reward rules will be announced by the organisers. Browsing or saving an event does not earn a stone.'],
        ['When and where is the festival?','The festival is hosted at GNIT in Kolkata. Confirmed dates, venue details and the event schedule will be published here once announced.'],
        ['How can I register?','Registration has not opened yet. Use the event explorer to create a personal shortlist on this device. Official registration links, fees and eligibility will be added when confirmed.'],
        ['Can I take part in more than one event?','You can shortlist as many events as you like. Check the official schedule and each event’s rules when announced to confirm participation limits and avoid overlapping sessions.'],
        ['Does my shortlist register me for an event?','No. Your mission shortlist is a planning tool saved in this browser. It does not register you, submit your details, or confirm participation.']
      ].map(([q,a])=><details className="reveal" key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div></div>
    </section>
    <section id="register" className="join-section reveal"><p className="micro-label">YOUR TIMELINE STARTS HERE</p><h2>DARE TO<br/><em>DISRUPT.</em></h2><p>The Tesseract is out there. Your next challenge is waiting.</p><a className="solid-cta" href="#/events">BUILD YOUR MISSION ↗</a><small>Registration opens soon. Start by exploring the events.</small></section>
  </>;
}
export function FestivalFooter(){return <footer className="site-footer"><div><a className="footer-brand" href="#home">TESSERACT <span>2.0</span></a><p>Multiple timelines. One tech fest.</p></div><nav aria-label="Footer navigation"><a href="#/events">Events ↗</a><a href="#/account">My Tickets</a><a href="#/admin">Admin Queue</a><a href="#faq">Field guide</a><a href="#team">Our team</a><a href="#home">Back to the origin ↑</a></nav><div className="footer-bottom"><span>GNIT · KOLKATA</span><span>STUDENT FESTIVAL · MULTIVERSE EDITION</span><span>FOR ALL TIME. ALWAYS.</span></div></footer>}
