'use client';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

type LenisWindow = Window & { __lenis?: Lenis };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const hasFinePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(any-pointer: fine)').matches;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function scrollToHash(href: string) {
  if (!href.startsWith('#')) return;
  const lenis = (window as LenisWindow).__lenis;
  const reduce = prefersReducedMotion();

  if (href === '#home') {
    const distance = window.scrollY;
    const duration = reduce ? 0 : Math.min(1.75, Math.max(0.85, 0.75 + distance / 4000));
    if (lenis) {
      lenis.start();
      lenis.scrollTo(0, {
        duration,
        easing: easeInOutCubic,
      });
    } else {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }
  } else {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - 64;
    const distance = Math.abs(targetTop - window.scrollY);
    const duration = reduce ? 0 : Math.min(1.85, Math.max(0.9, 0.8 + distance / 3800));

    if (lenis) {
      lenis.start();
      lenis.scrollTo(target, {
        offset: -64,
        duration,
        easing: easeInOutCubic,
      });
    } else {
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }
  window.history.replaceState(null, '', href);
}

export function useLenis() {
  useEffect(() => {
    const reduce = prefersReducedMotion();
    const lenis = new Lenis({
      duration: reduce ? 0 : 0.72,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      orientation: 'vertical',
      smoothWheel: !reduce,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.4,
    });

    (window as LenisWindow).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off('scroll', ScrollTrigger.update);
      delete (window as LenisWindow).__lenis;
      lenis.destroy();
    };
  }, []);
}
