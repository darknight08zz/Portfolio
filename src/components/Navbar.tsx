'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { animate, createDrawable, createScope, createTimeline, onScroll, splitText, stagger } from 'animejs';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { prefersReducedMotion, scrollToHash } from '@/lib/lenis';

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'Projects', href: '#projects' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Experience', href: '#experience' },
  { name: 'Contact', href: '#contact' },
];

type LenisWindow = Window & { __lenis?: { stop: () => void; start: () => void } };

const Navbar = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const asteriskRef = useRef<SVGSVGElement>(null);
  const { scrollY } = useScroll();

  useEffect(() => {
    const header = headerRef.current;
    const el = asteriskRef.current;
    if (!header || !el) return;
    const reduce = prefersReducedMotion();

    const scope = createScope({ root: header }).add(() => {
      const styles = getComputedStyle(document.documentElement);
      const accentHex = styles.getPropertyValue('--accent-primary').trim() || '#243AD8';
      const inkHex = styles.getPropertyValue('--text-highlight').trim() || '#141513';

      const brandSplit = splitText('.nav-brand-text', {
        chars: { wrap: 'clip' },
      });

      const introTl = createTimeline({
        defaults: { ease: 'out(3)' },
      });

      introTl
        .add(createDrawable('.nav-asterisk-line', 0, 0), {
          draw: ['0 0', '0 1'],
          duration: reduce ? 220 : 380,
          delay: stagger(reduce ? 30 : 75),
        })
        .add(
          brandSplit.chars,
          {
            color: [accentHex, inkHex],
            opacity: [0.25, 1],
            duration: reduce ? 220 : 420,
            delay: stagger(reduce ? 10 : 22),
            onComplete: () => {
              brandSplit.chars.forEach((c: HTMLElement) => {
                c.style.color = '';
              });
            },
          },
          '-=260'
        );

      animate(el, {
        rotate: reduce ? [0, 180] : [0, 720],
        ease: 'linear',
        autoplay: onScroll({
          target: 'main',
          enter: 'top top',
          leave: 'bottom bottom',
          sync: 0.2,
        }),
      });
    });

    return () => {
      scope.revert();
    };
  }, []);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 24);
  });

  // Viewport-relative scroll spy so nested #about / #skills sections highlight accurately
  useEffect(() => {
    const sections = ['home', 'projects', 'about', 'skills', 'experience', 'contact'];
    const handleScroll = () => {
      const probeY = 180;
      let current = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock background scroll & close on Escape / desktop resize while mobile menu is open
  useEffect(() => {
    const lenis = (window as LenisWindow).__lenis;
    const setScrollLock = (locked: boolean) => {
      const value = locked ? 'hidden' : '';
      document.documentElement.style.overflow = value;
      document.body.style.overflow = value;
      if (locked) lenis?.stop();
      else lenis?.start();
    };
    setScrollLock(isMobileMenuOpen);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) setIsMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024 && isMobileMenuOpen) setIsMobileMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      setScrollLock(false);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [isMobileMenuOpen]);

  const scrollToTarget = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
      setTimeout(() => scrollToHash(href), 20);
    } else {
      scrollToHash(href);
    }
    setActiveSection(href.slice(1));
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 w-full z-[var(--z-nav)] border-b border-[var(--border-subtle)] transition-all duration-300 ${
          isMobileMenuOpen
            ? 'h-[64px] bg-[var(--bg-primary)]'
            : isScrolled
              ? 'h-[62px] backdrop-blur-md bg-[var(--nav-bg)]'
              : 'h-[68px] bg-[var(--bg-primary)]'
        }`}
      >
        <div className="w-full h-full px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
          {/* Brand Mark */}
          <a
            href="#home"
            onClick={(e) => scrollToTarget(e, '#home')}
            data-cursor-label="Top"
            className="group relative flex items-center gap-2.5 cursor-pointer active:scale-[0.98] transition-transform py-1 shrink-0"
          >
            <svg
              ref={asteriskRef}
              viewBox="0 0 24 24"
              className="w-4 h-4 text-[var(--accent-primary)] will-change-transform shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line className="nav-asterisk-line" x1="12" y1="2" x2="12" y2="22" />
              <line className="nav-asterisk-line" x1="3.34" y1="7" x2="20.66" y2="17" />
              <line className="nav-asterisk-line" x1="20.66" y1="7" x2="3.34" y2="17" />
            </svg>
            <span className="nav-brand-text font-mono text-xs tracking-[0.16em] font-semibold text-[var(--text-highlight)] uppercase whitespace-nowrap block">
              Ujjwal Prajapati
            </span>
          </a>

          {/* Center Pill Navigation (matches screenshot style) */}
          <nav
            className="hidden lg:flex items-center gap-1 bg-[var(--bg-secondary)]/85 px-1.5 py-1.5 rounded-full border border-[var(--border-subtle)]"
            aria-label="Primary Navigation"
          >
            {navLinks.map((link) => {
              const sectionId = link.href.slice(1);
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => scrollToTarget(e, link.href)}
                  data-cursor-label={link.name}
                  className={`relative px-3 xl:px-4 py-1.5 rounded-full text-[11px] font-mono tracking-[0.12em] xl:tracking-[0.14em] uppercase transition-colors duration-200 whitespace-nowrap ${
                    isActive
                      ? 'text-[var(--text-highlight)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-highlight)] font-normal'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      className="absolute inset-0 bg-[var(--bg-card)] border border-[var(--border-hover)] rounded-full shadow-sm"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Resume & ThemeToggle */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor-label="Resume"
              className="text-[11px] font-mono tracking-[0.14em] uppercase py-2 px-4 border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:text-[var(--text-highlight)] transition-colors rounded-full"
            >
              Resume ↗
            </a>
            <ThemeToggle />
          </div>

          {/* Mobile Controls */}
          <div className="lg:hidden flex items-center gap-2.5">
            <ThemeToggle />
            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={isMobileMenuOpen}
              className="min-w-[42px] min-h-[42px] flex items-center justify-center p-2 text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-[2px] bg-[var(--bg-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              <div className="flex flex-col gap-1 w-5">
                <motion.div
                  animate={isMobileMenuOpen ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
                  className="w-5 h-[1.5px] bg-[var(--text-primary)] origin-center"
                />
                <motion.div
                  animate={isMobileMenuOpen ? { opacity: 0 } : { opacity: 1 }}
                  className="w-5 h-[1.5px] bg-[var(--text-primary)]"
                />
                <motion.div
                  animate={isMobileMenuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
                  className="w-5 h-[1.5px] bg-[var(--text-primary)] origin-center"
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay — rendered outside <header> so backdrop-blur never traps fixed positioning */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 pt-[84px] pb-8 px-6 bg-[var(--bg-primary)] z-[99] flex flex-col justify-between overflow-y-auto"
          >
            <nav className="flex flex-col gap-3 mt-2" aria-label="Mobile Navigation">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.slice(1);
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => scrollToTarget(e, link.href)}
                    className={`font-display font-[700] text-2xl transition-colors border-b border-[var(--border-subtle)] pb-3 flex items-center justify-between ${
                      isActive
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-highlight)] hover:text-[var(--accent-primary)]'
                    }`}
                  >
                    <span>{link.name}</span>
                    <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      {isActive ? 'Active' : '↓'}
                    </span>
                  </a>
                );
              })}
            </nav>

            <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center w-full font-mono text-xs uppercase tracking-[0.14em] font-semibold py-3.5 bg-[var(--accent-primary)] text-[var(--accent-contrast-text)] rounded-full shadow-sm"
              >
                Download Resume ↗
              </a>
              <div className="flex justify-center gap-6 font-mono text-xs text-[var(--text-secondary)]">
                <a href="https://github.com/darknight08zz" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href="https://leetcode.com/u/TheUjjwal/" target="_blank" rel="noopener noreferrer">LeetCode ↗</a>
                <a href="https://www.linkedin.com/in/ujjwal-prajapati-34b44b285/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
