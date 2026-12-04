'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const principles = [
  {
    index: '01',
    title: 'Measure before optimizing',
    detail: 'Profile bottlenecks, eliminate layout shifts, and keep interactions predictable.',
  },
  {
    index: '02',
    title: 'Strict types at boundaries',
    detail: 'Validate inputs, model state explicitly, and keep modules easy to reason about.',
  },
  {
    index: '03',
    title: 'Calm, durable interfaces',
    detail: 'Favor visual hierarchy, accessibility, and clarity over decorative clutter.',
  },
];

const proofMetrics = [
  {
    value: '9.16',
    label: 'CGPA · Merit Scholar',
    note: '4-year Academic Merit Scholarship, XIM',
  },
  {
    value: '900+',
    label: 'LeetCode Solved',
    note: 'Algorithms, graphs & dynamic programming',
  },
  {
    value: '800+',
    label: 'Days Active Streak',
    note: 'Consistent daily engineering practice',
  },
  {
    value: 'IEEE',
    label: 'Webmaster & Treasurer',
    note: 'XIM Student Branch · 2025–26',
  },
];

export function About() {
  return (
    <div className="w-full">
      {/* Editorial Magazine Opener */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 mb-10 border-b border-[var(--border-subtle)]">
        <h2 className="font-display font-[800] text-[clamp(2.1rem,4.4vw,3.75rem)] leading-[1.03] tracking-[-0.03em] text-[var(--text-highlight)] max-w-4xl">
          Turning complex ideas into fast, resilient software.
        </h2>
        <span className="font-mono text-xs tracking-[0.1em] uppercase text-[var(--text-muted)] shrink-0">
          B.Tech CSE · XIM &apos;27
        </span>
      </div>

      {/* Streamlined 2-Column Editorial Spread (Portrait moved to Hero) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(260px,0.85fr)] gap-10 lg:gap-14 items-start">
        {/* LEFT COLUMN: Narrative + Engineering Principles */}
        <div className="min-w-0 flex flex-col justify-between">
          <div className="space-y-4 font-body text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
            <p>
              I&apos;m a Computer Science undergraduate at XIM University focused on bridging
              thoughtful interface craft with dependable backend architecture. I care deeply
              about clarity, sub-second speed, and codebases that stay straightforward to
              maintain at scale.
            </p>
            <p>
              Backed by over 900 solved algorithmic challenges across an 800+ day active streak,
              I approach engineering from first principles—designing low-latency vision
              pipelines, typed frontends, and clean systems built for real users.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--border-subtle)]">
            <h3 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-muted)] mb-4">
              How I Engineer
            </h3>
            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {principles.map((item) => (
                <div key={item.index} className="py-3.5 flex items-baseline gap-4">
                  <span className="font-mono text-xs font-semibold text-[var(--accent-text)] shrink-0 tabular-nums">
                    {item.index}
                  </span>
                  <div className="min-w-0">
                    <p className="font-body text-sm font-semibold text-[var(--text-highlight)]">
                      {item.title}
                    </p>
                    <p className="font-body text-sm text-[var(--text-secondary)] mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-5">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="swiss-link-sweep inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-highlight)] hover:text-[var(--accent-text)] transition-colors"
              >
                <span>Resume PDF</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://leetcode.com/u/TheUjjwal/"
                target="_blank"
                rel="noopener noreferrer"
                className="swiss-link-sweep inline-flex items-center gap-1.5 min-h-[36px] font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-highlight)] hover:text-[var(--accent-text)] transition-colors"
              >
                <span>LeetCode Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Typographic Proof Column */}
        <div className="border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] pt-6 lg:pt-0 lg:pl-10">
          <h3 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--text-muted)] mb-4">
            Verified Proof
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-5 lg:gap-y-0 lg:divide-y lg:divide-[var(--border-subtle)]">
            {proofMetrics.map((metric) => (
              <div key={metric.label} className="lg:py-4 lg:first:pt-0 lg:last:pb-0">
                <div className="font-display font-[800] text-3xl xl:text-4xl text-[var(--text-highlight)] tracking-tight tabular-nums leading-none">
                  {metric.value}
                </div>
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--accent-text)] font-semibold mt-1.5">
                  {metric.label}
                </div>
                <p className="font-body text-xs text-[var(--text-secondary)] mt-1">
                  {metric.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
