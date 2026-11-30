'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Github, Linkedin, Code, Mail, Check, MapPin, Briefcase, Loader2, AlertCircle } from 'lucide-react';
import { animate, createScope, onScroll } from 'animejs';
import { useReveal } from '@/hooks/useReveal';
import { prefersReducedMotion } from '@/lib/lenis';

export function Contact() {
  const { ref, inView } = useReveal();
  const footerRef = useRef<HTMLElement>(null);
  const [email, setEmail] = useState('');
  const [botcheck, setBotcheck] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const root = footerRef.current;
    if (!root) return;
    const reduce = prefersReducedMotion();

    const scope = createScope({ root }).add(() => {
      animate('.contact-scroll-headline', {
        y: reduce ? [10, 0] : [28, 0],
        opacity: [0.3, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: root,
          enter: 'bottom top',
          leave: 'bottom bottom',
          sync: 0.25,
        }),
      });

      animate('.contact-scroll-rule', {
        scaleX: [0, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: root,
          enter: 'bottom top',
          leave: 'center center',
          sync: 0.25,
        }),
      });
    });

    return () => scope.revert();
  }, []);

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
        body: JSON.stringify({ email: trimmed, botcheck }),
      });

      const data = (await response.json()) as { success?: boolean; message?: string };

      if (response.ok && data.success) {
        setStatus('success');
        setMessage("Message sent! I'll get back to you shortly.");
        setEmail('');
        setBotcheck('');
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
        }, 5000);
      } else {
        setStatus('error');
        setMessage(data.message || 'Something went wrong. Please try again.');
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
        }, 5000);
      }
    } catch {
      setStatus('error');
      setMessage('Failed to send. Please email prajapatiu0802@gmail.com directly.');
      setTimeout(() => {
        setStatus('idle');
        setMessage('');
      }, 5000);
    }
  };

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Work', href: '#projects' },
    { name: 'About', href: '#about' },
    { name: 'Experience', href: '#experience' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <footer
      ref={(el) => {
        (ref as React.MutableRefObject<HTMLElement | null>).current = el;
        footerRef.current = el;
      }}
      id="contact"
      className="relative pt-20 pb-12 bg-transparent border-t border-[var(--border-subtle)] overflow-hidden"
    >
      <div className="relative z-10 w-full px-6 sm:px-8 lg:px-10">
        <div className="relative grid grid-cols-1 lg:grid-cols-[26%_74%] gap-10 lg:gap-12 pb-16">
          <span
            aria-hidden="true"
            className="contact-scroll-rule absolute left-0 right-0 bottom-0 h-[1px] bg-[var(--border-subtle)] origin-left"
          />
          {/* LEFT RAIL */}
          <div className="flex flex-col justify-between gap-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              className="flex items-center gap-2.5"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
              <span className="font-mono text-[11px] text-[var(--text-highlight)] tracking-[0.16em] uppercase font-semibold">
                Get in Touch
              </span>
            </motion.div>

            <div className="font-serif italic text-2xl sm:text-3xl text-[var(--text-secondary)] select-none leading-snug">
              Open for new <span className="text-[var(--text-highlight)]">opportunities.</span>
            </div>
          </div>

          {/* RIGHT STAGE: Headline, Form & Social Channels */}
          <div>
            <h2
              className="contact-scroll-headline font-display font-[800] text-[clamp(2.2rem,5vw,4.2rem)] leading-[0.98] tracking-[-0.03em] text-[var(--text-highlight)] mb-4"
            >
              Let&apos;s build something{' '}
              <span className="font-serif italic font-normal">useful</span>
              <span
                aria-hidden="true"
                className="inline-block w-[0.16em] h-[0.16em] bg-[var(--accent-primary)] ml-1.5 align-baseline"
              />
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 }}
              className="font-body font-[400] text-sm md:text-base text-[var(--text-secondary)] leading-relaxed mb-8 max-w-xl"
            >
              Currently opening my calendar for full-time Software Engineering roles, high-craft frontend challenges, and technical teams who care about excellence.
            </motion.p>

            {/* Swiss Email Bar + Social Links */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.25 }}
              className="flex flex-wrap items-center gap-4"
            >
              <div className="flex flex-col gap-2 w-full sm:w-[420px]">
                <form
                  onSubmit={handleSubmit}
                  className="flex items-center bg-[var(--bg-card)] border border-[var(--border-subtle)] focus-within:border-[var(--accent-primary)] rounded-[2px] p-1 transition-colors w-full"
                >
                  <div className="pl-3 pr-2 text-[var(--text-muted)]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="botcheck"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={botcheck}
                    onChange={(e) => setBotcheck(e.target.value)}
                    className="sr-only"
                  />
                  <input
                    type="email"
                    required
                    maxLength={254}
                    disabled={status === 'loading'}
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-xs sm:text-sm font-body text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    aria-label="Submit email"
                    data-cursor-label="Send"
                    className="h-10 px-5 rounded-[2px] bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-[var(--accent-contrast-text)] font-mono text-[11px] uppercase tracking-[0.12em] flex items-center justify-center gap-2 shrink-0 transition-colors disabled:opacity-70"
                  >
                    {status === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : status === 'success' ? (
                      <Check className="w-4 h-4" />
                    ) : status === 'error' ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : (
                      <>
                        <span>Send</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>

                {message && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-[11px] font-mono tracking-wide ${
                      status === 'success' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {message}
                  </motion.p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/darknight08zz"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                  className="w-10 h-10 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center transition-colors"
                >
                  <Github className="w-4 h-4" />
                </a>
                <a
                  href="https://www.linkedin.com/in/ujjwal-prajapati-34b44b285/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                  className="w-10 h-10 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://leetcode.com/u/TheUjjwal/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LeetCode Profile"
                  className="w-10 h-10 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:border-[var(--accent-primary)] flex items-center justify-center transition-colors"
                >
                  <Code className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 3-Column Swiss Contact Info Ledger */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-b border-[var(--border-subtle)]">
          <div className="py-6 md:pr-6 md:border-r border-b md:border-b-0 border-[var(--border-subtle)] flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
            <div>
              <h4 className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-[0.16em] mb-1">
                Location
              </h4>
              <p className="font-body text-sm text-[var(--text-highlight)] font-medium">
                Bhubaneswar, India
              </p>
              <p className="font-mono text-[11px] text-[var(--text-secondary)] mt-0.5">
                Xavier University, Bhubaneswar
              </p>
            </div>
          </div>

          <div className="py-6 md:px-6 md:border-r border-b md:border-b-0 border-[var(--border-subtle)] flex items-start gap-3">
            <Mail className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
            <div>
              <h4 className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-[0.16em] mb-1">
                Direct Contact
              </h4>
              <a
                href="mailto:prajapatiu0802@gmail.com"
                className="font-mono text-sm text-[var(--text-highlight)] hover:text-[var(--accent-primary)] transition-colors"
              >
                prajapatiu0802@gmail.com
              </a>
            </div>
          </div>

          <div className="py-6 md:pl-6 flex items-start gap-3">
            <Briefcase className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
            <div>
              <h4 className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-[0.16em] mb-1">
                Status
              </h4>
              <p className="font-body text-sm text-[var(--text-highlight)] font-medium">
                Open to SDE &amp; Frontend Roles
              </p>
              <p className="font-mono text-[11px] text-[var(--accent-primary)] mt-0.5">
                Full-Time &amp; Select Internships
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Editorial Footer Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-mono text-xs tracking-[0.14em] uppercase font-semibold text-[var(--text-highlight)]">
            Ujjwal Prajapati
          </span>

          <nav className="flex flex-wrap items-center justify-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            © 2026 Ujjwal Prajapati.
          </span>
        </div>
      </div>
    </footer>
  );
}
