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
   <svg className="timeline-branches" viewBox="0 0 1200 250" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="branchGlow"><feGaussianBlur stdDeviation="3"/></filter></defs>{realms.map((r,i)=><g key={r.id} style={{color:r.color}} opacity={i===active?1:.25}><path className="timeline-path" d={`M 600 248 C 600 150, ${120+i*240} 195, ${120+i*240} 30`} stroke="currentColor" strokeWidth={i===active?3:1} fill="none"/><path d={`M 600 248 C 600 150, ${120+i*240} 195, ${120+i*240} 30`} stroke="currentColor" strokeWidth="7" filter="url(#branchGlow)" fill="none"/></g>)}<path d="M0 247 H1200" stroke="#bb946c" strokeOpacity=".25"/></svg>
   <div className="stone-tabs" role="tablist" aria-label="Filter by Infinity Stone">{realms.map((r,i)=><button ref={el=>buttons.current[i]=el} key={r.id} role="tab" id={`stone-${r.id}`} aria-selected={i===active} aria-controls="realm-events" tabIndex={i===active||active===-1&&i===0?0:-1} onKeyDown={e=>switchStone(e,i)} onClick={()=>setActive(i)} className={`stone-tab ${i===active?'selected':''}`} style={{'--gem':r.color}}><span className="stone-number">0{i+1} / {r.era}</span><span className="gem-halo"><span className={`gem gem-${r.id}`}><span/></span></span><strong>{r.name.toUpperCase()}</strong><span className="stone-count">05 EVENTS <span>&#8599;</span></span></button>)}</div>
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
