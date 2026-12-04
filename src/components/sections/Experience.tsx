'use client';

import React, { useEffect, useRef } from 'react';
import { Briefcase, Code, GraduationCap } from 'lucide-react';
import { animate, createScope, onScroll } from 'animejs';
import { prefersReducedMotion } from '@/lib/lenis';
import { TimelineItem } from '@/components/ui/TimelineItem';

const journeyItems = [
  {
    icon: <Briefcase className="w-4 h-4 md:w-5 md:h-5" />,
    title: 'Software Engineering Intern',
    subtitle: 'PixScript Technologies',
    date: 'May 2026 – Jun 2026',
    bullets: [
      'Architected high-throughput API communication layers and unified application state across distributed modules.',
      'Optimized core rendering pipelines, eliminating layout shifts and accelerating page interaction times.',
      'Collaborated in rapid agile engineering cycles with Git workflows, code reviews, and automated testing.',
    ],
    link: {
      url: '/PixScripti_Ujjwal_Internship_Completion_Certificate.pdf',
      label: 'Internship Certificate',
    },
  },
  {
    icon: <Code className="w-4 h-4 md:w-5 md:h-5" />,
    title: 'Frontend Developer (Freelance)',
    subtitle: 'Independent Engineering',
    date: 'Jan 2024 – Present',
    bullets: [
      'Engineered custom, production-grade web applications with Next.js, React, and TypeScript for diverse clients.',
      'Crafted design-first, accessible component systems with responsive fluid typography and micro-interactions.',
      'Managed full project lifecycles from architecture design and state models to production deployment.',
    ],
  },
  {
    icon: <GraduationCap className="w-4 h-4 md:w-5 md:h-5" />,
    title: 'B.Tech in Computer Science',
    subtitle: 'Xavier University, Bhubaneswar',
    date: '2023 – 2027',
    bullets: [
      'Current CGPA: 9.16 (Four-year Academic Merit Scholarship recipient for top academic standing).',
      'Elected as Webmaster & Treasurer of IEEE XIM Student Branch for Academic Year 2025-26, leading technical events.',
    ],
  },
];

export function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    const timelineEl = timelineRef.current;
    if (!root || !timelineEl || prefersReducedMotion()) return;

    const scope = createScope({ root }).add(() => {
      animate('.exp-scroll-spine', {
        scaleY: [0, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: timelineEl,
          enter: 'bottom-=80 top',
          leave: 'center center',
          sync: 0.25,
        }),
      });
    });

    return () => scope.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="experience"
      className="py-16 md:py-24 bg-[color-mix(in_srgb,var(--bg-secondary)_72%,transparent)] border-t border-[var(--border-subtle)]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(250px,28%)_minmax(0,1fr)] gap-10 lg:gap-14 items-start">
          {/* LEFT RAIL: Section Heading & Period */}
          <div className="space-y-4 lg:sticky lg:top-24">
            <h2 className="text-heading text-[var(--text-highlight)] font-[800] tracking-tight">
              Experience &amp; verified history
            </h2>
            <p className="font-mono text-xs tracking-[0.1em] uppercase text-[var(--text-muted)]">
              2023 — Present
            </p>
          </div>

          {/* RIGHT COLUMN: Vertical Timeline */}
          <div ref={timelineRef} className="relative min-w-0">
            <span
              aria-hidden="true"
              className="exp-scroll-spine hidden sm:block absolute left-[17px] md:left-[21px] top-3 bottom-6 w-[2px] bg-[var(--accent-primary)]/60 origin-top z-0"
            />
            {journeyItems.map((item, index) => (
              <TimelineItem
                key={item.title}
                {...item}
                isLast={index === journeyItems.length - 1}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
