import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useMotion(root, route, ready = true) {
  useLayoutEffect(() => {
    if (!ready || !root.current) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const heroItems = root.current.querySelectorAll('.hero > *');
        if (heroItems.length) {
          gsap.from(heroItems, {
            y: 28,
            autoAlpha: 0,
            stagger: 0.12,
            duration: 1,
            ease: 'power3.out',
            clearProps: 'all',
          });
        }

        const staggerGroups = '.crew-grid, .chapter-list, .faq-list, .mission-strip, .section-intro';
        gsap.utils
          .toArray('.reveal, .events-heading')
          .filter((el) => !el.parentElement?.closest(staggerGroups))
          .forEach((el) => {
            gsap.fromTo(
              el,
              { y: 35, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.85,
                ease: 'power2.out',
                clearProps: 'all',
                scrollTrigger: { trigger: el, start: 'top 94%', once: true },
              }
            );
          });

        const origin = root.current.querySelector('.about-text-column');
        if (origin) {
          const sequence = origin.querySelectorAll(
            ':scope > .archive-eyebrow, .origin-title-line, :scope > .about-lead, :scope > .about-description, :scope > .about-primary-btn'
          );
          if (sequence.length) {
            gsap.fromTo(
              sequence,
              { y: 28, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                stagger: 0.16,
                duration: 0.8,
                ease: 'power3.out',
                clearProps: 'all',
                scrollTrigger: { trigger: origin, start: 'top 88%', once: true },
              }
            );
          }
        }

        gsap.utils.toArray(staggerGroups).forEach((group) => {
          const items = [...group.children];
          if (!items.length) return;
          gsap.fromTo(
            items,
            { y: 24, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              stagger: 0.18,
              duration: 0.75,
              ease: 'power3.out',
              clearProps: 'all',
              scrollTrigger: { trigger: group, start: 'top 91%', once: true },
            }
          );
        });

        gsap.utils.toArray('.artifact-display').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 30, autoAlpha: 0, scale: 0.94 },
            {
              y: 0,
              autoAlpha: 1,
              scale: 1,
              duration: 1.2,
              delay: 0.3,
              ease: 'power3.out',
              clearProps: 'all',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            }
          );
        });

        gsap.utils.toArray('.timeline-path').forEach((path) => {
          const length = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length },
            {
              strokeDashoffset: 0,
              duration: 1.6,
              ease: 'power2.inOut',
              scrollTrigger: {
                trigger: path.closest('.timeline-machine'),
                start: 'top 85%',
                once: true,
              },
            }
          );
        });
      }, root);
      return () => ctx.revert();
    });
    ScrollTrigger.refresh();
    return () => media.revert();
  }, [route, root, ready]);
}
