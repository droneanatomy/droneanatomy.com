'use client';

/* ============================================================
   FcMotion — the flight controller page's scroll choreography.

   A WRAPPER, so the page itself stays a server component: it renders the
   page's markup unchanged and, after hydration, looks for data-m hooks
   inside it. Nothing is hidden in CSS — every starting state is set here
   by GSAP — so with JS off, or before it runs, the page is simply all
   there.

     split        heading; its lines rise out of a mask as it enters
     up           a single element; fades and rises as it enters
     group        a list; its children do the same, one after another
     reveal       a paragraph; its words come up from faint to full,
                  scrubbed to the scroll
     parallax     a photo frame; the image drifts against the scroll
     desk-bg      the full-bleed desk photo; a slow push in as it passes
     india-map    the faint map of India; drifts slower than the page
     hero         the opening frame: the board drops in and the name rises
                  letter by letter on load;
                  then drifts and the words lift away as you scroll on
     board        THE SHOWPIECE. The board arrives as its section comes
                  up, then the section pins and each feature is marked in
                  turn — dot, leader drawn out to the margin, title, the
                  caption read in word by word, the last one stepping back —
                  scrubbed to the scroll, the way the product pages
                  annotate their aircraft. On a phone the board pins
                  and lights one dot at a time, its caption under it.

   Reduced motion gets none of it. gsap.matchMedia reverts everything the
   moment the preference changes, so nothing is left half-applied.
   ============================================================ */

import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/components/motion/gsap-setup';
import styles from './fc.module.css';

export function FcMotion({ className, children }: { className?: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = el) =>
        Array.from(scope.querySelectorAll<T & HTMLElement>(sel));

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const hero = el.querySelector<HTMLElement>('[data-m="hero"]');
        const inHero = (n: Element) => !!hero && hero.contains(n);

        /* ---- headings: lines out of a mask -------------------------- */
        q('[data-m="split"]').forEach((h) => {
          SplitText.create(h, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                duration: 1,
                ease: 'power4.out',
                stagger: 0.09,
                delay: inHero(h) ? 0.25 : 0,
                scrollTrigger: inHero(h) ? undefined : { trigger: h, start: 'top 88%', once: true },
              }),
          });
        });

        /* ---- single elements --------------------------------------- */
        q('[data-m="up"]').forEach((n, i) => {
          gsap.from(n, {
            y: 24,
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            /* The hero's pieces follow the title in, in reading order. */
            delay: inHero(n) ? 0.45 + i * 0.08 : 0.1,
            scrollTrigger: inHero(n) ? undefined : { trigger: n, start: 'top 90%', once: true },
          });
        });

        /* ---- paragraphs read in with the scroll ---------------------
           Every word starts faint and comes up to full strength as the
           paragraph travels up the screen: scrubbed, so scrolling back
           fades them again. Words, not lines, so the reading edge moves. */
        q('[data-m="reveal"]').forEach((p) => {
          const split = SplitText.create(p, { type: 'words', wordsClass: 'fc-word' });
          gsap.fromTo(
            split.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: { trigger: p, start: 'top 88%', end: 'bottom 50%', scrub: true },
            }
          );
        });

        /* ---- the desk photo: a slow push in as it passes ------------ */
        q('[data-m="desk-bg"]').forEach((bg) => {
          gsap.fromTo(
            bg,
            { scale: 1.14 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: { trigger: bg.closest('section'), start: 'top bottom', end: 'bottom bottom', scrub: true },
            }
          );
        });

        /* ---- the map of India: drifts slower than the page ---------- */
        q('[data-m="india-map"]').forEach((map) => {
          gsap.fromTo(
            map,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: { trigger: map.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        });

        /* ---- lists ------------------------------------------------- */
        q('[data-m="group"]').forEach((g) => {
          gsap.from(Array.from(g.children), {
            y: 32,
            autoAlpha: 0,
            duration: 0.9,
            ease: 'power3.out',
            stagger: 0.09,
            scrollTrigger: { trigger: g, start: 'top 85%', once: true },
          });
        });

        /* ---- photographs drift ------------------------------------- */
        q('[data-m="parallax"]').forEach((frame) => {
          const img = frame.querySelector('img');
          if (!img) return;
          /* Scaled up first so the drift never shows the frame's edge. */
          gsap.set(img, { scale: 1.16 });
          gsap.fromTo(
            img,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
            }
          );
        });

        /* ---- hero -------------------------------------------------- */
        if (hero) {
          const name = hero.querySelector<HTMLElement>('[data-m="hero-name"]');
          const float = hero.querySelector('[data-m="hero-float"]');
          const copy = hero.querySelector('[data-m="hero-copy"]');
          const scrollOut = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };

          /* The name rises letter by letter out of its own baseline, then
             slides sideways as the page scrolls — the board and the word
             moving at different speeds is what gives the hero depth. */
          if (name) {
            const split = SplitText.create(name, { type: 'chars', mask: 'chars' });
            gsap.from(split.chars, { yPercent: 100, duration: 1.2, ease: 'power4.out', stagger: 0.05, delay: 0.1 });
            gsap.to(name, { xPercent: -8, ease: 'none', scrollTrigger: scrollOut });
          }

          /* The board drops in from above and settles. This moves the
             WRAPPER: the bob is a CSS animation on the element inside it,
             and two writers on one transform would fight. */
          if (float) {
            gsap.from(float, { y: -90, autoAlpha: 0, scale: 0.94, duration: 1.6, ease: 'power3.out', delay: 0.3 });
            /* fromTo with immediateRender off: the entrance above is still
               running when this is created, and a plain to() would record
               its half-way frame as the scroll's starting point. */
            gsap.fromTo(
              float,
              { y: 0, scale: 1 },
              { y: -140, scale: 1.06, ease: 'none', immediateRender: false, scrollTrigger: scrollOut }
            );
          }
          if (copy) {
            gsap.to(copy, {
              y: -80,
              autoAlpha: 0,
              ease: 'none',
              scrollTrigger: { trigger: hero, start: 'top top', end: '70% top', scrub: true },
            });
          }
        }
      });

      /* ---- the board, desktop: arrive, then pin and annotate -------- */
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
        const section = el.querySelector<HTMLElement>('[data-m="board"]');
        if (!section) return;
        const board = section.querySelector('[data-m="fboard"]');
        const dots = q('[data-m="fdot"]', section);
        const labels = q('[data-m="flabel"]', section);

        if (board) {
          gsap.fromTo(
            board,
            { y: 120, rotate: -6, scale: 0.88, autoAlpha: 0 },
            {
              y: 0,
              rotate: 0,
              scale: 1,
              autoAlpha: 1,
              ease: 'none',
              scrollTrigger: { trigger: section, start: 'top 75%', end: 'top top', scrub: 0.6 },
            }
          );
        }

        /* Most of a screen of scroll PER FEATURE, so each one is built
           while you watch rather than flicking past: at 150% for all
           five, a single wheel notch could land two of them at once. */
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: `+=${dots.length * 80 + 40}%`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });

        dots.forEach((dot, i) => {
          const label = labels[i];
          const left = label?.dataset.side === 'left';
          const body = label?.querySelector<HTMLElement>('[data-m="flabel-body"]');
          const words = body ? SplitText.create(body, { type: 'words', wordsClass: 'fc-word' }).words : [];

          /* The one before steps back, so the eye goes to the new one. */
          if (i > 0) {
            tl.to([dots[i - 1], labels[i - 1]], { opacity: 0.32, duration: 0.3, ease: 'power1.out' });
          }

          /* The pointer is CREATED: the dot lands, its leader draws out to
             the margin, the title slides in at the end of the line, then
             the caption reads in word by word. */
          tl.fromTo(dot, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(2.4)' }, i > 0 ? '<0.1' : undefined)
            .fromTo(dot, { '--draw': 0 }, { '--draw': 1, duration: 0.6, ease: 'power2.inOut' });
          if (label) {
            tl.fromTo(
              label,
              { autoAlpha: 0, x: left ? 28 : -28 },
              { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power3.out' },
              '-=0.15'
            );
          }
          if (words.length) {
            tl.fromTo(words, { opacity: 0.08 }, { opacity: 1, duration: 0.6, stagger: 0.6 / words.length, ease: 'none' }, '<0.2');
          }
          /* A beat with nothing moving, so each one can be read. */
          tl.to({}, { duration: 0.35 });
        });

        /* The whole set, together, before the section lets go. */
        tl.to([...dots, ...labels], { opacity: 1, duration: 0.4 }).to({}, { duration: 0.5 });
      });

      /* ---- the board, phones: a pinned stepper ---------------------
         No margins for leaders on a phone, so the pointers come as a
         sequence: the stage pins, one dot lights up at a time (bigger, a
         yellow glow, the rest dimmed) and its caption fades in under the
         board. The stage only takes its stepper layout here, so without
         this — no JS, reduced motion — the plain list stays. */
      mm.add('(prefers-reduced-motion: no-preference) and (max-width: 899px)', () => {
        const section = el.querySelector<HTMLElement>('[data-m="board"]');
        const stage = section?.querySelector<HTMLElement>('[data-m="fstage"]');
        if (!section || !stage) return;
        const dots = q('[data-m="fdot"]', section);
        const labels = q('[data-m="flabel"]', section);
        const bar = section.querySelector('[data-m="fprogress"]');
        const n = dots.length;
        if (!n) return;

        stage.classList.add(styles.stepper);

        /* Two shadows in both states, so GSAP can tween between them: the
           dark ring every dot has, and the glow only the live one shows. */
        const idle = { scale: 0.75, opacity: 0.4, boxShadow: '0 0 0 3px rgba(16,20,11,0.85), 0 0 0 0px rgba(255,252,0,0)' };
        const live = { scale: 1.35, opacity: 1, boxShadow: '0 0 0 3px rgba(16,20,11,0.85), 0 0 0 9px rgba(255,252,0,0.4)' };

        /* The first one is already lit when the stage arrives. */
        gsap.set(dots, idle);
        gsap.set(dots[0], live);
        gsap.set(labels, { autoAlpha: 0, y: 14 });
        gsap.set(labels[0], { autoAlpha: 1, y: 0 });
        if (bar) gsap.set(bar, { scaleX: 1 / n });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: `+=${n * 70}%`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        tl.to({}, { duration: 0.5 });
        for (let i = 1; i < n; i++) {
          tl.to(labels[i - 1], { autoAlpha: 0, y: -14, duration: 0.3 })
            .to(dots[i - 1], { ...idle, duration: 0.3 }, '<')
            .to(dots[i], { ...live, duration: 0.3, ease: 'back.out(2)' }, '<')
            .to(labels[i], { autoAlpha: 1, y: 0, duration: 0.3 }, '<0.15');
          if (bar) tl.to(bar, { scaleX: (i + 1) / n, duration: 0.3, ease: 'none' }, '<');
          tl.to({}, { duration: 0.5 });
        }

        return () => stage.classList.remove(styles.stepper);
      });

      /* Fonts and the hero image can land after this runs and move every
         trigger below them; one refresh once the page has loaded. */
      const refresh = () => ScrollTrigger.refresh();
      if (document.readyState === 'complete') refresh();
      else window.addEventListener('load', refresh, { once: true });

      return () => {
        window.removeEventListener('load', refresh);
        mm.revert();
      };
    },
    { scope: root }
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
