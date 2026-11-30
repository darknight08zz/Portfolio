'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Layers, X } from 'lucide-react';
import { animate, createScope, createTimeline, cubicBezier, onScroll, stagger } from 'animejs';
import { Project, projects } from '@/data/projects';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { useReveal } from '@/hooks/useReveal';
import { prefersReducedMotion } from '@/lib/lenis';

interface SpotlightSpec {
  id: string;
  numeral: string;
  badge: string;
  kicker: string;
  heading: string;
  summary: string;
  specs: [string, string][];
  ctaLabel: string;
  isLead?: boolean;
  mediaFirst?: boolean;
  containImage?: boolean;
}

const SPOTLIGHT_SPECS: SpotlightSpec[] = [
  {
    id: 'crowdshield',
    numeral: '01',
    badge: '299/299 Unit Tests Passed',
    kicker: '( 2026 / COMPUTER VISION & EDGE AI )',
    heading: 'CrowdShield AI',
    summary:
      'Human monitoring breaks down under multi-camera fatigue. I built CrowdShield to automate crowd crisis detection: an edge YOLOv8 vision pipeline ingesting live RTSP streams at 60 FPS, calculating density vectors in under 40ms to alert emergency operators before stampedes occur.',
    specs: [
      ['Throughput', '60 FPS Multi-Stream'],
      ['Inference Latency', '< 40ms Edge YOLOv8'],
      ['E2E Verification', '299/299 Passed'],
    ],
    ctaLabel: 'Inspect System',
    isLead: true,
    mediaFirst: true,
  },
  {
    id: 'unauth-billboard',
    numeral: '02',
    badge: 'Compliance Engine',
    kicker: '( 2025 / CIVIC AI & COMPLIANCE PORTAL )',
    heading: 'Unauth Billboard',
    summary:
      'Manual municipal audits struggle to track unauthorized outdoor signage. Built with Next.js, TypeScript, and shadcn/ui, Unauth Billboard pairs AI image/video violation flagging and GPS geo-tagging with a regulatory compliance engine, public district transparency charts, and role-based admin review workflows.',
    specs: [
      ['Detection & Scoring', 'Image/Video + GPS Tagging'],
      ['Regulatory Rules', 'Automated Compliance Engine'],
      ['Governance Portals', 'Citizen · Inspector · Admin RBAC'],
    ],
    ctaLabel: 'View Repository',
    mediaFirst: true,
    containImage: true,
  },
  {
    id: 'vtrace',
    numeral: '03',
    badge: 'Interactive DSA Suite',
    kicker: '( 2024 / ALGORITHMIC VISUALIZATION ENGINE )',
    heading: 'VTRACE Visualizer',
    summary:
      'Abstract state transitions in complex data structures are notoriously unintuitive to mentally trace. VTRACE converts graph traversals, dynamic programming tables, and balanced tree mutations into step-by-step interactive visual state machines running smoothly at 60 FPS.',
    specs: [
      ['Algorithm Scope', 'Graphs · DP · Trees · Sorting'],
      ['Render Engine', 'Hardware-Accelerated Canvas'],
      ['State Machine', 'Bidirectional Step Execution'],
    ],
    ctaLabel: 'Explore VTRACE',
    mediaFirst: false,
  },
];

const countCategory = (cat: Project['category']) =>
  projects.filter((p) => p.category === cat).length;

const categoryTabs = [
  { id: 'featured', label: 'FEATURED (3)' },
  { id: 'all', label: `ALL (${projects.length})` },
  { id: 'ai', label: `AI & ML (${countCategory('ai')})` },
  { id: 'systems', label: `SYSTEMS & VISION (${countCategory('systems')})` },
  { id: 'fullstack', label: `FULLSTACK (${countCategory('fullstack')})` },
  { id: 'research', label: `RESEARCH (${countCategory('research')})` },
];

export function Projects() {
  const { ref, inView } = useReveal();
  const [activeCategory, setActiveCategory] = useState<string>('featured');
  const [inspectedProject, setInspectedProject] = useState<Project | null>(null);
  const [mounted, setMounted] = useState(false);
  const spotlightStageRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (activeCategory !== 'featured') return;
    const stageEl = spotlightStageRef.current;
    if (!stageEl) return;

    const reduce = prefersReducedMotion();

    const scope = createScope({ root: stageEl }).add(() => {
      const rows = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-spotlight-index]'));
      rows.forEach((row) => {
        const mediaFrame = row.querySelector<HTMLElement>('.spotlight-media-frame');
        const img = row.querySelector<HTMLElement>('.spotlight-img');
        const numeral = row.querySelector<HTMLElement>('.spotlight-numeral');

        if (mediaFrame) {
          animate(mediaFrame, {
            clipPath: ['inset(10% 0 0 0)', 'inset(0% 0 0 0)'],
            ease: 'linear',
            autoplay: onScroll({
              target: row,
              enter: 'bottom top',
              leave: 'center center',
              sync: 0.25,
              onUpdate: (obs) => {
                if (reduce) return;
                const skew = Math.max(-1.2, Math.min(1.2, obs.velocity * 0.08));
                mediaFrame.style.transform = `skewY(${skew.toFixed(2)}deg)`;
              },
              onSyncComplete: () => {
                mediaFrame.style.transform = 'skewY(0deg)';
              },
            }),
          });
        }

        if (img || numeral) {
          const tl = createTimeline({
            defaults: { ease: 'linear' },
            autoplay: onScroll({
              target: row,
              enter: 'bottom top',
              leave: 'top bottom',
              sync: 0.25,
            }),
          });
          if (img) tl.add(img, { scale: reduce ? [1.03, 1] : [1.08, 1] }, 0);
          if (numeral) tl.add(numeral, { y: reduce ? [10, -6] : [26, -16] }, 0);
        }
      });
    });

    return () => scope.revert();
  }, [activeCategory]);

  useEffect(() => {
    if (!inspectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);

    const drawerEl = drawerRef.current;
    if (drawerEl && !prefersReducedMotion()) {
      const scope = createScope({ root: drawerEl }).add(() => {
        animate('.spec-stagger-item', {
          y: [8, 0],
          opacity: [0, 1],
          duration: 280,
          delay: stagger(35, { start: 80 }),
          ease: cubicBezier(0.22, 1, 0.36, 1),
        });
      });
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        scope.revert();
      };
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectedProject]);

  const filteredProjects = activeCategory === 'all'
    ? projects
    : projects.filter((p) => p.category === activeCategory);

  return (
    <section ref={ref} id="projects" className="py-20 md:py-28 bg-transparent border-t border-[var(--border-subtle)]">
      <div className="container mx-auto px-6 md:px-12 lg:px-16 max-w-7xl">
        
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-6 border-b border-[var(--border-subtle)]">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              className="flex items-center gap-2.5 mb-2.5"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] shrink-0" />
              <span className="font-mono text-[11px] text-[var(--text-highlight)] tracking-[0.16em] uppercase font-semibold">
                Selected Work &amp; Architecture
              </span>
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 }}
              className="text-heading text-[var(--text-highlight)] font-[800] tracking-tight"
            >
              Engineering high-impact systems{' '}
              <span className="font-serif italic font-normal">from zero to production.</span>
            </motion.h2>
          </div>
        </div>

        {/* Category Filter Bar at Top of Projects */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <span className="font-mono text-xs text-[var(--text-muted)] tracking-[0.18em] uppercase">
            PROJECT CATALOGUE &amp; CASE STUDIES
          </span>

          <div className="overflow-x-auto pb-1 scrollbar-none">
            <div className="t-tabs" role="tablist" aria-label="Project categories">
              {categoryTabs.map((tab) => {
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(tab.id)}
                    className="t-tab font-mono text-[11px] tracking-wider"
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="projectsTabPill"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 bg-[var(--tabs-pill-bg)] rounded-[2px] -z-10"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* transitions.dev 08-page-side-by-side: Featured (1) <-> Catalog Grid (2) */}
        <div className="t-page-slide" data-page={activeCategory === 'featured' ? '1' : '2'}>
          <div className="t-page" data-page-id="1">
            <div ref={spotlightStageRef} className="space-y-12 md:space-y-16 mb-8">
              {SPOTLIGHT_SPECS.map((spec, idx) => {
                const project = projects.find((p) => p.id === spec.id) || projects[idx];
                const delay = idx === 0 ? 0 : idx === 1 ? 0.15 : 0.25;
                const mediaOrder = !spec.isLead && !spec.mediaFirst ? 'order-1 lg:order-2' : '';
                const bodyOrder = !spec.isLead && !spec.mediaFirst ? 'order-2 lg:order-1' : '';

                const mediaFrame = (
                  <div
                    className={`spotlight-media-frame relative overflow-hidden ${mediaOrder} ${
                      spec.isLead
                        ? 'lg:col-span-7 aspect-[16/10] rounded-[2px] bg-[var(--bg-card)] border border-[var(--border-subtle)]'
                        : spec.containImage
                          ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[380px] bg-[#0B0E13] flex items-center justify-center p-2 sm:p-3'
                          : 'aspect-[16/10] lg:aspect-auto lg:min-h-[380px] bg-[var(--bg-secondary)]'
                    }`}
                  >
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={project.title}
                        className={`spotlight-img w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          spec.containImage
                            ? 'object-contain group-hover:scale-[1.03]'
                            : 'object-cover object-top group-hover:scale-105'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full bg-[var(--bg-card)] flex items-center justify-center font-mono text-sm text-[var(--text-muted)]">
                        {project.title}
                      </div>
                    )}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent pointer-events-none ${
                        spec.containImage ? 'from-[#0B0E13]/40' : 'from-[var(--bg-primary)]/70'
                      }`}
                    />
                    <div className="absolute top-3.5 left-3.5 z-10">
                      <span className="font-mono text-[10px] uppercase tracking-wider py-1 px-3 rounded-full bg-[var(--bg-card)]/95 text-[var(--text-highlight)] border border-[var(--border-subtle)] font-medium">
                        {spec.badge}
                      </span>
                    </div>
                  </div>
                );

                const bodyContent = (
                  <div
                    className={`flex flex-col justify-center ${bodyOrder} ${
                      spec.isLead
                        ? 'lg:col-span-5 lg:border-l-4 lg:border-[var(--accent-grayscale-teal)] lg:pl-8 py-2 relative'
                        : 'p-6 sm:p-8 lg:p-10 bg-[var(--bg-secondary)]/60'
                    }`}
                  >
                    <span className="spotlight-numeral outline-numeral font-display font-[300] text-5xl sm:text-6xl select-none tracking-tighter leading-none mb-1 inline-block">
                      {spec.numeral}
                    </span>

                    <span className="font-mono text-[10px] text-[var(--accent-grayscale-teal)] tracking-[0.2em] uppercase font-semibold mb-2">
                      {spec.kicker}
                    </span>

                    <h3
                      className={`font-display font-[800] text-[var(--text-highlight)] tracking-tight mb-3 ${
                        spec.isLead ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                      }`}
                    >
                      {spec.heading}
                    </h3>

                    <p className="font-body font-[300] text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
                      {spec.summary}
                    </p>

                    <div className="space-y-1.5 py-3 mb-5 border-y border-[var(--border-subtle)] text-[11px] font-mono">
                      {spec.specs.map(([label, value]) => (
                        <div key={label} className="flex items-center justify-between text-[var(--text-muted)]">
                          <span>{label}</span>
                          <span className="text-[var(--text-primary)] font-medium">{value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`font-mono text-[10px] py-0.5 px-2.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-subtle)] ${
                            spec.isLead ? 'text-[var(--text-secondary)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className={`flex flex-wrap items-center ${spec.isLead ? 'gap-3' : 'gap-5'}`}>
                      <a
                        href={project.links.github || project.links.live || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor-label="GitHub"
                        className={
                          spec.isLead
                            ? 'inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase py-2.5 px-6 rounded-[2px] bg-[var(--accent-primary)] text-[var(--accent-contrast-text)] hover:bg-[var(--accent-secondary)] transition-all font-semibold shadow-sm'
                            : 'swiss-link-sweep inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase text-[var(--text-highlight)] hover:text-[var(--accent-primary)] transition-colors'
                        }
                      >
                        <span>{spec.ctaLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setInspectedProject(project)}
                        data-cursor-label="Spec"
                        className={
                          spec.isLead
                            ? 'inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] uppercase py-2.5 px-4 rounded-[2px] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors'
                            : 'inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors'
                        }
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Quick Spec</span>
                      </button>
                    </div>
                  </div>
                );

                return (
                  <motion.div
                    key={spec.id}
                    data-spotlight-index={idx}
                    initial={{ opacity: 0, y: 24 }}
                    animate={inView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6, delay }}
                    className={
                      spec.isLead
                        ? 'group relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center bg-[var(--bg-secondary)] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] rounded-[2px] p-4 sm:p-6 lg:p-8 transition-colors duration-300'
                        : 'group grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-[2px] overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--border-hover)] bg-[var(--bg-card)] transition-colors duration-300'
                    }
                  >
                    {mediaFrame}
                    {bodyContent}
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="t-page" data-page-id="2">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                  >
                    <ProjectCard project={project} onInspect={setInspectedProject} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </div>

      {/* Interactive Quick Spec Modal — portaled to document.body so PageTransition filter/transform never breaks fixed viewport centering */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {inspectedProject && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => setInspectedProject(null)}
                className="fixed inset-0 z-[200] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
              >
                <motion.div
                  ref={drawerRef}
                  data-lenis-prevent
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="spec-modal-title"
                  className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto bg-[var(--bg-primary)] border border-[var(--border-subtle)] rounded-[2px] shadow-2xl"
                >
                  <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" />
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-highlight)]">
                        System Spec · {inspectedProject.year}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectedProject(null)}
                      aria-label="Close specification drawer"
                      className="p-1.5 rounded-[2px] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] text-[var(--text-secondary)] hover:text-[var(--text-highlight)] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-6 space-y-5">
                    {inspectedProject.image && (
                      <div className="spec-stagger-item aspect-[16/9] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)] rounded-[2px]">
                        <img
                          src={inspectedProject.image}
                          alt={inspectedProject.title}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    )}

                    <div className="spec-stagger-item flex flex-wrap items-baseline justify-between gap-3">
                      <h3
                        id="spec-modal-title"
                        className="font-display font-[800] text-2xl sm:text-3xl tracking-tight text-[var(--text-highlight)]"
                      >
                        {inspectedProject.title}
                      </h3>
                      {inspectedProject.stats && (
                        <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-1 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--accent-primary)]">
                          {inspectedProject.stats}
                        </span>
                      )}
                    </div>

                    <p className="spec-stagger-item font-body text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                      {inspectedProject.description}
                    </p>

                    <div className="spec-stagger-item pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
                      {inspectedProject.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-[11px] px-2.5 py-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-[2px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="spec-stagger-item pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Category: {inspectedProject.category}
                      </span>
                      <div className="flex items-center gap-3">
                        {inspectedProject.links.live && (
                          <a
                            href={inspectedProject.links.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] font-mono text-xs uppercase tracking-wider text-[var(--text-highlight)] transition-colors"
                          >
                            <span>Live Demo</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {inspectedProject.links.github && (
                          <a
                            href={inspectedProject.links.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-[2px] bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-[var(--accent-contrast-text)] font-mono text-xs uppercase tracking-wider transition-colors"
                          >
                            <span>Source Code</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}