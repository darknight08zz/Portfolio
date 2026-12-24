'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, Code2, ShieldCheck, Zap } from 'lucide-react';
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
      {...props}
    >
      {children}
      {arrow && <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
    </button>
  );
}

export interface HeroCtaConfig {
  label: string;
  sublabel: string;
  href: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
}

export interface HeroBadgeConfig {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

export interface HeroPhoneFeatureConfig {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  tag?: string;
  accent?: 'blue' | 'emerald' | 'indigo';
}

export interface CinematicHeroProps extends React.HTMLAttributes<HTMLDivElement> {
  brandName?: string;
  brandClassName?: string;
  eyebrowText?: string;
  eyebrowMeta?: React.ReactNode;
  tagline1?: React.ReactNode;
  disableTagline1Intro?: boolean;
  tagline2?: string;
  introDescription?: string;
  introPrimaryCta?: { label: string; href: string; target?: string };
  introSecondaryCta?: { label: string; href: string; target?: string };
  cardHeading?: string;
  cardDescription?: React.ReactNode;
  cardCoverImage?: string;
  cardCoverContent?: React.ReactNode;
  cardCoverAlt?: string;
  cardCoverHref?: string;
  cardCoverBadge?: string;
  cardAspectRatio?: number;
  dockCardAtEnd?: boolean;
  centerContent?: React.ReactNode;
  metricValue?: number;
  metricSuffix?: string;
  metricLabel?: string;
  metricSublabel?: string;
  ctaHeading?: string;
  ctaDescription?: string;
  showDitherWave?: boolean;
  ctaButtonsVariant?: 'modern' | 'dither';
  phoneEyebrow?: string;
  phoneTitle?: string;
  phoneAvatar?: string;
  phoneAvatarImage?: string;
  phonePreviewImage?: string;
  phonePreviewClassName?: string;
  phonePreviewAlt?: string;
  phonePreviewTag?: string;
  phoneActionTitle?: string;
  phoneActionSubtitle?: string;
  phoneFeatures?: [HeroPhoneFeatureConfig, HeroPhoneFeatureConfig];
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

const DEFAULT_PHONE_FEATURES: [HeroPhoneFeatureConfig, HeroPhoneFeatureConfig] = [
  {
    icon: <Code2 className="w-4 h-4 text-blue-400" aria-hidden="true" />,
    title: 'Full-Stack & Edge AI',
    subtitle: 'Next.js · FastAPI · TS',
    tag: 'PROD',
    accent: 'blue',
  },
  {
    icon: <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />,
    title: 'Verified Delivery',
    subtitle: '299/299 automated tests',
    tag: 'PASS',
    accent: 'emerald',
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
  eyebrowMeta,
  tagline1 = 'Ujjwal Prajapati.',
  disableTagline1Intro = false,
  tagline2 = 'Built to scale.',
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
  cardCoverImage,
  cardCoverContent,
  cardCoverAlt = 'Featured work preview',
  cardCoverHref,
  cardCoverBadge,
  cardAspectRatio,
  dockCardAtEnd = false,
  centerContent,
  metricValue = 900,
  metricSuffix = '+',
  metricLabel = 'Problems Solved',
  metricSublabel = '9.16 CGPA · 800+ Day Streak',
  ctaHeading = "Let's build something useful.",
  ctaDescription = 'Open to full-time Software Engineering and Frontend roles for the Class of 2027.',
  showDitherWave = true,
  ctaButtonsVariant = 'dither',
  phoneEyebrow = 'Portfolio',
  phoneTitle = 'Ujjwal Prajapati',
  phoneAvatar = 'UP',
  phoneAvatarImage,
  phonePreviewImage,
  phonePreviewClassName = 'object-cover object-top',
  phonePreviewAlt = 'Preview',
  phonePreviewTag = 'FEATURED',
  phoneActionTitle = 'Explore Projects',
  phoneActionSubtitle = 'Systems, AI & Frontend builds',
  phoneFeatures = DEFAULT_PHONE_FEATURES,
  badges = DEFAULT_BADGES,
  primaryCta,
  secondaryCta,
  scrollContainerRef,
  scrollDistancePx = 3800,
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

  // 1. Desktop Mouse Interaction Logic (spotlight + subtle 3D phone tilt)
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

  // 2. Scroll-Choreographed GSAP Timeline
  useEffect(() => {
    const detectedScroller = scrollContainerRef?.current ?? findScrollContainer(trackRef.current);
    scrollerRef.current = detectedScroller;
    const scroller = detectedScroller instanceof Window ? undefined : detectedScroller;

    const reduce = prefersReducedMotion();
    const hasCardCover = Boolean(cardCoverImage || cardCoverContent);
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
  }, [metricValue, scrollContainerRef, scrollDistancePx, cardCoverImage, cardCoverContent, cardAspectRatio, dockCardAtEnd, disableTagline1Intro]);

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
          {(eyebrowText || eyebrowMeta) && (
            <div className="hero-intro-meta gsap-reveal flex flex-wrap items-center justify-center gap-2.5 mb-6 pointer-events-auto">
              {eyebrowText && (
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-card)]/90 border border-[var(--border-subtle)] shadow-sm">
                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-primary)] opacity-60" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-primary)]" />
                  </span>
                  <span className="font-mono text-[11px] sm:text-xs tracking-[0.08em] uppercase text-[var(--text-highlight)] font-semibold">
                    {eyebrowText}
                  </span>
                </div>
              )}
              {eyebrowMeta}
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
                {ctaButtonsVariant === 'dither' ? (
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
                ) : (
                  <div className="flex flex-col sm:flex-row gap-5">
                    <a
                      href={primaryCta?.href ?? '#projects'}
                      target={primaryCta?.target}
                      rel={
                        primaryCta?.rel ??
                        (primaryCta?.target === '_blank' ? 'noopener noreferrer' : undefined)
                      }
                      onClick={(e) => handleHashNavigation(e, primaryCta?.href)}
                      className="btn-modern-light flex items-center justify-center gap-3 px-7 py-3.5 rounded-[1rem] group"
                    >
                      {primaryCta?.icon}
                      <div className="text-left">
                        <div className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                          {primaryCta?.sublabel ?? 'Explore'}
                        </div>
                        <div className="text-lg font-bold leading-none tracking-tight">
                          {primaryCta?.label ?? 'Work'}
                        </div>
                      </div>
                    </a>
                    <a
                      href={secondaryCta?.href ?? '#contact'}
                      target={secondaryCta?.target}
                      rel={
                        secondaryCta?.rel ??
                        (secondaryCta?.target === '_blank' ? 'noopener noreferrer' : undefined)
                      }
                      onClick={(e) => handleHashNavigation(e, secondaryCta?.href)}
                      className="btn-modern-dark flex items-center justify-center gap-3 px-7 py-3.5 rounded-[1rem] group"
                    >
                      {secondaryCta?.icon}
                      <div className="text-left">
                        <div className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                          {secondaryCta?.sublabel ?? 'Connect'}
                        </div>
                        <div className="text-lg font-bold leading-none tracking-tight">
                          {secondaryCta?.label ?? 'Resume'}
                        </div>
                      </div>
                    </a>
                  </div>
                )}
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
            className={cn(
              'main-card premium-depth-card relative overflow-hidden gsap-reveal flex items-center justify-center pointer-events-auto [contain:layout_style]',
              !cardAspectRatio &&
                'w-[92vw] md:w-[85vw] h-[92vh] md:h-[85vh] rounded-[32px] md:rounded-[40px]'
            )}
          >
            <div className="card-sheen" aria-hidden="true" />
            {(cardCoverContent || cardCoverImage) && (
              <div className="card-cover-overlay absolute inset-0 z-30 bg-[#09122B] overflow-hidden ring-1 ring-white/15">
                {cardCoverContent ? (
                  cardCoverContent
                ) : cardCoverHref ? (
                  <a
                    href={cardCoverHref}
                    target={cardCoverHref.startsWith('#') ? undefined : '_blank'}
                    rel={cardCoverHref.startsWith('#') ? undefined : 'noopener noreferrer'}
                    onClick={(e) => handleHashNavigation(e, cardCoverHref)}
                    aria-label={cardCoverAlt}
                    className="block w-full h-full cursor-pointer relative group"
                  >
                    <img
                      src={cardCoverImage}
                      alt={cardCoverAlt}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-white/10" />
                    {cardCoverBadge && (
                      <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-center justify-between gap-3">
                        <span className="px-3 py-1.5 rounded-md bg-black/65 backdrop-blur-md border border-white/15 font-mono text-[11px] uppercase tracking-[0.1em] text-white">
                          {cardCoverBadge}
                        </span>
                        <span className="px-3 py-1.5 rounded-md bg-[var(--accent-primary)] text-white font-mono text-[11px] uppercase tracking-[0.08em]">
                          View Build ↗
                        </span>
                      </div>
                    )}
                  </a>
                ) : (
                  <>
                    <img
                      src={cardCoverImage}
                      alt={cardCoverAlt}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-white/10 pointer-events-none" />
                  </>
                )}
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

              {/* 2. MIDDLE (Mobile) / CENTER (Desktop): CUSTOM STAGE OR IPHONE MOCKUP */}
              <div
                className="mockup-scroll-wrapper order-2 lg:order-2 relative w-full h-[380px] lg:h-[600px] flex items-center justify-center z-10"
                style={{ perspective: '1000px' }}
              >
                <div
                  className={cn(
                    'relative w-full h-full flex items-center justify-center transform',
                    centerContent ? 'scale-[0.75] sm:scale-90 lg:scale-100' : 'scale-[0.65] md:scale-85 lg:scale-100'
                  )}
                >
                  {centerContent ? (
                    <div
                      ref={mockupRef}
                      className="relative flex flex-col items-center gap-3 will-change-transform transform-style-3d"
                    >
                      {centerContent}
                    </div>
                  ) : (
                    <div
                      ref={mockupRef}
                      className="relative w-[280px] h-[580px] rounded-[3rem] iphone-bezel flex flex-col will-change-transform transform-style-3d"
                    >
                    <div
                      className="absolute top-[120px] -left-[3px] w-[3px] h-[25px] hardware-btn rounded-l-md z-0"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-[160px] -left-[3px] w-[3px] h-[45px] hardware-btn rounded-l-md z-0"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-[220px] -left-[3px] w-[3px] h-[45px] hardware-btn rounded-l-md z-0"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute top-[170px] -right-[3px] w-[3px] h-[70px] hardware-btn rounded-r-md z-0 scale-x-[-1]"
                      aria-hidden="true"
                    />

                    <div className="absolute inset-[7px] bg-[#070b14] rounded-[2.5rem] overflow-hidden shadow-[inset_0_0_15px_rgba(0,0,0,1)] text-white z-10">
                      <div
                        className="absolute inset-0 screen-glare z-40 pointer-events-none"
                        aria-hidden="true"
                      />

                      <div className="absolute top-[5px] left-1/2 -translate-x-1/2 w-[100px] h-[28px] bg-black rounded-full z-50 flex items-center justify-end px-3 shadow-[inset_0_-1px_2px_rgba(255,255,255,0.1)]">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)] animate-pulse" />
                      </div>

                      {showDitherWave ? (
                        <>
                          <DitherWave className="dh-wave--phone" />
                          <div className="relative z-10 w-full h-full pt-11 px-3.5 pb-6 flex flex-col justify-between">
                            <div>
                              <div className="phone-widget flex items-center justify-between mb-2.5">
                                <div className="flex items-center gap-1.5">
                                  {phoneAvatarImage ? (
                                    <img
                                      src={phoneAvatarImage}
                                      alt={phoneTitle}
                                      className="w-5 h-5 rounded-full object-cover border border-white/30"
                                    />
                                  ) : (
                                    <span className="w-4 h-4 rounded-[5px] bg-white/15 border border-white/25 flex items-center justify-center">
                                      <span className="w-1.5 h-1.5 rounded-[2px] bg-white" />
                                    </span>
                                  )}
                                  <span className="text-[11.5px] font-semibold tracking-tight text-white">
                                    {phoneTitle}
                                  </span>
                                </div>
                                <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[8px] font-semibold tracking-wider text-white backdrop-blur-md">
                                  {phoneAvatar}
                                </span>
                              </div>

                              <div className="phone-widget mb-2.5">
                                <p className="text-[17px] leading-[1.08] font-semibold tracking-[-0.03em] text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]">
                                  {tagline1}
                                  <br />
                                  {tagline2}
                                </p>
                                <p className="text-[9px] text-blue-100/85 mt-1 leading-snug">
                                  {metricSublabel}
                                </p>
                                <div className="flex items-center gap-1.5 mt-2.5">
                                  <DitherButton
                                    href={primaryCta?.href ?? '#projects'}
                                    target={primaryCta?.target}
                                    rel={
                                      primaryCta?.rel ??
                                      (primaryCta?.target === '_blank'
                                        ? 'noopener noreferrer'
                                        : undefined)
                                    }
                                    className="dh-dbutton--sm"
                                  >
                                    {primaryCta?.label ?? 'Projects'}
                                  </DitherButton>
                                  <DitherButton
                                    quiet
                                    arrow={false}
                                    href={secondaryCta?.href ?? '/resume.pdf'}
                                    target={secondaryCta?.target}
                                    rel={
                                      secondaryCta?.rel ??
                                      (secondaryCta?.target === '_blank'
                                        ? 'noopener noreferrer'
                                        : undefined)
                                    }
                                    className="dh-dbutton--sm"
                                  >
                                    {secondaryCta?.label ?? 'Resume'}
                                  </DitherButton>
                                </div>
                              </div>

                              {phonePreviewImage && (
                                <div className="phone-widget rounded-2xl overflow-hidden border border-white/[0.12] bg-[#0b101b] shadow-[0_18px_36px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]">
                                  <div className="h-4 px-2.5 flex items-center justify-between border-b border-white/[0.06] bg-white/[0.025]">
                                    <div className="flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                                      <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                                      <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
                                    </div>
                                    <span className="text-[7.5px] text-white/45 tracking-wide">
                                      {phoneEyebrow}
                                    </span>
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
                                  </div>
                                  <img
                                    src={phonePreviewImage}
                                    alt={phonePreviewAlt}
                                    className={cn('w-full aspect-[16/9]', phonePreviewClassName)}
                                  />
                                </div>
                              )}
                            </div>

                            <div className="space-y-2 pb-1">
                              <div className="phone-widget rounded-xl border border-white/[0.09] bg-white/[0.035] px-2.5 py-2 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
                                    <svg className="w-10 h-10" viewBox="0 0 48 48" aria-hidden="true">
                                      <circle
                                        cx="24"
                                        cy="24"
                                        r="19"
                                        fill="none"
                                        stroke="rgba(255,255,255,0.08)"
                                        strokeWidth="4.5"
                                      />
                                      <circle
                                        className="progress-ring"
                                        cx="24"
                                        cy="24"
                                        r="19"
                                        fill="none"
                                        stroke="var(--accent-primary, #3450E8)"
                                        strokeWidth="4.5"
                                      />
                                    </svg>
                                    <span className="counter-val absolute text-[9px] font-bold tracking-tight text-white">
                                      0
                                    </span>
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-[10.5px] font-semibold text-white truncate leading-tight">
                                      {metricValue}
                                      {metricSuffix} {metricLabel}
                                    </p>
                                    <p className="text-[8.5px] text-blue-200/65 truncate mt-0.5">
                                      {phonePreviewTag}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {phoneFeatures.map((feat, idx) =>
                                    feat.tag ? (
                                      <span
                                        key={idx}
                                        className="px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 text-[7.5px] font-semibold tracking-wider text-blue-200/90"
                                      >
                                        {feat.tag}
                                      </span>
                                    ) : null
                                  )}
                                </div>
                              </div>

                              <a
                                href={primaryCta?.href ?? '#projects'}
                                target={primaryCta?.target}
                                rel={
                                  primaryCta?.rel ??
                                  (primaryCta?.target === '_blank' ? 'noopener noreferrer' : undefined)
                                }
                                onClick={(e) => handleHashNavigation(e, primaryCta?.href ?? '#projects')}
                                className="phone-widget rounded-xl border border-white/[0.09] bg-gradient-to-b from-white/[0.055] to-white/[0.02] px-2.5 py-2 flex items-center justify-between gap-2 hover:border-blue-400/35 transition-colors"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="dh-phone-swatch w-7 h-7 rounded-lg border border-white/25 shrink-0 shadow-[0_4px_12px_rgba(37,99,255,0.4)]" />
                                  <div className="min-w-0">
                                    <p className="text-[10.5px] font-semibold text-white truncate leading-tight">
                                      {phoneActionTitle}
                                    </p>
                                    <p className="text-[8.5px] text-neutral-400 truncate mt-0.5">
                                      {phoneActionSubtitle}
                                    </p>
                                  </div>
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-white/45 shrink-0" aria-hidden="true" />
                              </a>
                            </div>

                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[110px] h-[4px] bg-white/20 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                          </div>
                        </>
                      ) : (
                        <>
                          <div
                            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,255,0.22),transparent_55%)] pointer-events-none"
                            aria-hidden="true"
                          />
                          <div className="relative w-full h-full pt-11 px-4 pb-6 flex flex-col justify-between">
                            <div>
                              <div className="phone-widget flex justify-between items-center mb-3.5">
                                <div className="flex flex-col">
                                  <span className="text-[9px] text-blue-300/80 uppercase tracking-[0.18em] font-bold mb-0.5">
                                    {phoneEyebrow}
                                  </span>
                                  <span className="text-base font-bold tracking-tight text-white drop-shadow-md">
                                    {phoneTitle}
                                  </span>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/25 to-indigo-500/10 text-white flex items-center justify-center font-bold text-[11px] border border-blue-400/30">
                                  {phoneAvatar}
                                </div>
                              </div>

                              {phonePreviewImage && (
                                <div className="phone-widget widget-depth rounded-2xl overflow-hidden mb-3 relative">
                                  <img
                                    src={phonePreviewImage}
                                    alt={phonePreviewAlt}
                                    className={cn('w-full aspect-[16/9]', phonePreviewClassName)}
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#050914]/80 via-transparent to-transparent" />
                                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                                    <span className="text-[10px] font-semibold tracking-tight text-white/95">
                                      {phoneTitle}
                                    </span>
                                    <span className="px-1.5 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/40 text-[8px] font-bold uppercase tracking-wider text-blue-100">
                                      {phonePreviewTag}
                                    </span>
                                  </div>
                                </div>
                              )}

                              <div className="phone-widget widget-depth rounded-2xl p-2.5 flex items-center gap-3 mb-2.5">
                                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                                  <svg className="w-12 h-12" viewBox="0 0 48 48" aria-hidden="true">
                                    <circle
                                      cx="24"
                                      cy="24"
                                      r="19"
                                      fill="none"
                                      stroke="rgba(255,255,255,0.06)"
                                      strokeWidth="4.5"
                                    />
                                    <circle
                                      className="progress-ring"
                                      cx="24"
                                      cy="24"
                                      r="19"
                                      fill="none"
                                      stroke="var(--accent-primary, #3B82F6)"
                                      strokeWidth="4.5"
                                    />
                                  </svg>
                                  <span className="counter-val absolute text-xs font-extrabold tracking-tight text-white">
                                    0
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                    <span className="text-[11px] font-bold text-white truncate">
                                      {metricLabel}
                                    </span>
                                  </div>
                                  <p className="text-[9px] text-blue-200/60 truncate mt-0.5">
                                    {metricSublabel}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2 pb-1">
                              {phoneFeatures.map((feat, idx) => {
                                const accentClasses =
                                  feat.accent === 'emerald'
                                    ? 'from-emerald-500/25 to-emerald-600/5 border-emerald-400/25 text-emerald-300'
                                    : feat.accent === 'indigo'
                                    ? 'from-indigo-500/25 to-indigo-600/5 border-indigo-400/25 text-indigo-300'
                                    : 'from-blue-500/25 to-blue-600/5 border-blue-400/25 text-blue-300';
                                return (
                                  <div
                                    key={idx}
                                    className="phone-widget widget-depth rounded-2xl p-2.5 flex items-center gap-2.5"
                                  >
                                    <div
                                      className={cn(
                                        'w-8 h-8 rounded-xl bg-gradient-to-br flex items-center justify-center border shadow-inner shrink-0',
                                        accentClasses
                                      )}
                                    >
                                      {feat.icon}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <p className="text-[11px] font-semibold text-white truncate leading-tight">
                                        {feat.title}
                                      </p>
                                      <p className="text-[9px] text-neutral-400 truncate mt-0.5">
                                        {feat.subtitle}
                                      </p>
                                    </div>
                                    {feat.tag && (
                                      <span className="px-1.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-[8px] font-bold tracking-wider text-neutral-300 shrink-0">
                                        {feat.tag}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[110px] h-[4px] bg-white/20 rounded-full shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  )}

                  {/* Floating Glass Badges */}
                  <div className="floating-badge absolute flex top-10 lg:top-14 left-[-12px] sm:left-[-70px] lg:left-[-135px] floating-ui-badge rounded-xl lg:rounded-2xl p-2.5 lg:p-3.5 items-center gap-3 z-30">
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

                  <div className="floating-badge absolute flex bottom-10 lg:bottom-16 right-[-12px] sm:right-[-70px] lg:right-[-135px] floating-ui-badge rounded-xl lg:rounded-2xl p-2.5 lg:p-3.5 items-center gap-3 z-30">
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
