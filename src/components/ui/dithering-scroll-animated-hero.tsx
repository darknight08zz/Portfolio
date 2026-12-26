'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { hasFinePointer, prefersReducedMotion, scrollToHash } from '@/lib/lenis';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const DH_WAVE_PATH =
  'M-200 -60H1480V250C1380 215 1150 200 1040 250C960 290 940 330 860 350C700 395 560 400 420 360C280 320 120 300 -200 340Z';
const DH_FOAM_PATH =
  'M-200 -60H1480V282C1380 247 1150 232 1040 282C960 322 940 362 860 382C700 427 560 432 420 392C280 352 120 332 -200 372Z';
const DH_SOLID_PATH =
  'M-200 -60H1480V140C1380 105 1150 90 1040 140C960 180 940 220 860 240C700 285 560 290 420 250C280 210 120 190 -200 230Z';

function handleHashNavigation(
  e: React.MouseEvent<HTMLAnchorElement>,
  href?: string,
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
) {
  onClick?.(e);
  if (e.defaultPrevented) return;
  if (href && href.startsWith('#')) {
    e.preventDefault();
    scrollToHash(href);
  }
}

export function DitherWave({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  const uid = React.useId().replace(/:/g, '');
  const seaId = `dhw-sea-${uid}`;
  const dotsId = `dhw-dots-${uid}`;
  const ditherId = `dhw-dither-${uid}`;
  const softId = `dhw-soft-${uid}`;
  const gridId = `dhw-grid-${uid}`;
  const seaMaskId = `dhw-sea-mask-${uid}`;
  const foamMaskId = `dhw-foam-mask-${uid}`;

  return (
    <div className={cn('dh-wave', className)}>
      <svg
        className="dh-wave-art dh-wave-tide"
        viewBox="0 0 1280 760"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={seaId} x1="0" y1="0" x2="0" y2="660" gradientUnits="userSpaceOnUse">
            <stop className="dh-wave-deep" offset="0" />
            <stop className="dh-wave-mid" offset=".55" />
            <stop className="dh-wave-pale" offset="1" />
          </linearGradient>
          <pattern id={dotsId} width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="3.6" height="3.6" fill="#fff" />
          </pattern>
          <filter
            id={ditherId}
            x="-10%"
            y="-20%"
            width="120%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="20" result="blur" />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.21"
              numOctaves="1"
              seed="11"
              result="noise"
            />
            <feColorMatrix
              in="noise"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.35"
              result="grain"
            />
            <feComposite
              in="blur"
              in2="grain"
              operator="arithmetic"
              k1="0"
              k2="1"
              k3="1"
              k4="-1"
              result="sum"
            />
            <feComponentTransfer in="sum">
              <feFuncA type="linear" slope="60" intercept="0" />
            </feComponentTransfer>
          </filter>
          <filter id={softId} x="-10%" y="-20%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <mask id={gridId} maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="660">
            <rect width="1280" height="660" fill={`url(#${dotsId})`} />
          </mask>
          <mask
            id={seaMaskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1280"
            height="660"
            style={{ maskType: 'alpha' }}
          >
            <g mask={`url(#${gridId})`}>
              <path filter={`url(#${ditherId})`} fill="#fff" d={DH_WAVE_PATH} />
            </g>
          </mask>
          <mask
            id={foamMaskId}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1280"
            height="660"
            style={{ maskType: 'alpha' }}
          >
            <g mask={`url(#${gridId})`}>
              <path filter={`url(#${ditherId})`} fill="#fff" d={DH_FOAM_PATH} />
            </g>
          </mask>
        </defs>
        <rect className="dh-wave-top" width="1280" height="200" />
        <g transform="translate(0 100)">
          <rect
            className="dh-wave-foam"
            width="1280"
            height="660"
            mask={`url(#${foamMaskId})`}
          />
          <rect
            width="1280"
            height="660"
            fill={`url(#${seaId})`}
            mask={`url(#${seaMaskId})`}
          />
          <path
            filter={`url(#${softId})`}
            fill={`url(#${seaId})`}
            d={DH_SOLID_PATH}
          />
        </g>
      </svg>
      <div className="dh-wave-content">{children}</div>
    </div>
  );
}

export interface DitherButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  quiet?: boolean;
  arrow?: boolean;
}

export function DitherButton({
  children,
  quiet = false,
  arrow = true,
  className,
  href,
  onClick,
  ...props
}: DitherButtonProps) {
  return (
    <a
      className={cn('dh-dbutton', className)}
      data-quiet={quiet ? '' : undefined}
      data-snow-ledge="button"
      href={href}
      onClick={(e) => handleHashNavigation(e, href, onClick)}
      {...props}
    >
      {children}
      {arrow && <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
    </a>
  );
}

export interface DitherActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  quiet?: boolean;
  arrow?: boolean;
}

export function DitherActionButton({
  children,
  quiet = false,
  arrow = false,
  className,
  ...props
}: DitherActionButtonProps) {
  return (
    <button
      className={cn('dh-dbutton', className)}
      data-quiet={quiet ? '' : undefined}
      data-snow-ledge="button"
      {...props}
    >
      {children}
      {arrow && <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
    </button>
  );
}

export interface HeroCtaConfig {
  label: string;
  sublabel?: string;
  href: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
}

export interface HeroBadgeConfig {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

export interface CinematicHeroProps extends React.HTMLAttributes<HTMLDivElement> {
  brandName?: string;
  brandClassName?: string;
  eyebrowText?: string;
  tagline1?: React.ReactNode;
  disableTagline1Intro?: boolean;
  tagline2?: string;
  introDescription?: string;
  introPrimaryCta?: { label: string; href: string; target?: string };
  introSecondaryCta?: { label: string; href: string; target?: string };
  cardHeading?: string;
  cardDescription?: React.ReactNode;
  cardCoverContent?: React.ReactNode;
  cardAspectRatio?: number;
  dockCardAtEnd?: boolean;
  centerContent?: React.ReactNode;
  metricValue?: number;
  ctaHeading?: string;
  ctaDescription?: string;
  showDitherWave?: boolean;
  badges?: [HeroBadgeConfig, HeroBadgeConfig];
  primaryCta?: HeroCtaConfig;
  secondaryCta?: HeroCtaConfig;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  scrollDistancePx?: number;
}

const DEFAULT_BADGES: [HeroBadgeConfig, HeroBadgeConfig] = [
  {
    icon: <Zap className="w-4 h-4 lg:w-5 lg:h-5 text-blue-300" aria-hidden="true" />,
    title: '900+ LeetCode',
    subtitle: '800+ Day Streak',
  },
  {
    icon: <ShieldCheck className="w-4 h-4 lg:w-5 lg:h-5 text-indigo-300" aria-hidden="true" />,
    title: '9.16 CGPA',
    subtitle: "B.Tech CSE · XIM '27",
  },
];

function findScrollContainer(el: HTMLElement | null): HTMLElement | Window {
  let node = el?.parentElement ?? null;
  while (node && node !== document.body && node !== document.documentElement) {
    const { overflowY } = window.getComputedStyle(node);
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

export function CinematicHero({
  brandName = 'UJJWAL',
  brandClassName,
  eyebrowText,
  tagline1 = 'Ujjwal Prajapati.',
  disableTagline1Intro = false,
  tagline2 = 'Software & Frontend Engineer.',
  introDescription,
  introPrimaryCta,
  introSecondaryCta,
  cardHeading = 'Systems, built to ship.',
  cardDescription = (
    <>
      Building typed, low-latency{' '}
      <span className="text-white font-semibold">web &amp; distributed software</span> with Next.js,
      TypeScript, and edge AI pipelines.
    </>
  ),
  cardCoverContent,
  cardAspectRatio,
  dockCardAtEnd = false,
  centerContent,
  metricValue = 900,
  ctaHeading = "Let's build something useful.",
  ctaDescription = 'Open to full-time Software Engineering and Frontend roles for the Class of 2027.',
  showDitherWave = true,
  badges = DEFAULT_BADGES,
  primaryCta,
  secondaryCta,
  scrollContainerRef,
  scrollDistancePx = 2200,
  className,
  ...props
}: CinematicHeroProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mainCardRef = useRef<HTMLDivElement>(null);
  const mockupRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLElement | Window | null>(null);
  const requestRef = useRef<number>(0);
  const [isMobileViewport, setIsMobileViewport] = React.useState(false);

  useEffect(() => {
    const check = () => setIsMobileViewport(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Desktop Mouse Interaction Logic (spotlight + subtle 3D centerpiece tilt)
  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;

    const handleMouseMove = (e: MouseEvent) => {
      const scroller = scrollContainerRef?.current ?? scrollerRef.current ?? window;
      const scrollTop = scroller instanceof Window ? scroller.scrollY : scroller.scrollTop;

      cancelAnimationFrame(requestRef.current);

      requestRef.current = requestAnimationFrame(() => {
        if (mainCardRef.current) {
          const rect = mainCardRef.current.getBoundingClientRect();
          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;

          mainCardRef.current.style.setProperty('--mouse-x', `${mouseX}px`);
          mainCardRef.current.style.setProperty('--mouse-y', `${mouseY}px`);

          if (mockupRef.current && scrollTop <= window.innerHeight * 3) {
            const xVal = (e.clientX / window.innerWidth - 0.5) * 2;
            const yVal = (e.clientY / window.innerHeight - 0.5) * 2;

            gsap.to(mockupRef.current, {
              rotationY: xVal * 10,
              rotationX: -yVal * 10,
              ease: 'power3.out',
              duration: 1.1,
            });
          }
        }
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(requestRef.current);
    };
  }, [scrollContainerRef]);

  // Scroll-Choreographed GSAP Timeline
  useEffect(() => {
    const detectedScroller = scrollContainerRef?.current ?? findScrollContainer(trackRef.current);
    scrollerRef.current = detectedScroller;
    const scroller = detectedScroller instanceof Window ? undefined : detectedScroller;

    const reduce = prefersReducedMotion();
    const hasCardCover = Boolean(cardCoverContent);
    const mobileAtInit = window.innerWidth < 768;
    const stableVh = window.innerHeight;

    const getCollapsedCardMetrics = () => {
      const vw = window.innerWidth;
      const vh = mobileAtInit ? stableVh : window.innerHeight;
      const mobile = vw < 768;
      if (!cardAspectRatio) {
        return {
          width: mobile ? vw * 0.92 : vw * 0.85,
          height: mobile ? vh * 0.92 : vh * 0.85,
          borderRadius: mobile ? 32 : 40,
        };
      }
      const effectiveRatio = mobile ? Math.min(cardAspectRatio, 1.28) : cardAspectRatio;
      const maxW = vw * (mobile ? 0.92 : 0.82);
      const maxH = vh * (mobile ? 0.78 : 0.8);
      const width = Math.min(maxW, maxH * effectiveRatio);
      const height = width / effectiveRatio;
      return {
        width: Math.round(width),
        height: Math.round(height),
        borderRadius: mobile ? 20 : 32,
      };
    };

    const getDockedCardMetrics = () => {
      const vw = window.innerWidth;
      const vh = mobileAtInit ? stableVh : window.innerHeight;
      const mobile = vw < 768;
      const baseRatio = cardAspectRatio ?? 1200 / 630;
      const ratio = mobile ? Math.min(baseRatio, 1.45) : baseRatio;
      const topReserve = mobile
        ? Math.min(Math.max(vh * 0.48, 320), vh * 0.56)
        : Math.min(Math.max(vh * 0.42, 295), 375);
      const bottomMargin = mobile ? 24 : 32;
      const availH = Math.max(150, vh - topReserve - bottomMargin);
      const maxW = mobile ? vw * 0.92 : Math.min(vw * 0.76, 920);
      const width = Math.min(maxW, availH * ratio);
      const height = width / ratio;
      const remainingCenterY = topReserve + availH / 2;
      const topAnchoredCenterY = topReserve + height / 2 + 12;
      const targetCenterY = mobile
        ? Math.min(remainingCenterY, topAnchoredCenterY)
        : remainingCenterY;
      return {
        width: Math.round(width),
        height: Math.round(height),
        y: Math.round(targetCenterY - vh / 2),
        borderRadius: mobile ? 16 : 24,
      };
    };

    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set('.gsap-reveal', { autoAlpha: 1, clearProps: 'transform,filter,clipPath' });
        gsap.set(['.main-card', '.cta-wrapper'], { autoAlpha: 0 });
        gsap.set('.progress-ring', { strokeDashoffset: 12 });
        return;
      }

      const initialCard = getCollapsedCardMetrics();

      if (disableTagline1Intro) {
        gsap.set('.text-track', { autoAlpha: 1, clearProps: 'transform,filter' });
      } else {
        gsap.set('.text-track', {
          autoAlpha: 0,
          y: 48,
          scale: 0.9,
          filter: 'blur(14px)',
          rotationX: -14,
        });
      }
      gsap.set('.text-days', { autoAlpha: 1, clipPath: 'inset(-30% 100% -30% -10%)' });
      gsap.set('.hero-intro-meta', { autoAlpha: 0, y: 18 });
      gsap.set('.main-card', {
        y: window.innerHeight + 180,
        width: initialCard.width,
        height: initialCard.height,
        borderRadius: `${initialCard.borderRadius}px`,
        autoAlpha: 1,
      });
      if (hasCardCover) {
        gsap.set('.card-cover-overlay', { autoAlpha: 1, scale: 1 });
      }
      gsap.set(
        [
          '.card-left-text',
          '.card-right-text',
          '.mockup-scroll-wrapper',
          '.floating-badge',
          '.phone-widget',
        ],
        { autoAlpha: 0 }
      );
      gsap.set('.cta-wrapper', { autoAlpha: 0, scale: 0.92 });

      const introTl = gsap.timeline({ delay: disableTagline1Intro ? 0.35 : 0.15 });
      if (!disableTagline1Intro) {
        introTl.to('.text-track', {
          duration: 1.3,
          autoAlpha: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          rotationX: 0,
          ease: 'expo.out',
        });
      }
      introTl
        .to(
          '.text-days',
          { duration: 1.05, clipPath: 'inset(-30% -10% -30% -10%)', ease: 'power4.inOut' },
          disableTagline1Intro ? 0 : '-=0.8'
        )
        .set('.text-days', { clearProps: 'clipPath' })
        .to(
          '.hero-intro-meta',
          { duration: 0.75, autoAlpha: 1, y: 0, stagger: 0.08, ease: 'power3.out' },
          '-=0.65'
        );

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: trackRef.current,
          ...(scroller ? { scroller } : {}),
          start: 'top top',
          end: 'bottom bottom',
          scrub: mobileAtInit ? true : 0.15,
          invalidateOnRefresh: !mobileAtInit,
          onLeaveBack: () => {
            gsap.set('.hero-text-wrapper', { autoAlpha: 1, scale: 1 });
            gsap.set('.bg-grid-theme', { autoAlpha: 0.6, scale: 1 });
            gsap.set('.cta-wrapper', { autoAlpha: 0, scale: 0.92 });
          },
          onScrubComplete: (self) => {
            if (self.progress <= 0.001) {
              gsap.set('.hero-text-wrapper', { autoAlpha: 1, scale: 1 });
              gsap.set('.bg-grid-theme', { autoAlpha: 0.6, scale: 1 });
              gsap.set('.cta-wrapper', { autoAlpha: 0, scale: 0.92 });
            }
          },
        },
      });

      scrollTl
        .fromTo(
          '.hero-text-wrapper',
          { autoAlpha: 1, scale: 1 },
          { scale: 1.06, autoAlpha: 0, ease: 'power2.inOut', duration: 1.4 },
          0
        )
        .fromTo(
          '.bg-grid-theme',
          { autoAlpha: 0.6, scale: 1 },
          { scale: 1.06, autoAlpha: 0, ease: 'power2.inOut', duration: 1.4 },
          0
        )
        .fromTo(
          '.main-card',
          { y: () => window.innerHeight + 180 },
          { y: 0, ease: 'power3.inOut', duration: 1.4 },
          0
        )
        .to({}, { duration: 0.35 })
        .to(
          '.main-card',
          { width: '100%', height: '100%', borderRadius: '0px', ease: 'power3.inOut', duration: 1.2 },
          'expand'
        );

      if (hasCardCover) {
        scrollTl.fromTo(
          '.card-cover-overlay',
          { autoAlpha: 1, scale: 1 },
          { autoAlpha: 0, scale: 1.04, ease: 'power2.inOut', duration: 0.9 },
          'expand'
        );
      }

      scrollTl
        .fromTo(
          '.mockup-scroll-wrapper',
          { y: 220, z: -380, rotationX: 40, rotationY: -24, autoAlpha: 0, scale: 0.65 },
          { y: 0, z: 0, rotationX: 0, rotationY: 0, autoAlpha: 1, scale: 1, ease: 'expo.out', duration: 2 },
          '-=0.65'
        )
        .fromTo(
          '.phone-widget',
          { y: 32, autoAlpha: 0, scale: 0.96 },
          { y: 0, autoAlpha: 1, scale: 1, stagger: 0.12, ease: 'back.out(1.2)', duration: 1.2 },
          '-=1.2'
        )
        .fromTo(
          '.progress-ring',
          { strokeDashoffset: 120 },
          { strokeDashoffset: 12, duration: 1.6, ease: 'power3.inOut' },
          '-=1.0'
        )
        .fromTo(
          '.counter-val',
          { innerHTML: 0 },
          { innerHTML: metricValue, snap: { innerHTML: 1 }, duration: 1.6, ease: 'expo.out' },
          '-=1.6'
        )
        .fromTo(
          '.floating-badge',
          { y: 80, autoAlpha: 0, scale: 0.75, rotationZ: -8 },
          { y: 0, autoAlpha: 1, scale: 1, rotationZ: 0, ease: 'back.out(1.4)', duration: 1.2, stagger: 0.16 },
          '-=1.5'
        )
        .fromTo(
          '.card-left-text',
          { x: -40, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, ease: 'power4.out', duration: 1.2 },
          '-=1.2'
        )
        .fromTo(
          '.card-right-text',
          { x: 40, autoAlpha: 0, scale: 0.85 },
          { x: 0, autoAlpha: 1, scale: 1, ease: 'expo.out', duration: 1.2 },
          '<'
        )
        .to({}, { duration: 1.6 })
        .to(
          ['.mockup-scroll-wrapper', '.card-left-text', '.card-right-text'],
          {
            scale: 0.9,
            y: -36,
            z: -180,
            autoAlpha: 0,
            ease: 'power3.in',
            duration: 1.0,
            stagger: 0.04,
          },
          'outro'
        )
        .to(
          '.floating-badge',
          { scale: 0.9, y: -36, autoAlpha: 0, ease: 'power3.in', duration: 1.0, stagger: 0.04 },
          'outro'
        )
        .to(
          '.main-card',
          {
            width: () => (dockCardAtEnd ? getDockedCardMetrics().width : getCollapsedCardMetrics().width),
            height: () => (dockCardAtEnd ? getDockedCardMetrics().height : getCollapsedCardMetrics().height),
            y: () => (dockCardAtEnd ? getDockedCardMetrics().y : 0),
            borderRadius: () =>
              `${dockCardAtEnd ? getDockedCardMetrics().borderRadius : getCollapsedCardMetrics().borderRadius}px`,
            ease: 'expo.inOut',
            duration: 1.4,
          },
          'pullback'
        );

      if (hasCardCover) {
        scrollTl.to(
          '.card-cover-overlay',
          { autoAlpha: 1, scale: 1, ease: 'power2.inOut', duration: 1.0 },
          'pullback+=0.2'
        );
      }

      scrollTl.fromTo(
        '.cta-wrapper',
        { autoAlpha: 0, scale: 0.92 },
        { autoAlpha: 1, scale: 1, ease: 'expo.inOut', duration: 1.3 },
        'pullback'
      );

      if (dockCardAtEnd) {
        scrollTl.to({}, { duration: 0.65 });
      } else {
        scrollTl
          .to({}, { duration: 0.35 })
          .to('.main-card', { y: -window.innerHeight - 300, ease: 'power3.in', duration: 1.2 });
      }
    }, trackRef);

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [metricValue, scrollContainerRef, scrollDistancePx, cardCoverContent, cardAspectRatio, dockCardAtEnd, disableTagline1Intro]);

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [isMobileViewport]);

  const effectiveScrollDistance =
    typeof window !== 'undefined' && prefersReducedMotion()
      ? 0
      : isMobileViewport
      ? Math.round(scrollDistancePx * 0.62)
      : scrollDistancePx;

  return (
    <div
      ref={trackRef}
      className={cn('relative w-full', className)}
      style={{
        height: effectiveScrollDistance > 0 ? `calc(100vh + ${effectiveScrollDistance}px)` : '100svh',
      }}
      {...props}
    >
      <div
        ref={containerRef}
        className="sticky top-0 w-full h-screen overflow-hidden flex items-center justify-center bg-transparent text-[var(--text-primary)] font-body antialiased"
        style={{ perspective: '1500px' }}
      >
        <div
          className="bg-grid-theme absolute inset-0 z-0 pointer-events-none opacity-60"
          aria-hidden="true"
        />

        {/* BACKGROUND LAYER 1: Opening Hero Intro */}
        <div className="hero-text-wrapper absolute z-10 flex flex-col items-center justify-center text-center w-full max-w-5xl px-5 sm:px-8 pt-14 will-change-transform transform-style-3d">
          {eyebrowText && (
            <div className="hero-intro-meta gsap-reveal inline-flex items-center gap-2.5 px-3.5 py-1.5 mb-6 rounded-full bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] shadow-sm">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-primary)] opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-primary)]" />
              </span>
              <span className="font-mono text-[11px] sm:text-xs tracking-[0.08em] uppercase text-[var(--text-highlight)] font-semibold">
                {eyebrowText}
              </span>
            </div>
          )}

          <h1 className="text-track gsap-reveal font-display text-3d-matte text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-[800] tracking-[-0.03em] leading-[1.02] mb-2 px-4 py-2">
            {tagline1}
          </h1>
          <p className="text-days gsap-reveal font-display text-silver-matte text-2xl sm:text-4xl md:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.1] px-4 py-2">
            {tagline2}
          </p>

          {introDescription && (
            <p className="hero-intro-meta gsap-reveal mt-5 max-w-xl text-sm sm:text-base md:text-lg text-[var(--text-secondary)] font-body leading-relaxed">
              {introDescription}
            </p>
          )}

          {(introPrimaryCta || introSecondaryCta) && (
            <div className="hero-intro-meta gsap-reveal dh-dbutton-row mt-7 pointer-events-auto">
              {introPrimaryCta && (
                <DitherButton
                  href={introPrimaryCta.href}
                  target={introPrimaryCta.target}
                  rel={introPrimaryCta.target === '_blank' ? 'noopener noreferrer' : undefined}
                >
                  {introPrimaryCta.label}
                </DitherButton>
              )}
              {introSecondaryCta && (
                <DitherButton
                  quiet
                  arrow={false}
                  href={introSecondaryCta.href}
                  target={introSecondaryCta.target}
                  rel={introSecondaryCta.target === '_blank' ? 'noopener noreferrer' : undefined}
                >
                  {introSecondaryCta.label}
                </DitherButton>
              )}
            </div>
          )}

          <span className="hero-intro-meta gsap-reveal mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Scroll to inspect ↓
          </span>
        </div>

        {/* BACKGROUND LAYER 2: Dither Wave CTA Section */}
        <div
          className={cn(
            'cta-wrapper absolute z-10 flex flex-col items-center text-center w-full gsap-reveal pointer-events-auto will-change-transform',
            showDitherWave ? 'inset-0' : 'justify-center px-4 py-12'
          )}
        >
          {(() => {
            const ctaInner = (
              <>
                <h2
                  className={cn(
                    'max-w-5xl font-display font-[800] tracking-tight px-6 py-4 -my-4',
                    dockCardAtEnd
                      ? 'text-3xl sm:text-5xl lg:text-6xl xl:text-[4rem] mb-4'
                      : 'text-4xl md:text-6xl lg:text-7xl mb-6',
                    showDitherWave
                      ? 'text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.35)]'
                      : 'text-silver-matte'
                  )}
                >
                  {ctaHeading}
                </h2>
                <p
                  className={cn(
                    'max-w-xl mx-auto font-body font-normal leading-relaxed',
                    dockCardAtEnd ? 'text-sm sm:text-base md:text-lg mb-6' : 'text-lg md:text-xl mb-10',
                    showDitherWave
                      ? 'text-blue-50/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)]'
                      : 'text-[var(--text-secondary)] mb-12'
                  )}
                >
                  {ctaDescription}
                </p>
                <div className="dh-dbutton-row">
                  <DitherButton
                    href={primaryCta?.href ?? '#projects'}
                    target={primaryCta?.target}
                    rel={
                      primaryCta?.rel ??
                      (primaryCta?.target === '_blank' ? 'noopener noreferrer' : undefined)
                    }
                    aria-label={primaryCta?.ariaLabel ?? primaryCta?.label ?? 'Explore'}
                  >
                    {primaryCta?.label ?? 'Explore'}
                  </DitherButton>
                  <DitherButton
                    quiet
                    href={secondaryCta?.href ?? '#contact'}
                    target={secondaryCta?.target}
                    rel={
                      secondaryCta?.rel ??
                      (secondaryCta?.target === '_blank' ? 'noopener noreferrer' : undefined)
                    }
                    aria-label={secondaryCta?.ariaLabel ?? secondaryCta?.label ?? 'Learn more'}
                  >
                    {secondaryCta?.label ?? 'Learn more'}
                  </DitherButton>
                </div>
              </>
            );
            return showDitherWave ? (
              <DitherWave className={dockCardAtEnd ? 'dh-wave--docked' : undefined}>
                {ctaInner}
              </DitherWave>
            ) : (
              ctaInner
            );
          })()}
        </div>

        {/* FOREGROUND LAYER: Physical Depth Card */}
        <div
          className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
          style={{ perspective: '1500px' }}
        >
          <div
            ref={mainCardRef}
            data-snow-ledge="card"
            className={cn(
              'main-card premium-depth-card relative overflow-hidden gsap-reveal flex items-center justify-center pointer-events-auto [contain:layout_style]',
              !cardAspectRatio &&
                'w-[92vw] md:w-[85vw] h-[92vh] md:h-[85vh] rounded-[32px] md:rounded-[40px]'
            )}
          >
            <div className="card-sheen" aria-hidden="true" />
            {cardCoverContent && (
              <div className="card-cover-overlay absolute inset-0 z-30 bg-[#09122B] overflow-hidden ring-1 ring-white/15">
                {cardCoverContent}
              </div>
            )}

            {/* DYNAMIC RESPONSIVE GRID */}
            <div className="relative w-full h-full max-w-7xl mx-auto px-4 lg:px-12 flex flex-col justify-evenly lg:grid lg:grid-cols-3 items-center lg:gap-8 z-10 pt-16 pb-6 lg:py-0">
              {/* 1. TOP (Mobile) / RIGHT (Desktop): BRAND DISPLAY */}
              <div className="card-right-text gsap-reveal order-1 lg:order-3 flex justify-center lg:justify-end z-20 w-full">
                <h2
                  className={cn(
                    'font-display font-black uppercase tracking-tighter text-card-silver-matte lg:mt-0 text-center lg:text-right',
                    brandName.length > 8
                      ? 'text-4xl md:text-5xl lg:text-[3.25rem] xl:text-[4rem]'
                      : 'text-5xl md:text-[5rem] lg:text-[6.5rem]',
                    brandClassName
                  )}
                >
                  {brandName}
                </h2>
              </div>

              {/* 2. MIDDLE (Mobile) / CENTER (Desktop): CUSTOM STAGE */}
              <div
                className="mockup-scroll-wrapper order-2 lg:order-2 relative w-full h-[380px] lg:h-[600px] flex items-center justify-center z-10"
                style={{ perspective: '1000px' }}
              >
                <div className="relative w-full h-full flex items-center justify-center transform scale-[0.75] sm:scale-90 lg:scale-100">
                  {centerContent && (
                    <div
                      ref={mockupRef}
                      className="relative flex flex-col items-center gap-3 will-change-transform transform-style-3d"
                    >
                      {centerContent}
                    </div>
                  )}

                  {/* Floating Glass Badges */}
                  <div
                    data-snow-ledge="button"
                    className="floating-badge absolute flex top-10 lg:top-14 left-[-12px] sm:left-[-70px] lg:left-[-135px] floating-ui-badge rounded-xl lg:rounded-2xl p-2.5 lg:p-3.5 items-center gap-3 z-30"
                  >
                    <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-blue-400/25 via-blue-500/10 to-transparent flex items-center justify-center border border-blue-400/35 shrink-0">
                      {badges[0].icon}
                    </div>
                    <div>
                      <p className="text-white text-xs lg:text-sm font-bold tracking-tight whitespace-nowrap">
                        {badges[0].title}
                      </p>
                      <p className="text-blue-200/65 text-[10px] lg:text-xs font-medium whitespace-nowrap">
                        {badges[0].subtitle}
                      </p>
                    </div>
                  </div>

                  <div
                    data-snow-ledge="button"
                    className="floating-badge absolute flex bottom-10 lg:bottom-16 right-[-12px] sm:right-[-70px] lg:right-[-135px] floating-ui-badge rounded-xl lg:rounded-2xl p-2.5 lg:p-3.5 items-center gap-3 z-30"
                  >
                    <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-indigo-400/25 via-purple-500/10 to-transparent flex items-center justify-center border border-indigo-400/35 shrink-0">
                      {badges[1].icon}
                    </div>
                    <div>
                      <p className="text-white text-xs lg:text-sm font-bold tracking-tight whitespace-nowrap">
                        {badges[1].title}
                      </p>
                      <p className="text-blue-200/65 text-[10px] lg:text-xs font-medium whitespace-nowrap">
                        {badges[1].subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. BOTTOM (Mobile) / LEFT (Desktop): CARD DESCRIPTION */}
              <div className="card-left-text gsap-reveal order-3 lg:order-1 flex flex-col justify-center text-center lg:text-left z-20 w-full lg:max-w-none px-4 lg:px-0">
                <h3 className="font-display text-white text-2xl md:text-3xl lg:text-4xl font-bold mb-2 lg:mb-5 tracking-tight">
                  {cardHeading}
                </h3>
                <div className="hidden md:block text-blue-100/75 text-sm md:text-base lg:text-lg font-normal leading-relaxed mx-auto lg:mx-0 max-w-sm lg:max-w-none">
                  {cardDescription}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
