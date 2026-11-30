'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Code, GraduationCap } from 'lucide-react';
import { animate, createScope, onScroll } from 'animejs';
import { useReveal } from '@/hooks/useReveal';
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
      'Elected as Webmaster & Treasurer of IEEE XIM Computer Society Student Branch for Academic Year 2025-26, leading technical events.',
    ],
  },
];

export function Experience() {
  const { ref, inView } = useReveal();
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = sectionRef.current;
    const timelineEl = timelineRef.current;
    if (!root || !timelineEl) return;

    const scope = createScope({ root }).add(() => {
      animate('.exp-header-rule', {
        scaleX: [0, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: root,
          enter: 'bottom top',
          leave: 'center center',
          sync: 0.25,
        }),
      });

      animate('.exp-scroll-spine', {
        scaleY: [0, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: timelineEl,
          enter: 'bottom-=100 top',
          leave: 'center center',
          sync: 0.2,
        }),
      });
    });

    return () => scope.revert();
  }, []);

  return (
    <section
      ref={(el) => {
        (ref as React.MutableRefObject<HTMLElement | null>).current = el;
        sectionRef.current = el;
      }}
      id="experience"
      className="py-20 md:py-24 bg-[color-mix(in_srgb,var(--bg-secondary)_76%,transparent)] border-t border-[var(--border-subtle)]"
    >
      <div className="container mx-auto px-6 md:px-10 max-w-5xl">
        
        {/* Editorial Section Header */}
        <div className="relative mb-12 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <span
            aria-hidden="true"
            className="exp-header-rule absolute left-0 right-0 bottom-0 h-[1px] bg-[var(--border-subtle)] origin-left"
          />
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              className="flex items-center gap-2.5 mb-2.5"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] shrink-0" />
              <span className="font-mono text-[11px] text-[var(--text-highlight)] tracking-[0.16em] uppercase font-semibold">
                Career Journey &amp; Milestones
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 }}
              className="text-heading text-[var(--text-highlight)] font-[800] tracking-tight"
            >
              Experience &amp;{' '}
              <span className="font-serif italic font-normal">verified history.</span>
            </motion.h2>
          </div>
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)]">
            2023 — Present
          </span>
        </div>

        {/* Refined Vertical Timeline with Scroll-Synced Progress Spine */}
        <div ref={timelineRef} className="relative mt-8">
          <span
            aria-hidden="true"
            className="exp-scroll-spine hidden sm:block absolute left-[17px] md:left-[21px] top-3 bottom-6 w-[2px] bg-[var(--accent-primary)]/70 origin-top z-0"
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
    </section>
  );
}
