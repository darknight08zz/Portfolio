'use client';

import React from 'react';
import { FileText, Circle } from 'lucide-react';

export interface TimelineItemProps {
  icon?: React.ReactNode;
  title: string;
  subtitle: string;
  date?: string;
  year?: string;
  description?: string;
  bullets?: string[];
  link?: { url: string; label: string };
  isLast?: boolean;
}

export const TimelineItem = ({
  icon,
  title,
  subtitle,
  date,
  year,
  description,
  bullets = [],
  link,
  isLast = false,
}: TimelineItemProps) => {
  const displayDate = date || year || '';

  const bulletItems =
    bullets.length > 0 ? bullets : description ? [description] : [];

  return (
    <article className="relative pl-12 md:pl-16 pb-10 last:pb-0">
      {/* Vertical Spine Line */}
      {!isLast && (
        <div
          aria-hidden="true"
          className="absolute left-[17px] md:left-[21px] top-6 bottom-0 w-[1px] bg-[var(--border-subtle)]"
        />
      )}

      {/* Node Icon */}
      <div
        aria-hidden="true"
        className="absolute left-0 top-0.5 w-9 h-9 md:w-11 md:h-11 rounded-full bg-[var(--bg-card)] border border-[var(--border-hover)] flex items-center justify-center text-[var(--accent-text)] z-10"
      >
        {icon || <Circle className="w-3.5 h-3.5 fill-current" />}
      </div>

      {/* Content Block */}
      <div className="flex flex-col p-5 sm:p-6 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-subtle)]">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 mb-1">
          <h3 className="font-display font-[700] text-lg md:text-xl text-[var(--text-highlight)]">
            {title}
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)] tracking-wider shrink-0">
            {displayDate}
          </span>
        </div>

        <p className="font-body font-medium text-sm text-[var(--text-secondary)] mb-4">
          {subtitle}
        </p>

        {bulletItems.length > 0 && (
          <ul className="space-y-2 font-body font-normal text-sm text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
            {bulletItems.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}

        {link && (
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-[4px] border border-[var(--border-subtle)] hover:border-[var(--border-hover)] bg-[var(--bg-secondary)] text-xs font-mono text-[var(--text-highlight)] hover:text-[var(--accent-text)] transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>{link.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
};
