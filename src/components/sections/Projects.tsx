'use client';

import React, { useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { projects } from '@/data/projects';
import CircularCarousel, { CircularCarouselItem } from '@/components/ui/CircularCarousel';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';

const PROJECT_TAGLINES: Record<string, string> = {
  crowdshield: 'Edge AI crowd crisis & stampede detection',
  'unauth-billboard': 'AI civic billboard compliance & GPS portal',
  vtrace: '60 FPS interactive DSA & graph visualizer',
  marketmind: 'AI retail market intelligence & backtesting',
  fraudshield: 'XGBoost & SHAP real-time fraud scoring',
  finpath: 'Gamified personal finance & portfolio sim',
  synapti: "Ensemble ML Parkinson's screening suite",
  omr: 'OpenCV automated OMR grading pipeline',
  earthquake: 'Global seismic modeling & heatmaps',
};

const CAROUSEL_ITEMS: CircularCarouselItem[] = projects.map((project) => ({
  src: project.image || '/projects/crowdshield.jpg',
  alt: project.title,
  title: project.title,
  subtitle: `${project.year} · ${project.category.toUpperCase()}`,
  tagline: PROJECT_TAGLINES[project.id] || project.description,
  description: project.description,
  tags: project.tags,
  badge: project.stats,
  href: project.links.github || project.links.live,
}));

export function Projects() {
  const [activeCarouselIndex, setActiveCarouselIndex] = useState<number>(0);
  const activeCarouselProject = projects[activeCarouselIndex] || projects[0];

  return (
    <section id="projects" className="py-16 md:py-24 bg-transparent border-t border-[var(--border-subtle)]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[var(--border-subtle)]">
          <div className="space-y-2">
            <h2 className="text-heading text-[var(--text-highlight)] font-[800] tracking-tight">
              Engineering high-impact systems from zero to production.
            </h2>
            <p className="font-body text-sm sm:text-base text-[var(--text-secondary)] max-w-[60ch]">
              Drag or use arrow keys to orbit through featured builds, edge vision pipelines, and full-stack platforms.
            </p>
          </div>
          <span className="font-mono text-xs tracking-[0.1em] uppercase text-[var(--text-muted)] shrink-0">
            {String(projects.length).padStart(2, '0')} Projects
          </span>
        </div>

        {/* Interactive 3D Circular Carousel Stage */}
        <div className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/45 overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80">
            <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-muted)]">
              Drag or Arrow Keys to Rotate
            </span>
            <span className="font-mono text-xs tabular-nums text-[var(--text-highlight)] font-medium">
              {String(activeCarouselIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </span>
          </div>

          <div className="w-full h-[320px] sm:h-[380px] md:h-[420px] relative">
            <CircularCarousel
              items={CAROUSEL_ITEMS}
              preset="cylinder"
              intro="rise"
              cardWidth={320}
              aspectRatio={1.35}
              speed={8}
              captions={false}
              gap={25}
              tilt={-5}
              curve={1}
              perspective={2500}
              autoplay="drift"
              interval={3}
              direction="left"
              momentum={0.6}
              snap
              pauseOnHover={false}
              hoverPop
              hoverSlowdown={0}
              focusOnClick={false}
              draggable
              parallax={0.3}
              stretch={0.5}
              fadeColor="var(--bg-primary)"
              depthFade={0.55}
              innerShade={0.6}
              cornerRadius={12}
              onChange={setActiveCarouselIndex}
            />
          </div>

          {/* Active Project Readout (always readable on mobile, touch, and keyboard) */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 sm:px-6 py-5 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent-text)] font-semibold">
                  {activeCarouselProject.year} · {activeCarouselProject.category}
                </span>
                {activeCarouselProject.stats && (
                  <Badge variant="mono">{activeCarouselProject.stats}</Badge>
                )}
              </div>

              <h3 className="font-display font-[800] text-xl sm:text-2xl text-[var(--text-highlight)] tracking-tight">
                {activeCarouselProject.title}
              </h3>

              <p className="font-body text-sm text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
                {activeCarouselProject.description}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeCarouselProject.tags.slice(0, 5).map((tag) => (
                  <Badge key={tag} variant="tag">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {activeCarouselProject.links.github && (
                <a
                  href={activeCarouselProject.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="GitHub"
                  className={buttonVariants({ variant: 'default', size: 'default' })}
                >
                  <span>Source</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {activeCarouselProject.links.live && (
                <a
                  href={activeCarouselProject.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor-label="Live"
                  className={buttonVariants({ variant: 'secondary', size: 'default' })}
                >
                  <span>Live Demo</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
