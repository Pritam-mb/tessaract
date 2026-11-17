import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
export function useMotion(root, route, ready = true) {
 useLayoutEffect(() => {
  if (!ready) return;
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
   const ctx = gsap.context(() => {
    gsap.from('.hero > *', {y:28, autoAlpha:0, stagger:.12, duration:1, ease:'power3.out', clearProps:'all'});
    gsap.utils.toArray('.reveal, .about-text-column, .artifact-display, .events-heading').forEach(el => {
     gsap.fromTo(el,{y:35,autoAlpha:0},{y:0,autoAlpha:1,duration:.85,ease:'power2.out',clearProps:'all',scrollTrigger:{trigger:el,start:'top 94%',once:true}});
    });
    gsap.utils.toArray('.timeline-path').forEach(path => {
     const length=path.getTotalLength();
     gsap.fromTo(path,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:1.6,ease:'power2.inOut',scrollTrigger:{trigger:path.closest('.timeline-machine'),start:'top 85%',once:true}});
    });
   },root);
   return () => ctx.revert();
  });
  ScrollTrigger.refresh();
  return () => media.revert();
 },[route,root,ready]);
}
