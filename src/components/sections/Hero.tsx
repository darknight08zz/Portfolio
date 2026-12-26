'use client';

import React, { useEffect, useRef } from 'react';
import { ShieldCheck, Zap } from 'lucide-react';
import { createAnimatable, createScope, createTimeline, cubicBezier, splitText, stagger } from 'animejs';
import ProfileCard from '@/components/ui/ProfileCard';
import { CinematicHero } from '@/components/ui/dithering-scroll-animated-hero';
import { hasFinePointer, prefersReducedMotion, scrollToHash } from '@/lib/lenis';

function DitherIntroCover() {
  return (
    <div
      className="relative w-full h-full overflow-hidden select-none text-white"
      style={{
        background:
          'linear-gradient(135deg, #2956FF 0%, #1D35D4 48%, #0E194D 100%)',
      }}
    >
      {/* Halftone Dither Dot Matrix Fade */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-80"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(244, 243, 239, 0.55) 1.25px, transparent 1.25px)',
          backgroundSize: '6px 6px',
          maskImage:
            'linear-gradient(160deg, transparent 22%, rgba(0,0,0,0.45) 58%, rgba(0,0,0,0.95) 100%)',
          WebkitMaskImage:
            'linear-gradient(160deg, transparent 22%, rgba(0,0,0,0.45) 58%, rgba(0,0,0,0.95) 100%)',
        }}
      />

      <div className="relative z-10 w-full h-full grid grid-cols-[1.22fr_0.78fr] md:grid-cols-[1.08fr_0.92fr] items-center gap-3 sm:gap-6 px-4 py-4 sm:px-10 sm:py-9 lg:px-14">
        {/* Left: Personal Identity & Intro Copy */}
        <div className="flex flex-col justify-center text-left max-w-lg min-w-0">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-4">
            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-white text-[#1D35D4] font-display font-black text-[10px] sm:text-xs flex items-center justify-center shadow-sm shrink-0">
              UP
            </span>
            <span className="font-mono text-[10px] sm:text-xs tracking-[0.1em] sm:tracking-[0.12em] uppercase text-white/90 font-semibold truncate">
              Ujjwal Prajapati
            </span>
          </div>

          <h2 className="font-display font-[800] text-lg min-[390px]:text-xl sm:text-4xl lg:text-[2.85rem] leading-[1.04] tracking-[-0.03em] text-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.28)]">
            Software &amp;
            <br />
            Frontend Engineer.
          </h2>

          <p className="mt-1.5 sm:mt-3.5 text-[11px] sm:text-sm lg:text-base text-blue-50/90 font-body leading-snug sm:leading-relaxed max-w-md line-clamp-3 sm:line-clamp-none">
            Building typed, low-latency Next.js platforms, interactive developer tools, and edge AI
            systems.
          </p>

          <div className="mt-2.5 sm:mt-5 flex flex-wrap items-center gap-1 sm:gap-2 font-mono text-[9px] sm:text-[11px] text-white/95">
            <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/15 border border-white/25">
              900+ LeetCode
            </span>
            <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/15 border border-white/25">
              9.16 CGPA
            </span>
            <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-white/15 border border-white/25">
              XIM &apos;27
            </span>
          </div>
        </div>

        {/* Right: Portrait + Tilted Engineering Preview Cards */}
        <div className="relative h-full flex items-center justify-center md:justify-end">
          {/* Secondary tilted project card (top-right backdrop) */}
          <div className="hidden sm:block absolute -top-2 -right-3 w-40 lg:w-48 rounded-xl overflow-hidden bg-white p-1.5 shadow-[0_22px_45px_rgba(0,0,0,0.45)] rotate-[9deg] opacity-90">
            <img
              src="/projects/crowdshield.jpg"
              alt="CrowdShield AI preview"
              className="w-full aspect-[16/10] object-cover rounded-lg"
            />
            <div className="px-1.5 pt-1.5 pb-0.5 flex items-center justify-between text-[9px] font-mono text-slate-800 font-semibold">
              <span>CrowdShield</span>
              <span className="text-[#1D35D4]">AI</span>
            </div>
          </div>

          {/* Secondary tilted project card (bottom-right backdrop) */}
          <div className="hidden sm:block absolute -bottom-3 right-2 w-40 lg:w-48 rounded-xl overflow-hidden bg-[#0E1322] p-1.5 border border-white/15 shadow-[0_22px_45px_rgba(0,0,0,0.55)] rotate-[-8deg]">
            <img
              src="/projects/vtrace.jpg"
              alt="VTRACE DSA visualizer preview"
              className="w-full aspect-[16/10] object-cover rounded-lg"
            />
            <div className="px-1.5 pt-1.5 pb-0.5 flex items-center justify-between text-[9px] font-mono text-blue-100 font-semibold">
              <span>VTRACE</span>
              <span className="text-emerald-300">60 FPS</span>
            </div>
          </div>

          {/* Primary Tilted Portrait Card */}
          <div className="relative z-10 w-[96px] min-[390px]:w-[110px] sm:w-48 lg:w-56 rounded-xl sm:rounded-2xl bg-white p-1 sm:p-2 shadow-[0_20px_48px_rgba(0,0,0,0.5)] -rotate-[4deg] sm:-rotate-[6deg] md:mr-14">
            <div className="relative rounded-lg sm:rounded-xl overflow-hidden bg-slate-900 aspect-[4/4.4]">
              <img
                src="/Ujjwal_Profile_photo.jpeg"
                alt="Ujjwal Prajapati"
                className="w-full h-full object-cover object-[50%_18%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-1.5 left-2 right-2 sm:bottom-2 sm:left-2.5 sm:right-2.5 flex items-center justify-between text-white">
                <span className="font-mono text-[7.5px] sm:text-[10px] font-semibold tracking-wide truncate">
                  Bhubaneswar
                </span>
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);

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
        const inkHex = styles.getPropertyValue('--text-highlight').trim() || '#111210';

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
            const liveInk = liveStyles.getPropertyValue('--text-highlight').trim() || '#111210';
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
        addTitleReveal(tl, inkHex, {
          riseY: '105%',
          riseDur: 480,
          fillDur: 420,
          staggerMs: 22,
          riseOffset: '0',
          fillOffset: '-=280',
          periodFrom: 0,
          periodDur: 260,
          periodEase: easeBounce,
        });
      }

      if (finePointer && !reduce && titleRef.current) {
        const titleAnim = createAnimatable(titleRef.current, {
          x: 380,
          y: 380,
          ease: 'out(3)',
        });

        const onMove = (e: PointerEvent) => {
          const rect = root.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          titleAnim.x(nx * -8);
          titleAnim.y(ny * -5);
        };

        root.addEventListener('pointermove', onMove);
        return () => {
          root.removeEventListener('pointermove', onMove);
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

  return (
    <section ref={rootRef} id="home" className="relative w-full bg-transparent">
      <CinematicHero
        eyebrowText="Open to SDE & Internships · XIM '27"
        disableTagline1Intro={true}
        tagline1={
          <span ref={titleRef} aria-label="Ujjwal Prajapati" className="inline-block">
            <span className="hero-split-title">Ujjwal Prajapati</span>
            <span
              aria-hidden="true"
              className="hero-period inline-block w-[0.16em] h-[0.16em] bg-[var(--accent-primary)] ml-1.5 align-baseline origin-bottom-left"
            />
          </span>
        }
        tagline2="Software & Frontend Engineer."
        introDescription="Building typed, low-latency web platforms, interactive visualizers, and full-stack systems."
        introPrimaryCta={{
          label: 'Explore my work',
          href: '#projects',
        }}
        introSecondaryCta={{
          label: 'Download Resume',
          href: '/resume.pdf',
          target: '_blank',
        }}
        brandName="UJJWAL"
        cardCoverContent={<DitherIntroCover />}
        cardAspectRatio={1200 / 630}
        dockCardAtEnd={true}
        cardHeading="Builder & Problem Solver."
        cardDescription={
          <>
            Final-year B.Tech CSE student at{' '}
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash('#about');
              }}
              className="text-white font-semibold underline decoration-blue-400/60 underline-offset-4 hover:text-blue-300 transition-colors"
            >
              XIM University
            </a>{' '}
            (<span className="text-white font-semibold">9.16 CGPA</span>) crafting fast interfaces
            and production systems in{' '}
            <span className="text-white font-semibold">Next.js, TypeScript &amp; Python</span>,
            backed by <span className="text-white font-semibold">900+ LeetCode</span> solutions.
          </>
        }
        centerContent={
          <div className="flex flex-col items-center gap-3.5">
            <div data-snow-ledge="card" className="phone-widget w-[265px] sm:w-[295px]">
              <ProfileCard
                className="!w-full"
                avatarUrl="/Ujjwal_Profile_photo.jpeg"
                miniAvatarUrl="/Ujjwal_Profile_photo.jpeg"
                name="Ujjwal Prajapati"
                title="B.Tech CSE · XIM '27"
                handle="darknight08zz"
                handleHref="https://github.com/darknight08zz"
                status="Available for SDE"
                statusColor="#758EFF"
                contactText="Reach out"
                onContactClick={() => scrollToHash('#contact')}
                theme="dark"
                radius={14}
                holo={0.65}
                glare={0.55}
                enableTilt={false}
                parallax={7}
                intro={false}
              />
            </div>

            <div
              data-snow-ledge="button"
              className="phone-widget widget-depth w-[265px] sm:w-[295px] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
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
                  <p className="text-xs font-semibold text-white truncate leading-tight">
                    900+ LeetCode Solved
                  </p>
                  <p className="text-[10px] text-blue-200/70 truncate mt-0.5">
                    800+ Day Streak · 9.16 CGPA
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 font-mono text-[9px] font-semibold tracking-wider text-blue-200 shrink-0">
                DSA
              </span>
            </div>
          </div>
        }
        metricValue={900}
        badges={[
          {
            icon: <Zap className="w-4 h-4 lg:w-5 lg:h-5 text-blue-300" aria-hidden="true" />,
            title: '900+ LeetCode',
            subtitle: '800+ Day Active Streak',
          },
          {
            icon: <ShieldCheck className="w-4 h-4 lg:w-5 lg:h-5 text-indigo-300" aria-hidden="true" />,
            title: '9.16 CGPA',
            subtitle: "B.Tech CSE · XIM '27",
          },
        ]}
        ctaHeading="Engineering with craft & speed."
        ctaDescription="From interactive frontend architecture to full-stack AI pipelines—explore my shipped work or reach out for 2027 SDE roles."
        showDitherWave={true}
        primaryCta={{
          sublabel: 'View',
          label: 'Projects',
          href: '#projects',
          ariaLabel: 'Explore featured projects',
        }}
        secondaryCta={{
          sublabel: 'Connect',
          label: 'Contact',
          href: '#contact',
          ariaLabel: 'Jump to contact section',
        }}
        scrollDistancePx={2200}
      />
    </section>
  );
}
