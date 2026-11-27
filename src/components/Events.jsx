import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { realms } from './eventData';
import { useShortlist } from '../useShortlist';
import './Events.css';
export default function Events({standalone=false}) {
 const [active,setActive]=useState(standalone?-1:0),[event,setEvent]=useState(null),[query,setQuery]=useState(''),[savedOnly,setSavedOnly]=useState(location.hash.includes('?saved'));
 const {saved,toggle}=useShortlist();
 const buttons=useRef([]),modal=useRef(null),trigger=useRef(null),panel=useRef(null);
 const realm=realms[active];
 const all=realms.flatMap((r,index)=>r.events.map((item,i)=>({item,realm:r,index,number:i+1})));
 const results=all.filter(({item,index})=>(active===-1||index===active)&&(!savedOnly||saved.includes(item[0]))&&item.join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 useEffect(()=>{const sync=()=>{const only=location.hash.includes('?saved');setSavedOnly(only);if(only)setActive(-1);};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
 useLayoutEffect(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=gsap.context(()=>{gsap.fromTo('.event-card',{autoAlpha:0,y:22},{autoAlpha:1,y:0,duration:.5,stagger:.04,ease:'power2.out',clearProps:'all'});},panel);
  return()=>ctx.revert();
 },[active,query,savedOnly,saved.length]);
 useEffect(()=>{
  if(!event)return;
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';modal.current?.querySelector('button')?.focus();
  const ctx=gsap.context(()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.fromTo(modal.current,{opacity:0,y:25,scale:.97},{opacity:1,y:0,scale:1,duration:.35,ease:'power3.out'});});
  const key=e=>{
   if(e.key==='Escape')setEvent(null);
   if(e.key==='Tab'){
    const nodes=[...modal.current.querySelectorAll('button,a[href],input')],first=nodes[0],last=nodes[nodes.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
   }
  };
  document.addEventListener('keydown',key);
  return()=>{ctx.revert();document.body.style.overflow=previous;document.removeEventListener('keydown',key);trigger.current?.focus();};
 },[event]);
 function switchStone(e,index){let next;if(e.key==='ArrowRight')next=(index+1)%5;if(e.key==='ArrowLeft')next=(index+4)%5;if(e.key==='Home')next=0;if(e.key==='End')next=4;if(next!==undefined){e.preventDefault();setActive(next);buttons.current[next]?.focus();}}
 return <section id="events" className={`events-section ${standalone?'event-page':''}`} style={{'--stone':realm?.color||'#88d7ee'}}>
  <div className="events-topline"><span>TVA / BRANCH MONITOR</span><span className="unauthorized">&#9679; UNAUTHORIZED ACCESS</span></div>
  <header className="events-heading"><p className="archive-eyebrow">{standalone?'THE EVENT EXPLORER':'02 / CHOOSE YOUR REALITY'}</p><div><h2>THE TIMELINE<br/>IS IN <em>YOUR HANDS.</em></h2><p>Five stones. Five realities. Twenty-five ways to defy destiny.<br/>Choose a stone. Find your challenge. Build your mission.</p></div></header>
  <div className="timeline-machine">
    <div className="machine-label"><span>BRANCHING REALITIES</span><span>05 SIGNALS LOCATED</span></div>

    {/* Branched lightning tree SVG */}
    <div className="branch-visual-container" aria-hidden="true">
      <svg className="branch-lightning" viewBox="0 0 900 300" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="glowStrong" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="8" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          {realms.map((r)=>(
            <radialGradient key={r.id} id={`tabGrad-${r.id}`} cx="50%" cy="0%" r="80%">
              <stop offset="0%" stopColor={r.color} stopOpacity="0.3"/>
              <stop offset="100%" stopColor={r.color} stopOpacity="0"/>
            </radialGradient>
          ))}
        </defs>

        {/* Trunk */}
        <path d="M450 300 L450 230" stroke="white" strokeWidth="2.5" fill="none" filter="url(#glow)" opacity="0.9"/>
        <path d="M450 300 L450 230" stroke="white" strokeWidth="6" fill="none" filter="url(#glowStrong)" opacity="0.4"/>

        {/* 5 Main branches */}
        {[
          {cp1x:430,cp1y:200,cp2x:140,cp2y:130,ex:90,  ey:60},
          {cp1x:440,cp1y:210,cp2x:270,cp2y:140,ex:225, ey:60},
          {cp1x:450,cp1y:200,cp2x:450,cp2y:140,ex:450, ey:60},
          {cp1x:460,cp1y:210,cp2x:630,cp2y:140,ex:675, ey:60},
          {cp1x:470,cp1y:200,cp2x:760,cp2y:130,ex:810, ey:60},
        ].map((b,i)=>{
          const r=realms[i];
          const isActive=i===active;
          return (
            <g key={r.id}>
              {isActive && <ellipse cx={b.ex} cy={30} rx="65" ry="32" fill={`url(#tabGrad-${r.id})`}/>}
              <path
                d={`M450 230 C${b.cp1x} ${b.cp1y}, ${b.cp2x} ${b.cp2y}, ${b.ex} ${b.ey}`}
                stroke={isActive ? r.color : 'rgba(255,255,255,0.18)'}
                strokeWidth={isActive ? 2.5 : 1.2}
                fill="none"
                filter={isActive ? 'url(#glow)' : undefined}
                style={{transition:'stroke .4s,stroke-width .4s'}}
              />
              <path
                d={`M450 230 C${b.cp1x} ${b.cp1y}, ${b.cp2x} ${b.cp2y}, ${b.ex} ${b.ey}`}
                stroke={isActive ? r.color : 'rgba(255,255,255,0.07)'}
                strokeWidth={isActive ? 7 : 3}
                fill="none"
                filter="url(#glowStrong)"
                opacity={isActive ? 0.6 : 0.3}
                style={{transition:'all .4s'}}
              />
              <path
                d={`M${b.ex} ${b.ey} C${b.ex-18} ${b.ey-22}, ${b.ex-30} ${b.ey-30}, ${b.ex-38} ${b.ey-50}`}
                stroke={isActive ? r.color : 'rgba(255,255,255,0.12)'}
                strokeWidth={isActive ? 1.5 : 0.7}
                fill="none"
                filter={isActive ? 'url(#glow)' : undefined}
                style={{transition:'stroke .4s'}}
              />
              <path
                d={`M${b.ex} ${b.ey} C${b.ex+18} ${b.ey-18}, ${b.ex+28} ${b.ey-28}, ${b.ex+35} ${b.ey-48}`}
                stroke={isActive ? r.color : 'rgba(255,255,255,0.12)'}
                strokeWidth={isActive ? 1.5 : 0.7}
                fill="none"
                filter={isActive ? 'url(#glow)' : undefined}
                style={{transition:'stroke .4s'}}
              />
              <circle
                cx={b.ex} cy={b.ey}
                r={isActive ? 5 : 3}
                fill={isActive ? r.color : 'rgba(255,255,255,0.3)'}
                filter={isActive ? 'url(#glow)' : undefined}
                style={{transition:'all .4s'}}
              />
            </g>
          );
        })}
        <circle cx="450" cy="230" r="5" fill="white" filter="url(#glowStrong)" opacity="0.9"/>
        <circle cx="450" cy="230" r="2.5" fill="white"/>
      </svg>
    </div>

    {/* 5 category tabs */}
    <div className="stone-tabs" role="tablist" aria-label="Choose your timeline">
      {realms.map((r,i)=>{
        const icons={
          space:(
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tab-icon">
              <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
            </svg>
          ),
          time:(
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tab-icon">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          ),
          reality:(
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tab-icon">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          ),
          power:(
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tab-icon">
              <rect x="6" y="2" width="12" height="10" rx="2"/>
              <path d="M6 12H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2"/>
              <line x1="12" y1="2" x2="12" y2="12"/>
            </svg>
          ),
          mind:(
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tab-icon">
              <line x1="12" y1="2" x2="12" y2="6"/>
              <circle cx="12" cy="12" r="4"/>
              <line x1="12" y1="18" x2="12" y2="22"/>
              <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
              <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
              <line x1="2" y1="12" x2="6" y2="12"/>
              <line x1="18" y1="12" x2="22" y2="12"/>
              <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
              <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
            </svg>
          ),
        };
        const subtitles={space:'TECH & CODE',time:'LOGIC & CHALLENGE',reality:'DESIGN & BUILD',power:'ROBOTICS & HARDWARE',mind:'IDEAS & INNOVATION'};
        return (
          <button
            ref={el=>buttons.current[i]=el}
            key={r.id}
            role="tab"
            id={`stone-${r.id}`}
            aria-selected={i===active}
            aria-controls="realm-events"
            tabIndex={i===active||active===-1&&i===0?0:-1}
            onKeyDown={e=>switchStone(e,i)}
            onClick={()=>setActive(i)}
            className={`stone-tab ${i===active?'selected':''}`}
            style={{'--gem':r.color}}
          >
            <span className="tab-icon-wrap">{icons[r.id]}</span>
            <strong className="tab-name">{r.name.toUpperCase()}</strong>
            <span className="tab-sub">{subtitles[r.id]}</span>
          </button>
        );
      })}
    </div>

    <div className="timeline-origin"><span/> SACRED TIMELINE <span/></div>
  </div>
  {standalone&&<div className="event-toolbar"><label className="event-search"><span aria-hidden="true">&#9906;</span><input aria-label="Search events" placeholder="Search your next challenge..." value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button onClick={()=>setQuery('')} aria-label="Clear search">&#215;</button>}</label><button className={active===-1?'filter-button on':'filter-button'} aria-pressed={active===-1} onClick={()=>setActive(-1)}>ALL REALITIES</button><button className={savedOnly?'filter-button on':'filter-button'} aria-pressed={savedOnly} onClick={()=>setSavedOnly(!savedOnly)}>MY MISSION <span>{saved.length}</span></button></div>}
  <div ref={panel} id="realm-events" role={active===-1?'region':'tabpanel'} aria-labelledby={active===-1?'all-realms-title':`stone-${realm.id}`} tabIndex={0} className="realm-panel">
   <div className="realm-heading"><div><p className="archive-eyebrow">{realm?.domain||'EVERY CHALLENGE. EVERY POSSIBILITY.'}</p><h3 id="all-realms-title">{savedOnly?'Your mission shortlist':realm?`The ${realm.name} Stone`:'All realities'}<span> / {String(results.length).padStart(2,'0')}</span></h3><p className="realm-quote">{savedOnly?'Saved on this device. Official registration opens soon.':realm?.quote||'Find the event that brings out your extraordinary.'}</p></div><p className="programme-note">PROVISIONAL PROGRAMME<br/><span>Official events & registration coming soon</span></p></div>
   <p className="sr-only" role="status">{results.length} events found</p>
   <div className="event-grid">{results.map(({item,realm:r,number})=><button className="event-card" key={item[0]} style={{'--stone':r.color}} onClick={e=>{trigger.current=e.currentTarget;setEvent({item,realm:r});}}><div className="event-card-top"><span>{r.id.slice(0,3).toUpperCase()} / 0{number}</span><span>{saved.includes(item[0])?'◆':'↗'}</span></div><span className="event-category">{item[2]}</span><h4>{item[0]}</h4><p>{item[1]}</p><span className="event-open">{saved.includes(item[0])?'IN YOUR MISSION':'VIEW BRIEF'} <span>&#8599;</span></span></button>)}</div>
   {!results.length&&<div className="event-empty"><span>&#8769;</span><h3>{savedOnly?'No saved events in this reality.':'No signal found.'}</h3><p>{savedOnly?'Open an event brief and add it to your mission.':'Try another search or explore a different stone.'}</p><button className="filter-button" onClick={()=>{setQuery('');setSavedOnly(false);setActive(-1);}}>EXPLORE ALL EVENTS &#8599;</button></div>}
  </div>
  <div className="events-end"><span>THE TVA IS WATCHING.</span><p>Give them something to remember.</p><a className="solid-cta" href={standalone?'#register':'#/events'}>{standalone?'REGISTRATION UPDATES':'OPEN THE EVENT EXPLORER'} &#8599;</a></div>
  {event&&<div className="event-modal-backdrop" onClick={e=>{if(e.target===e.currentTarget)setEvent(null);}}><div ref={modal} className="event-modal" style={{'--stone':event.realm.color}} role="dialog" aria-modal="true" aria-labelledby="event-title" aria-describedby="event-description"><button className="modal-close" onClick={()=>setEvent(null)} aria-label="Close event details">&#215;</button><p className="archive-eyebrow">{event.realm.name.toUpperCase()} REALITY / {event.item[2].toUpperCase()}</p><h3 id="event-title">{event.item[0]}</h3><p id="event-description">{event.item[1]}</p><div className="brief-facts"><div><span>REALITY</span><strong>{event.realm.era}</strong></div><div><span>ACCESS</span><strong>Registration coming soon</strong></div></div><div className="modal-status">MISSION BRIEF PENDING</div><p className="modal-note">This is a proposed event. Official rules, eligibility, team sizes, dates and registration will be announced by the Tesseract team.</p><button className="shortlist-button" aria-pressed={saved.includes(event.item[0])} onClick={()=>toggle(event.item[0])}>{saved.includes(event.item[0])?'SAVED TO MY MISSION - REMOVE':'+ ADD TO MY MISSION'}</button><p className="shortlist-explainer" role="status">{saved.includes(event.item[0])?'Saved on this device. This does not register you.':'Plan your festival. Save this event to your device.'}</p><span className="modal-footer">COMPETE. EARN YOUR STONE. RESTORE THE TESSERACT.</span></div></div>}
 </section>;
}
