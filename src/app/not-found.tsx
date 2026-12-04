import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="min-h-[calc(100svh-64px)] pt-[68px] flex items-center justify-center px-6">
      <div className="max-w-md w-full p-8 rounded-[6px] bg-[var(--bg-card)] border border-[var(--border-subtle)] text-left space-y-5">
        <span className="inline-block font-mono text-xs tracking-[0.12em] uppercase text-[var(--accent-text)] font-semibold">
          404 · Route Not Found
        </span>
        <h1 className="font-display font-[800] text-3xl text-[var(--text-highlight)] tracking-tight">
          This page doesn&apos;t exist.
        </h1>
        <p className="font-body text-sm text-[var(--text-secondary)] leading-relaxed">
          The route you requested isn&apos;t available. Return to the portfolio home page to explore projects, experience, and contact details.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-[var(--accent-contrast-text)] font-body text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to portfolio</span>
        </Link>
      </div>
    </section>
  );
}
