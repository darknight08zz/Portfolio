'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import {
  animate,
  createAnimatable,
  createScope,
  createTimeline,
  cubicBezier,
  onScroll,
  splitText,
  stagger,
} from 'animejs';
import { InteractiveKnot3D } from '@/components/ui/InteractiveKnot3D';
import { hasFinePointer, prefersReducedMotion } from '@/lib/lenis';

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = prefersReducedMotion();
    const finePointer = hasFinePointer();

    const scope = createScope({ root }).add(() => {
      const easeOut = cubicBezier(0.16, 1, 0.3, 1);
      const easeBounce = cubicBezier(0.34, 1.36, 0.64, 1);
      const styles = getComputedStyle(document.documentElement);
      const accentHex = styles.getPropertyValue('--accent-primary').trim() || '#243AD8';
      const inkHex = styles.getPropertyValue('--text-highlight').trim() || '#141513';

      const splitter = splitText('.hero-split-title', {
        chars: { wrap: 'clip' },
      });

      splitter.chars.forEach((c: HTMLElement) => {
        c.style.webkitTextStroke = `1.5px ${accentHex}`;
      });

      const tl = createTimeline({
        defaults: { ease: easeOut },
      });

      let loopTimer: ReturnType<typeof setTimeout> | null = null;
      let cancelled = false;

      const clearCharStyles = () => {
        splitter.chars.forEach((c: HTMLElement) => {
          c.style.color = '';
          c.style.webkitTextStroke = '';
        });
      };

      const addTitleReveal = (
        targetTl: ReturnType<typeof createTimeline>,
        ink: string,
        opts: { riseY: string; riseDur: number; fillDur: number; staggerMs: number; riseOffset: string; fillOffset: string; periodFrom: number; periodDur: number; periodEase: typeof easeOut }
      ) => {
        targetTl
          .add(
            splitter.chars,
            {
              y: [opts.riseY, '0%'],
              color: ['rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0)'],
              opacity: [0, 1],
              duration: opts.riseDur,
              delay: stagger(opts.staggerMs),
            },
            opts.riseOffset
          )
          .add(
            splitter.chars,
            {
              color: ['rgba(0, 0, 0, 0)', ink],
              duration: opts.fillDur,
              delay: stagger(opts.staggerMs),
              onComplete: () => {
                clearCharStyles();
                scheduleTitleLoop();
              },
            },
            opts.fillOffset
          )
          .add(
            '.hero-period',
            { scale: [opts.periodFrom, 1], duration: opts.periodDur, ease: opts.periodEase },
            opts.fillOffset
          );
      };

      const scheduleTitleLoop = () => {
        if (cancelled) return;
        loopTimer = setTimeout(() => {
          if (cancelled) return;
          if (document.hidden) {
            scheduleTitleLoop();
            return;
          }

          const liveStyles = getComputedStyle(document.documentElement);
          const liveAccent = liveStyles.getPropertyValue('--accent-primary').trim() || '#243AD8';
          const liveInk = liveStyles.getPropertyValue('--text-highlight').trim() || '#141513';
          const easeFlow = cubicBezier(0.22, 1, 0.36, 1);

          splitter.chars.forEach((c: HTMLElement) => {
            c.style.webkitTextStroke = `1.5px ${liveAccent}`;
          });

          const loopTl = createTimeline({ defaults: { ease: easeFlow } }).add(splitter.chars, {
            y: reduce ? ['0%', '-24%'] : ['0%', '-105%'],
            color: [liveInk, 'rgba(0, 0, 0, 0)'],
            opacity: [1, 0],
            duration: reduce ? 340 : 460,
            delay: stagger(reduce ? 24 : 38),
            ease: 'inOut(2)',
          });

          addTitleReveal(loopTl, liveInk, {
            riseY: reduce ? '24%' : '105%',
            riseDur: reduce ? 420 : 680,
            fillDur: reduce ? 420 : 620,
            staggerMs: reduce ? 24 : 38,
            riseOffset: '-=180',
            fillOffset: '-=340',
            periodFrom: 0.5,
            periodDur: 420,
            periodEase: reduce ? easeFlow : easeBounce,
          });
        }, 5000);
      };

      tl.add('.hero-rail-divider', {
        scaleY: [0, 1],
        duration: reduce ? 260 : 550,
      });

      addTitleReveal(tl, inkHex, {
        riseY: reduce ? '20%' : '105%',
        riseDur: reduce ? 260 : 480,
        fillDur: reduce ? 240 : 420,
        staggerMs: reduce ? 10 : 22,
        riseOffset: '-=240',
        fillOffset: '-=280',
        periodFrom: 0,
        periodDur: 260,
        periodEase: reduce ? easeOut : easeBounce,
      });

      tl.add(
          '.hero-stagger',
          {
            y: reduce ? [4, 0] : [12, 0],
            opacity: [0, 1],
            duration: reduce ? 240 : 420,
            delay: stagger(reduce ? 20 : 45),
          },
          '-=220'
        )
        .add(
          '.hero-knot-stage',
          {
            scale: reduce ? [0.98, 1] : [0.94, 1],
            opacity: [0, 1],
            duration: reduce ? 280 : 620,
          },
          '-=280'
        );

      animate('.hero-title-scroll-wrap', {
        y: reduce ? [0, -10] : [0, -28],
        opacity: [1, 0.45],
        ease: 'linear',
        autoplay: onScroll({
          target: root,
          enter: 'top top',
          leave: 'bottom top',
          sync: 0.25,
        }),
      });

      if (finePointer && titleRef.current && ctaRef.current) {
        const titleAnim = createAnimatable(titleRef.current, {
          x: 420,
          y: 420,
          ease: 'out(3)',
        });
        const ctaAnim = createAnimatable(ctaRef.current, {
          x: 240,
          y: 240,
          ease: 'out(3)',
        });

        const onMove = (e: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          titleAnim.x(nx * -16);
          titleAnim.y(ny * -10);
        };

        const onCtaMove = (e: PointerEvent) => {
          if (!ctaRef.current) return;
          const r = ctaRef.current.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
          ctaAnim.x(Math.max(-8, Math.min(8, dx)));
          ctaAnim.y(Math.max(-6, Math.min(6, dy)));
        };

        const onCtaLeave = () => {
          ctaAnim.x(0);
          ctaAnim.y(0);
        };

        root.addEventListener('pointermove', onMove);
        const ctaEl = ctaRef.current;
        ctaEl.addEventListener('pointermove', onCtaMove);
        ctaEl.addEventListener('pointerleave', onCtaLeave);

        return () => {
          root.removeEventListener('pointermove', onMove);
          ctaEl.removeEventListener('pointermove', onCtaMove);
          ctaEl.removeEventListener('pointerleave', onCtaLeave);
        };
      }
      return () => {
        cancelled = true;
        if (loopTimer) clearTimeout(loopTimer);
      };
    });

    return () => scope.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative min-h-[100svh] w-full pt-[64px] bg-transparent overflow-x-clip"
    >
      {/* Swiss 26% / 74% Asymmetric Split-Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[26%_74%] min-h-[calc(100svh-64px)] w-full">
        {/* LEFT COLUMN: Warm Linen Rail */}
        <div className="relative z-10 flex flex-col justify-between px-6 sm:px-8 lg:px-10 py-8 lg:py-10 bg-transparent">
          {/* Animated 1px Split Seam */}
          <span
            aria-hidden="true"
            className="hero-rail-divider hidden lg:block absolute right-0 top-0 bottom-0 w-[1px] bg-[var(--border-subtle)] origin-top"
          />

          {/* Top Role Kicker */}
          <span className="hero-stagger font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[var(--text-secondary)]">
            Software Engineer &amp; Frontend
          </span>

          {/* Dual-Tone Expressive Subhead */}
          <div className="hero-stagger my-10 lg:my-0 lg:pt-36">
            <div className="flex items-start gap-2.5">
              <span className="font-mono text-base font-semibold text-[var(--accent-primary)] leading-none mt-1 select-none">
                +
              </span>
              <p className="text-base sm:text-lg leading-snug">
                <span className="block font-body font-medium text-[var(--text-highlight)]">
                  Building typed, low-latency
                </span>
                <span className="block font-serif italic text-[1.3em] text-[var(--text-secondary)] mt-0.5">
                  web &amp; distributed software.
                </span>
              </p>
            </div>
          </div>

          {/* Bottom-Left Availability & Engineering Telemetry */}
          <div className="hero-stagger space-y-3 pt-6 border-t lg:border-t-0 border-[var(--border-subtle)]">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[2px] bg-[var(--bg-card)]/90 border border-[var(--accent-primary)]/40 shadow-sm">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-primary)] opacity-60" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent-primary)]" />
              </span>
              <span className="font-mono text-xs sm:text-[13px] tracking-[0.08em] uppercase text-[var(--text-highlight)] font-bold">
                Open to Roles &amp; Internships
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--text-secondary)] leading-relaxed">
              900+ LeetCode · 800+ Streak · 9.16 CGPA
            </p>
          </div>
        </div>

        {/* RIGHT STAGE: Warm Travertine Gallery Surface */}
        <div className="relative z-20 flex flex-col justify-between px-6 sm:px-10 lg:px-12 py-8 lg:py-10 bg-[color-mix(in_srgb,var(--bg-secondary)_76%,transparent)]">
          {/* Subtle Outlined Wireframe Typography Backdrop */}
          <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            <span className="outline-watermark select-none font-display text-[clamp(5rem,14vw,13rem)] leading-none tracking-[-0.04em] uppercase absolute right-4 bottom-16 opacity-70 whitespace-nowrap">
              Engineer
            </span>
          </div>

          {/* Top-Right Micro Label */}
          <div className="relative z-10 flex items-center justify-between lg:justify-end">
            <span className="hero-stagger font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[var(--text-secondary)]">
              Portfolio — 2026
            </span>
          </div>

          {/* Monumental Crossing Display Headline + Interactive 3D Knot */}
          <div className="relative my-auto py-8 lg:py-4 flex flex-col justify-center">
            <div className="hero-title-scroll-wrap">
              <h1
                ref={titleRef}
                aria-label="Ujjwal Prajapati"
                className="relative z-20 font-display font-[800] text-[clamp(2rem,6.4vw,6.2rem)] leading-[0.95] tracking-[-0.04em] text-[var(--text-highlight)] lg:-ml-[26%] xl:-ml-[24%] whitespace-nowrap select-none pointer-events-none"
              >
                <span className="hero-split-title inline-block">Ujjwal Prajapati</span>
                <span
                  aria-hidden="true"
                  className="hero-period inline-block w-[0.15em] h-[0.15em] bg-[var(--accent-primary)] ml-1.5 align-baseline origin-bottom-left"
                />
              </h1>
            </div>

            {/* Interactive 3D Sculptural Focal Object */}
            <div className="hero-knot-stage relative z-10 lg:self-end lg:w-[62%] xl:w-[56%] mt-4 lg:-mt-10">
              <InteractiveKnot3D />
            </div>
          </div>

          {/* Bottom Stage Bar: Location & Magnetic Rectangular CTA */}
          <div className="hero-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-4">
            <div>
              <span className="block font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1">
                Based in
              </span>
              <p className="font-body text-xs sm:text-sm font-medium text-[var(--text-highlight)]">
                India · XIM &apos;27, building everywhere.
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2">
              <a
                ref={ctaRef}
                href="#projects"
                data-cursor-label="Work"
                className="group inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-[2px] bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-[var(--accent-contrast-text)] font-body text-xs sm:text-sm font-medium tracking-wide transition-colors shadow-sm"
              >
                <span>Explore my work</span>
                <ArrowDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              </a>
              <a
                href="#contact"
                className="swiss-link-sweep font-body text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-highlight)] transition-colors inline-flex items-center gap-1"
              >
                <span>Have a project in mind?</span>
                <span className="font-mono">↗</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
