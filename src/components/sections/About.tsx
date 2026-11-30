'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  createAnimatable,
  createScope,
  createTimeline,
  cubicBezier,
  stagger,
} from 'animejs';
import { useReveal } from '@/hooks/useReveal';
import { hasFinePointer, prefersReducedMotion } from '@/lib/lenis';

const arsenalSummary = [
  { label: 'Frontend', stack: 'React, Next.js, TypeScript' },
  { label: 'Backend', stack: 'Node.js, FastAPI, REST APIs' },
  { label: 'Systems', stack: 'Docker, PostgreSQL, MongoDB' },
];

const journeySummary = [
  '2026 — PixScript Technologies · Software Engineering Intern',
  '2024–Now — Independent · Freelance Frontend Developer',
  '2023–27 — B.Tech CSE, XIM University (IEEE CS Treasurer)',
];

export function About() {
  const { ref, inView } = useReveal();
  const scopeRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState({ cgpa: '9.16', lc: 900, streak: 800 });

  useEffect(() => {
    const root = scopeRef.current;
    if (!root || !inView) return;

    const reduce = prefersReducedMotion();
    const finePointer = hasFinePointer();

    const scope = createScope({ root }).add(() => {
      const easeOut = cubicBezier(0.16, 1, 0.3, 1);

      const tl = createTimeline({
        defaults: { ease: easeOut },
      });

      tl.add('.about-portrait-curtain', {
        clipPath: reduce
          ? ['inset(0% 0 0 0)', 'inset(0% 0 0 0)']
          : ['inset(16% 0 0 0)', 'inset(0% 0 0 0)'],
        opacity: [0, 1],
        duration: reduce ? 260 : 580,
      })
        .add(
          '.about-rule-row',
          {
            x: reduce ? [0, 0] : [-10, 0],
            opacity: [0, 1],
            duration: reduce ? 220 : 380,
            delay: stagger(reduce ? 20 : 45),
          },
          '-=240'
        )
        .add(
          '.about-headline-reveal',
          {
            y: reduce ? [4, 0] : [16, 0],
            opacity: [0, 1],
            duration: reduce ? 240 : 520,
          },
          '-=260'
        )
        .add(
          '.about-ledger-row',
          {
            y: reduce ? [0, 0] : [10, 0],
            opacity: [0, 1],
            duration: reduce ? 220 : 360,
            delay: stagger(reduce ? 20 : 40),
          },
          '-=240'
        );

      // Count-up telemetry numbers smoothly
      const tracker = { cgpa: 0, lc: 0, streak: 0 };
      animate(tracker, {
        cgpa: 9.16,
        lc: 900,
        streak: 800,
        duration: reduce ? 450 : 850,
        ease: easeOut,
        onUpdate: () => {
          setCounts({
            cgpa: tracker.cgpa.toFixed(2),
            lc: Math.round(tracker.lc),
            streak: Math.round(tracker.streak),
          });
        },
      });

      if (finePointer && frameRef.current) {
        const frameEl = frameRef.current;
        const imgEl = frameEl.querySelector('.about-portrait-img') as HTMLElement | null;
        if (imgEl) {
          const imgAnim = createAnimatable(imgEl, {
            x: 260,
            y: 260,
            scale: 260,
            ease: 'out(3)',
          });

          const onMove = (e: PointerEvent) => {
            const r = frameEl.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            imgAnim.x(nx * 8);
            imgAnim.y(ny * 8);
            imgAnim.scale(1.03);
          };

          const onLeave = () => {
            imgAnim.x(0);
            imgAnim.y(0);
            imgAnim.scale(1);
          };

          frameEl.addEventListener('pointermove', onMove);
          frameEl.addEventListener('pointerleave', onLeave);
          return () => {
            frameEl.removeEventListener('pointermove', onMove);
            frameEl.removeEventListener('pointerleave', onLeave);
          };
        }
      }
    });

    return () => scope.revert();
  }, [inView]);

  const telemetryRows = [
    "XIM UNIVERSITY '27",
    `${counts.cgpa} CGPA — MERIT`,
    `${counts.lc}+ LEETCODE SOLVED`,
    `${counts.streak}+ DAYS STREAK`,
  ];

  return (
    <div
      ref={(el) => {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = el;
        scopeRef.current = el;
      }}
      className="w-full"
    >
      {/* Top Editorial Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[var(--text-highlight)] font-semibold">
            Profile — Background
          </span>
        </div>
        <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[var(--text-secondary)]">
          Engineering Dossier
        </span>
      </div>

      {/* Swiss 26% / 74% Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[26%_74%] gap-10 lg:gap-14 items-start">
        {/* LEFT COLUMN: Portrait in Matte Travertine Frame + Ruled Telemetry */}
        <div className="w-full max-w-[340px]">
          <div
            ref={frameRef}
            className="about-portrait-curtain p-3 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] rounded-[2px] transition-colors"
          >
            <div className="aspect-[4/4.6] w-full overflow-hidden bg-[var(--bg-card)]">
              <img
                src="/Ujjwal_Profile_photo.jpeg"
                alt="Ujjwal Prajapati — Software Engineer & Frontend Developer"
                className="about-portrait-img w-full h-full object-cover object-[center_18%] will-change-transform"
              />
            </div>
          </div>

          <div className="mt-5 border-t border-[var(--border-subtle)]">
            {telemetryRows.map((row) => (
              <div
                key={row}
                className="about-rule-row py-2.5 border-b border-[var(--border-subtle)] font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--text-highlight)] tabular-nums"
              >
                {row}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Mixed Headline, Bio & Two-Column Ledger */}
        <div className="flex flex-col justify-between">
          <div className="about-headline-reveal">
            <h2 className="font-display font-[800] text-[clamp(2rem,4.4vw,3.8rem)] leading-[1.02] tracking-[-0.03em] text-[var(--text-highlight)] mb-7">
              Turning complex ideas into{' '}
              <span className="font-serif italic font-normal text-[var(--text-highlight)]">
                fast, resilient software
              </span>
              <span
                aria-hidden="true"
                className="inline-block w-[0.17em] h-[0.17em] bg-[var(--accent-primary)] ml-1.5 align-baseline"
              />
            </h2>

            <div className="space-y-4 font-body font-[400] text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl mb-10">
              <p>
                I&apos;m a Computer Science undergraduate at XIM University focused on bridging
                thoughtful interface craft with dependable backend architecture. I care deeply
                about clarity, sub-second speed, and codebases that stay effortless to maintain at
                scale.
              </p>
              <p>
                Backed by over 900 solved algorithmic challenges across an 800+ day active streak,
                I approach engineering from first principles—designing low-latency vision
                pipelines, typed frontends, and clean systems that feel calm and intentional.
              </p>
            </div>
          </div>

          {/* 1px-Ruled Summary Ledger: Technical Arsenal & Journey */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[var(--border-subtle)]">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] pb-3 border-b border-[var(--border-subtle)]">
                Technical Arsenal
              </h3>
              <div>
                {arsenalSummary.map((item) => (
                  <div
                    key={item.label}
                    className="about-ledger-row py-3 border-b border-[var(--border-subtle)] flex items-baseline gap-4 text-xs sm:text-sm"
                  >
                    <span className="font-body font-semibold text-[var(--text-highlight)] w-20 shrink-0">
                      {item.label}
                    </span>
                    <span className="font-body text-[var(--text-secondary)]">
                      — {item.stack}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)] pb-3 border-b border-[var(--border-subtle)]">
                Journey
              </h3>
              <div>
                {journeySummary.map((line) => (
                  <div
                    key={line}
                    className="about-ledger-row py-3 border-b border-[var(--border-subtle)] font-body text-xs sm:text-sm text-[var(--text-primary)]"
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
