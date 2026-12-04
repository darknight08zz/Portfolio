'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { SkillOrbit3D, type OrbitSkill } from '@/components/ui/SkillOrbit3D';
import {
  Binary,
  Boxes,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Globe,
  Layers,
  Send,
  Server,
  Terminal,
  Zap,
} from 'lucide-react';

interface TechItem {
  name: string;
  href: string;
  icon: React.ReactNode;
}

const skillTiers: { number: string; title: string; items: TechItem[] }[] = [
  {
    number: '01',
    title: 'Core & Languages',
    items: [
      { name: 'DSA', href: 'https://cp-algorithms.com/', icon: <Binary className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'OOP', href: 'https://docs.oracle.com/javase/tutorial/java/concepts/', icon: <Boxes className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Problem Solving', href: 'https://leetcode.com/explore/', icon: <Flame className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Java', href: 'https://dev.java/learn/', icon: <Terminal className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'C++', href: 'https://en.cppreference.com/w/', icon: <Cpu className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Python', href: 'https://docs.python.org/3/', icon: <Code2 className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Git/GitHub', href: 'https://git-scm.com/doc', icon: <GitBranch className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Testing', href: 'https://testing-library.com/docs/', icon: <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> },
    ],
  },
  {
    number: '02',
    title: 'Frontend Architecture',
    items: [
      { name: 'React', href: 'https://react.dev/learn', icon: <Code2 className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Next.js', href: 'https://nextjs.org/docs', icon: <Globe className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'TypeScript', href: 'https://www.typescriptlang.org/docs/', icon: <Code2 className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'JavaScript', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', icon: <Code2 className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'HTML', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML', icon: <Globe className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'CSS', href: 'https://developer.mozilla.org/en-US/docs/Web/CSS', icon: <Layers className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Tailwind CSS', href: 'https://tailwindcss.com/docs', icon: <Layers className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Framer Motion', href: 'https://motion.dev/docs/react', icon: <Zap className="w-3.5 h-3.5" aria-hidden="true" /> },
    ],
  },
  {
    number: '03',
    title: 'Backend & Systems',
    items: [
      { name: 'Node.js', href: 'https://nodejs.org/en/learn', icon: <Server className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'FastAPI', href: 'https://fastapi.tiangolo.com/learn/', icon: <Zap className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'REST APIs', href: 'https://developer.mozilla.org/en-US/docs/Glossary/REST', icon: <Server className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Docker', href: 'https://docs.docker.com/', icon: <Boxes className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Vite', href: 'https://vite.dev/guide/', icon: <Zap className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Vercel', href: 'https://vercel.com/docs', icon: <Globe className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Postman', href: 'https://learning.postman.com/docs/', icon: <Send className="w-3.5 h-3.5" aria-hidden="true" /> },
    ],
  },
  {
    number: '04',
    title: 'Data & Storage',
    items: [
      { name: 'PostgreSQL', href: 'https://www.postgresql.org/docs/', icon: <Database className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'MongoDB', href: 'https://www.mongodb.com/docs/', icon: <Database className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'MySQL', href: 'https://dev.mysql.com/doc/', icon: <Database className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'SQLite', href: 'https://www.sqlite.org/docs.html', icon: <Database className="w-3.5 h-3.5" aria-hidden="true" /> },
      { name: 'Supabase', href: 'https://supabase.com/docs', icon: <Database className="w-3.5 h-3.5" aria-hidden="true" /> },
    ],
  },
];

interface SkillCard3DProps {
  tier: { number: string; title: string; items: TechItem[] };
  isDomainActive: boolean;
  activeSkill: string | null;
  onDomainEnter: (title: string) => void;
  onDomainLeave: () => void;
  onSkillHover: (name: string | null) => void;
}

const ACTIVE_TRANSITION = 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease';
const REST_TRANSITION = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease';

function SkillCard3D({
  tier,
  isDomainActive,
  activeSkill,
  onDomainEnter,
  onDomainLeave,
  onSkillHover,
}: SkillCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLSpanElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType !== 'mouse' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = cardRef.current;
    const glare = glareRef.current;
    if (!el || !glare) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transition = ACTIVE_TRANSITION;
    el.style.transform = `rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg)`;
    glare.style.background = `radial-gradient(240px circle at ${((nx + 0.5) * 100).toFixed(1)}% ${((ny + 0.5) * 100).toFixed(1)}%, var(--accent-glow), transparent 72%)`;
    glare.style.opacity = '1';
  };

  const handlePointerLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = REST_TRANSITION;
      cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
    onDomainLeave();
  };

  return (
    <div style={{ perspective: '950px' }} className="h-full">
      <div
        ref={cardRef}
        onPointerEnter={() => onDomainEnter(tier.title)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          transformStyle: 'preserve-3d',
          transition: REST_TRANSITION,
        }}
        className={`relative h-full flex flex-col gap-4 p-5 rounded-[6px] bg-[var(--bg-card)] border transition-colors ${
          isDomainActive ? 'border-[var(--border-hover)]' : 'border-[var(--border-subtle)]'
        }`}
      >
        {/* Dynamic radial spotlight glare */}
        <span
          ref={glareRef}
          aria-hidden="true"
          style={{ opacity: 0, transition: 'opacity 250ms ease' }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />

        <div
          style={{ transform: 'translateZ(12px)' }}
          className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]"
        >
          <h3 className="font-mono text-xs text-[var(--text-highlight)] uppercase tracking-[0.1em] font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span>{tier.title}</span>
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {tier.number}
          </span>
        </div>

        <div
          style={{ transform: 'translateZ(20px)' }}
          className="relative z-10 flex flex-wrap items-center gap-2"
        >
          {tier.items.map((item) => {
            const isHighlighted = activeSkill === item.name;
            return (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open ${item.name} documentation`}
                onMouseEnter={() => onSkillHover(item.name)}
                onMouseLeave={() => onSkillHover(null)}
                onFocus={() => onSkillHover(item.name)}
                onBlur={() => onSkillHover(null)}
                className="inline-flex rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-text)]"
              >
                <Badge
                  variant="tag"
                  className={`gap-1.5 min-h-[34px] py-1.5 px-3 transition-all duration-200 hover:-translate-y-0.5 ${
                    isHighlighted
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-contrast-text)] shadow-sm'
                      : 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <span
                    className={`shrink-0 flex items-center justify-center ${
                      isHighlighted ? 'text-[var(--accent-contrast-text)]' : 'text-[var(--accent-text)]'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span
                    className={`text-xs font-body font-medium ${
                      isHighlighted ? 'text-[var(--accent-contrast-text)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {item.name}
                  </span>
                </Badge>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Skills() {
  const [hoveredDomain, setHoveredDomain] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<OrbitSkill | null>(null);
  const [hoveredSkillName, setHoveredSkillName] = useState<string | null>(null);

  const orbitSkills = useMemo<OrbitSkill[]>(
    () =>
      skillTiers.flatMap((tier) =>
        tier.items.map((item) => ({
          name: item.name,
          domain: tier.title,
          href: item.href,
        }))
      ),
    []
  );

  const activeSkillName = hoveredSkillName || selectedSkill?.name || null;
  const activeDomain = hoveredDomain || selectedSkill?.domain || null;

  return (
    <div id="skills" className="w-full scroll-mt-24">
      <div className="mb-8">
        <h2 className="text-heading text-[var(--text-highlight)] font-[800] tracking-tight">
          Core stack &amp; engineering tools
        </h2>
      </div>

      {/* Interactive 3D Skill Sphere + 3D Depth Domain Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,36%)_minmax(0,1fr)] gap-6 items-stretch">
        <SkillOrbit3D
          skills={orbitSkills}
          activeDomain={activeDomain}
          activeSkill={activeSkillName}
          onSelectSkill={(skill) => setSelectedSkill((prev) => (prev?.name === skill?.name ? null : skill))}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skillTiers.map((tier) => (
            <SkillCard3D
              key={tier.title}
              tier={tier}
              isDomainActive={activeDomain === tier.title}
              activeSkill={activeSkillName}
              onDomainEnter={(title) => setHoveredDomain(title)}
              onDomainLeave={() => setHoveredDomain(null)}
              onSkillHover={(name) => setHoveredSkillName(name)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
