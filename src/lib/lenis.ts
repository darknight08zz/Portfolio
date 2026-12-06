'use client';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type LenisWindow = Window & { __lenis?: Lenis };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const hasFinePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(any-pointer: fine)').matches;

export function scrollToHash(href: string) {
  if (!href.startsWith('#')) return;
  const lenis = (window as LenisWindow).__lenis;
  if (href === '#home') {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    target.classList.remove('t-section-arrive');
    void target.offsetWidth;
    target.classList.add('t-section-arrive');
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  window.history.replaceState(null, '', href);
}

export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
    });

    (window as LenisWindow).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.off('scroll', ScrollTrigger.update);
      delete (window as LenisWindow).__lenis;
      lenis.destroy();
    };
  }, []);
}
