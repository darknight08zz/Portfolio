'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useTheme } from 'next-themes';
import { createAnimatable, createScope, createTimeline, cubicBezier, splitText, stagger } from 'animejs';
import ProfileCard from '@/components/ui/ProfileCard';
import { buttonVariants } from '@/components/ui/button';
import { hasFinePointer, prefersReducedMotion, scrollToHash } from '@/lib/lenis';

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = prefersReducedMotion();
    const finePointer = hasFinePointer();

    let loopTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const scope = createScope({ root }).add(() => {
      if (!reduce) {
        const easeOut = cubicBezier(0.16, 1, 0.3, 1);
        const easeBounce = cubicBezier(0.34, 1.36, 0.64, 1);
        const styles = getComputedStyle(document.documentElement);
        const accentHex = styles.getPropertyValue('--accent-primary').trim() || '#1D35D4';
        const inkHex = styles.getPropertyValue('--text-highlight').trim() || '#141513';

        const splitter = splitText('.hero-split-title', {
          chars: { wrap: 'clip' },
        });

        splitter.chars.forEach((c: HTMLElement) => {
          c.style.webkitTextStroke = `1.5px ${accentHex}`;
        });

        const clearCharStyles = () => {
          splitter.chars.forEach((c: HTMLElement) => {
            c.style.color = '';
            c.style.webkitTextStroke = '';
          });
        };

        const addTitleReveal = (
          targetTl: ReturnType<typeof createTimeline>,
          ink: string,
          opts: {
            riseY: string;
            riseDur: number;
            fillDur: number;
            staggerMs: number;
            riseOffset: string;
            fillOffset: string;
            periodFrom: number;
            periodDur: number;
            periodEase: typeof easeOut;
          }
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
            const liveAccent = liveStyles.getPropertyValue('--accent-primary').trim() || '#1D35D4';
            const liveInk = liveStyles.getPropertyValue('--text-highlight').trim() || '#141513';
            const easeFlow = cubicBezier(0.22, 1, 0.36, 1);

            splitter.chars.forEach((c: HTMLElement) => {
              c.style.webkitTextStroke = `1.5px ${liveAccent}`;
            });

            const loopTl = createTimeline({ defaults: { ease: easeFlow } }).add(splitter.chars, {
              y: ['0%', '-105%'],
              color: [liveInk, 'rgba(0, 0, 0, 0)'],
              opacity: [1, 0],
              duration: 460,
              delay: stagger(38),
              ease: 'inOut(2)',
            });

            addTitleReveal(loopTl, liveInk, {
              riseY: '105%',
              riseDur: 680,
              fillDur: 620,
              staggerMs: 38,
              riseOffset: '-=180',
              fillOffset: '-=340',
              periodFrom: 0.5,
              periodDur: 420,
              periodEase: easeBounce,
            });
          }, 5000);
        };

        const tl = createTimeline({ defaults: { ease: easeOut } });

        tl.add('.hero-rail-divider', {
          scaleY: [0, 1],
          duration: 480,
        });

        addTitleReveal(tl, inkHex, {
          riseY: '105%',
          riseDur: 480,
          fillDur: 420,
          staggerMs: 22,
          riseOffset: '-=240',
          fillOffset: '-=280',
          periodFrom: 0,
          periodDur: 260,
          periodEase: easeBounce,
        });

        tl.add(
          '.hero-entrance',
          {
            y: [12, 0],
            opacity: [0.85, 1],
            duration: 460,
            delay: stagger(55),
          },
          '-=220'
        );
      }

      if (finePointer && !reduce && titleRef.current && ctaRef.current) {
        const titleAnim = createAnimatable(titleRef.current, {
          x: 380,
          y: 380,
          ease: 'out(3)',
        });
        const ctaAnim = createAnimatable(ctaRef.current, {
          x: 220,
          y: 220,
          ease: 'out(3)',
        });

        const onMove = (e: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          titleAnim.x(nx * -8);
          titleAnim.y(ny * -5);
        };

        const onCtaMove = (e: PointerEvent) => {
          if (!ctaRef.current) return;
          const r = ctaRef.current.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
          ctaAnim.x(Math.max(-6, Math.min(6, dx)));
          ctaAnim.y(Math.max(-5, Math.min(5, dy)));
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
      return undefined;
    });

    return () => {
      cancelled = true;
      if (loopTimer) clearTimeout(loopTimer);
      scope.revert();
    };
  }, []);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToHash(href);
  };

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <section
      ref={rootRef}
      id="home"
      className="relative w-full pt-[68px] bg-transparent overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(250px,28%)_minmax(0,1fr)] min-h-[calc(100svh-68px)]">
        {/* LEFT COLUMN (Desktop rail; ordered below main intro on mobile/tablet so H1 + CTA stay above the fold) */}
        <div className="order-2 lg:order-1 relative z-10 flex flex-col justify-between gap-8 px-5 sm:px-8 lg:px-10 py-8 lg:py-12 border-t lg:border-t-0 border-[var(--border-subtle)]">
          <span
            aria-hidden="true"
            className="hero-rail-divider hidden lg:block absolute right-0 top-0 bottom-0 w-[1px] bg-[var(--border-subtle)] origin-top"
          />

          <div className="hidden lg:block hero-entrance">
            <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              Software Engineer &amp; Frontend
            </span>
          </div>

          <div className="hero-entrance hidden lg:block my-auto">
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="font-mono text-base font-semibold text-[var(--accent-text)] leading-none mt-1 select-none"
              >
                +
              </span>
              <p className="text-lg leading-snug">
                <span className="block font-body font-medium text-[var(--text-highlight)]">
                  Building typed, low-latency
                </span>
                <span className="block font-serif italic text-[1.25em] text-[var(--text-secondary)] mt-0.5">
                  web &amp; distributed software.
                </span>
              </p>
            </div>
          </div>

          <div className="hero-entrance space-y-3">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-[4px] bg-[var(--bg-card)] border border-[var(--border-subtle)]">
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent-primary)] opacity-50" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--accent-primary)]" />
              </span>
              <span className="font-mono text-xs tracking-[0.06em] uppercase text-[var(--text-highlight)] font-semibold">
                Open to SDE &amp; Internships
              </span>
            </div>
            <p className="font-mono text-xs text-[var(--text-secondary)] leading-relaxed">
              900+ LeetCode · 800+ Streak · 9.16 CGPA
            </p>
          </div>
        </div>

        {/* RIGHT STAGE: Primary Identity, Multi-Layer 3D Portrait & Actions */}
        <div className="order-1 lg:order-2 relative z-20 flex flex-col justify-between gap-8 px-5 sm:px-8 lg:px-12 py-8 lg:py-12 bg-[color-mix(in_srgb,var(--bg-secondary)_72%,transparent)]">
          {/* Top Metadata Bar */}
          <div className="hero-entrance flex items-center justify-between gap-4">
            <span className="lg:hidden font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-secondary)]">
              Software Engineer &amp; Frontend
            </span>
          </div>

          {/* Display Headline + Multi-Layer 3D Animated Portrait */}
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.05fr)_auto] items-center gap-8 lg:gap-10 my-auto">
            <div className="hero-entrance space-y-5">
              <h1
                ref={titleRef}
                aria-label="Ujjwal Prajapati"
                className="font-display font-[800] text-[clamp(2.5rem,5.2vw,4.65rem)] leading-[0.98] tracking-[-0.03em] text-[var(--text-highlight)]"
              >
                <span className="hero-split-title">Ujjwal Prajapati</span>
                <span
                  aria-hidden="true"
                  className="hero-period inline-block w-[0.16em] h-[0.16em] bg-[var(--accent-primary)] ml-1.5 align-baseline origin-bottom-left"
                />
              </h1>

              {/* Mobile/Tablet subhead directly under name for immediate above-the-fold clarity */}
              <p className="lg:hidden text-base sm:text-lg leading-snug max-w-md">
                <span className="font-body font-medium text-[var(--text-highlight)]">
                  Building typed, low-latency{' '}
                </span>
                <span className="font-serif italic text-[1.18em] text-[var(--text-secondary)]">
                  web &amp; distributed software.
                </span>
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  ref={ctaRef}
                  href="#projects"
                  onClick={(e) => handleAnchorClick(e, '#projects')}
                  data-cursor-label="Work"
                  className={buttonVariants({ variant: 'default', size: 'default' })}
                >
                  <span>Explore my work</span>
                  <ArrowDown className="w-4 h-4" />
                </a>
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="Resume"
                  className={buttonVariants({ variant: 'secondary', size: 'default' })}
                >
                  <span>Download Resume</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="hero-entrance flex justify-center xl:justify-end">
              <ProfileCard
                avatarUrl="/Ujjwal_Profile_photo.jpeg"
                miniAvatarUrl="/Ujjwal_Profile_photo.jpeg"
                name="Ujjwal Prajapati"
                title="B.Tech CSE · XIM '27"
                handle="darknight08zz"
                handleHref="https://github.com/darknight08zz"
                status="Available for SDE"
                statusColor={isDark ? '#758EFF' : '#1D35D4'}
                contactText="Reach out"
                onContactClick={() => scrollToHash('#contact')}
                theme={isDark ? 'dark' : 'light'}
                radius={8}
                holo={0.65}
                glare={0.55}
                tiltStrength={10}
                parallax={7}
                intro
              />
            </div>
          </div>

          {/* Bottom Stage Metadata */}
          <div className="hero-entrance flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4 border-t border-[var(--border-subtle)]">
            <div>
              <span className="block font-mono text-xs tracking-[0.1em] uppercase text-[var(--text-muted)] mb-0.5">
                Based in
              </span>
              <p className="font-body text-sm font-medium text-[var(--text-highlight)]">
                Bhubaneswar, India · XIM &apos;27.
              </p>
            </div>

            <a
              href="#contact"
              onClick={(e) => handleAnchorClick(e, '#contact')}
              className="swiss-link-sweep font-body text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors inline-flex items-center gap-1.5 min-h-[40px] self-start sm:self-auto"
            >
              <span>Have a project or role in mind?</span>
              <span className="font-mono" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
