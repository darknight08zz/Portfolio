'use client';

import React, { useState } from 'react';
import { Github, Linkedin, Code, Mail, Check, MapPin, Briefcase, Loader2, AlertCircle } from 'lucide-react';
import { scrollToHash } from '@/lib/lenis';
import { DitherActionButton, DitherWave } from '@/components/ui/dithering-scroll-animated-hero';

export function Contact() {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [botcheck, setBotcheck] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || status === 'loading') return;

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, note: note.trim(), botcheck }),
      });

      const data = (await response.json()) as { success?: boolean; message?: string };

      if (response.ok && data.success) {
        setStatus('success');
        setMessage("Message sent. I'll get back to you shortly.");
        setEmail('');
        setNote('');
        setBotcheck('');
      } else {
        setStatus('error');
        setMessage(data.message || 'Unable to send right now. Please email prajapatiu0802@gmail.com directly.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please email prajapatiu0802@gmail.com directly.');
    }
  };

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Projects', href: '#projects' },
    { name: 'About', href: '#about' },
    { name: 'Skills', href: '#skills' },
    { name: 'Experience', href: '#experience' },
    { name: 'Contact', href: '#contact' },
  ];

  const handleFooterAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollToHash(href);
  };

  return (
    <footer
      id="contact"
      className="relative py-16 md:py-20 bg-transparent border-t border-[var(--border-subtle)] overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(250px,28%)_minmax(0,1fr)] gap-10 lg:gap-14 pb-16 border-b border-[var(--border-subtle)]">
          {/* LEFT RAIL */}
          <div className="flex flex-col justify-between gap-6" data-snow-ledge="true">
            <DitherWave className="dh-wave--card shadow-[var(--card-shadow)]">
              <div className="flex flex-col justify-between gap-8 w-full">
                <span className="inline-flex w-fit items-center gap-2 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 font-mono text-[11px] tracking-[0.1em] uppercase text-white font-semibold backdrop-blur-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                  Contact
                </span>

                <p className="font-serif italic text-2xl sm:text-3xl text-white/90 leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                  Open for new <span className="text-white font-normal">opportunities.</span>
                </p>
              </div>
            </DitherWave>
          </div>

          {/* RIGHT STAGE: Headline, Accessible Contact Form & Social Channels */}
          <div className="min-w-0">
            <h2 className="font-display font-[800] text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02] tracking-[-0.03em] text-[var(--text-highlight)] mb-4">
              Let&apos;s build something useful.
            </h2>

            <p className="font-body text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-8 max-w-[58ch]">
              B.Tech CSE student (Class of 2027) looking for full-time Software Engineering, Frontend roles, and internships — reach out if your team is hiring.
            </p>

            <div className="flex flex-col lg:flex-row lg:items-start gap-6">
              <form
                onSubmit={handleSubmit}
                className="w-full max-w-[520px] space-y-3"
              >
                <input
                  type="text"
                  name="botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  hidden
                  value={botcheck}
                  onChange={(e) => setBotcheck(e.target.value)}
                />

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 items-end">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5"
                    >
                      Your Email
                    </label>
                    <div className="flex items-center min-h-[44px] bg-[var(--bg-card)] border border-[var(--border-subtle)] focus-within:border-[var(--accent-text)] rounded-[6px] px-3 transition-colors">
                      <Mail className="w-4 h-4 text-[var(--text-muted)] shrink-0 mr-2.5" aria-hidden="true" />
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={254}
                        disabled={status === 'loading'}
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full py-2.5 bg-transparent text-sm font-body text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <DitherActionButton
                    type="submit"
                    disabled={status === 'loading'}
                    data-cursor-label="Send"
                    arrow={status === 'idle'}
                    className="font-mono text-xs uppercase tracking-[0.1em] font-semibold px-6 shrink-0"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending</span>
                      </>
                    ) : status === 'success' ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Sent</span>
                      </>
                    ) : (
                      <span>Send</span>
                    )}
                  </DitherActionButton>
                </div>

                <div>
                  <label
                    htmlFor="contact-note"
                    className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5"
                  >
                    Brief Note <span className="normal-case tracking-normal text-[var(--text-muted)]">(optional)</span>
                  </label>
                  <input
                    id="contact-note"
                    type="text"
                    maxLength={500}
                    disabled={status === 'loading'}
                    placeholder="Role, team, or interview details..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] focus:border-[var(--accent-text)] rounded-[6px] text-sm font-body text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none transition-colors disabled:opacity-50"
                  />
                </div>

                {message && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`flex items-center gap-2 text-xs font-mono pt-1 ${
                      status === 'success'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {status === 'error' && <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    {status === 'success' && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                    <span>{message}</span>
                  </p>
                )}
              </form>

              <div className="lg:pt-6">
                <span className="block font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-muted)] mb-1.5 lg:hidden">
                  Profiles
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://github.com/darknight08zz"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="w-11 h-11 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--border-hover)] flex items-center justify-center transition-colors"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/ujjwal-prajapati-34b44b285/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    className="w-11 h-11 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--border-hover)] flex items-center justify-center transition-colors"
                  >
                    <Linkedin className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="https://leetcode.com/u/TheUjjwal/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LeetCode Profile"
                    className="w-11 h-11 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--border-hover)] flex items-center justify-center transition-colors"
                  >
                    <Code className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Column Swiss Contact Info Ledger (using H3 to preserve H2->H3 heading hierarchy) */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-b border-[var(--border-subtle)]">
          <div className="py-6 md:pr-6 md:border-r border-b md:border-b-0 border-[var(--border-subtle)] flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[var(--accent-text)] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-[0.12em] mb-1">
                Location
              </h3>
              <p className="font-body text-sm text-[var(--text-highlight)] font-medium">
                Bhubaneswar, India
              </p>
              <p className="font-mono text-xs text-[var(--text-secondary)] mt-0.5">
                Xavier University, Bhubaneswar
              </p>
            </div>
          </div>

          <div className="py-6 md:px-6 md:border-r border-b md:border-b-0 border-[var(--border-subtle)] flex items-start gap-3">
            <Mail className="w-4 h-4 text-[var(--accent-text)] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-[0.12em] mb-1">
                Direct Contact
              </h3>
              <a
                href="mailto:prajapatiu0802@gmail.com"
                className="inline-flex items-center min-h-[36px] font-mono text-sm text-[var(--text-highlight)] hover:text-[var(--accent-text)] transition-colors"
              >
                prajapatiu0802@gmail.com
              </a>
            </div>
          </div>

          <div className="py-6 md:pl-6 flex items-start gap-3">
            <Briefcase className="w-4 h-4 text-[var(--accent-text)] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-[0.12em] mb-1">
                Status
              </h3>
              <p className="font-body text-sm text-[var(--text-highlight)] font-medium">
                Open to SDE &amp; Frontend Roles
              </p>
              <p className="font-mono text-xs text-[var(--accent-text)] mt-0.5">
                Full-Time Roles &amp; Internships · Class of 2027
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Footer Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-mono text-xs tracking-[0.12em] uppercase font-semibold text-[var(--text-highlight)]">
            Ujjwal Prajapati
          </span>

          <nav className="flex flex-wrap items-center justify-center gap-3 sm:gap-5" aria-label="Footer Navigation">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleFooterAnchor(e, link.href)}
                className="min-h-[40px] px-1.5 inline-flex items-center font-mono text-xs uppercase tracking-[0.1em] text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <span className="text-xs font-mono text-[var(--text-muted)]">
            © 2026 Ujjwal Prajapati.
          </span>
        </div>
      </div>
    </footer>
  );
}
