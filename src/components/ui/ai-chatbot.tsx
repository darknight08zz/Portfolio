'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  ArrowUpRight,
  RotateCcw,
  Check,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { projects, type Project } from '@/data/projects';
import { prefersReducedMotion, scrollToHash } from '@/lib/lenis';

interface ReplyAction {
  label: string;
  href?: string;
  copyText?: string;
}

interface BotReply {
  text: string;
  items?: Project[];
  actions?: ReplyAction[];
  followUps?: string[];
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  items?: Project[];
  actions?: ReplyAction[];
}

const DEFAULT_PROMPTS = ['Projects', 'Skills', 'Experience', 'Contact'];
const CHIP_CLASS =
  'cursor-target inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono uppercase tracking-[0.1em] rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--accent-primary)] hover:border-[var(--accent-primary)] transition-colors';

const INITIAL_MESSAGE: Message = {
  id: 'welcome',
  text: "Hi — ask about Ujjwal's projects (or tap any below), filter by tech like Python / FastAPI, explore his PixScript internship, or copy his contact details.",
  sender: 'bot',
  actions: [
    { label: 'View Work', href: '#projects' },
    { label: 'Resume PDF', href: '/resume.pdf' },
    { label: 'Copy Email', copyText: 'prajapatiu0802@gmail.com' },
  ],
};

const normalizeToken = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function buildReply(query: string): BotReply {
  const q = query.trim().toLowerCase();
  const qNorm = normalizeToken(query);

  // 1. Direct match on a specific project by id or title
  const matchedProject = projects.find((p) => {
    const idRe = new RegExp(`\\b${p.id}\\b`, 'i');
    return idRe.test(q) || q.includes(p.title.toLowerCase());
  });
  if (matchedProject) {
    const meta = [matchedProject.year, matchedProject.stats].filter(Boolean).join(' · ');
    const actions: ReplyAction[] = [{ label: 'See in Work', href: '#projects' }];
    if (matchedProject.links.github) {
      actions.unshift({ label: 'GitHub Repo', href: matchedProject.links.github });
    }
    if (matchedProject.links.live) {
      actions.unshift({ label: 'Live Demo', href: matchedProject.links.live });
    }
    return {
      text: `${matchedProject.title} (${meta}): ${matchedProject.description} Stack: ${matchedProject.tags.join(', ')}.`,
      actions,
      followUps: ['All Projects', 'Python projects', 'Skills', 'Contact'],
    };
  }

  // 2. Explicit stack / skills overview (unless asking to filter projects)
  const asksProjects = /(project|built|build|work|portfolio|case)/.test(q);
  if (!asksProjects && /(skill|stack|tech\b|database|tooling|language)/.test(q)) {
    return {
      text: '5-tier engineering stack — Core: DSA, OOP, Problem Solving, Git/GitHub, Testing · Frontend: React, Next.js, TypeScript, JS, Tailwind CSS, Framer Motion · Backend: Node.js, FastAPI, REST APIs · Data: PostgreSQL, MongoDB, MySQL, SQLite, Supabase · Languages & Tools: Java, C++, Python, Docker, Vite, Vercel, Postman.',
      actions: [
        { label: 'Skills Matrix', href: '#skills' },
        { label: 'Resume PDF', href: '/resume.pdf' },
      ],
      followUps: ['Next.js projects', 'Python projects', 'FastAPI', 'Experience'],
    };
  }

  // 3. Filter projects by tech tag or category (e.g. "Python projects", "FastAPI", "AI")
  const tagMatches = projects.filter((p) =>
    p.tags.some((t) => {
      const tNorm = normalizeToken(t);
      return tNorm.length >= 2 && (q.includes(t.toLowerCase()) || qNorm.includes(tNorm));
    })
  );
  const categoryMatch =
    /\b(ai|ml)\b/.test(q)
      ? 'ai'
      : /\bfullstack\b/.test(q)
        ? 'fullstack'
        : /\bsystems?\b/.test(q)
          ? 'systems'
          : /\bresearch\b/.test(q)
            ? 'research'
            : null;
  const filtered =
    tagMatches.length > 0
      ? tagMatches
      : categoryMatch
        ? projects.filter((p) => p.category === categoryMatch)
        : [];

  if (filtered.length > 0) {
    return {
      text: `Found ${filtered.length} matching ${filtered.length === 1 ? 'project' : 'projects'}. Tap any card to inspect its stack & repo:`,
      items: filtered,
      actions: [{ label: 'View in Work', href: '#projects' }],
      followUps: ['All Projects', 'AI projects', 'Systems', 'Skills'],
    };
  }

  // 4. All projects overview with interactive cards
  if (asksProjects) {
    return {
      text: `Showing top builds (${projects.length} total on site). Tap a project card for full details, or filter by tag like "Python" or "FastAPI":`,
      items: projects.slice(0, 5),
      actions: [
        { label: 'Browse All 9', href: '#projects' },
        { label: 'GitHub Profile', href: 'https://github.com/darknight08zz' },
      ],
      followUps: ['AI projects', 'Systems', 'Fullstack', 'Python projects'],
    };
  }

  // 5. PixScript internship details
  if (/(pixscript|intern)/.test(q)) {
    return {
      text: 'Software Engineering Intern at PixScript Technologies (May 2026 – Jun 2026): architected high-throughput API communication layers & unified state across distributed modules, eliminated layout shifts in core rendering pipelines, and shipped via agile Git/code-review/testing cycles.',
      actions: [
        {
          label: 'Internship Certificate',
          href: '/PixScripti_Ujjwal_Internship_Completion_Certificate.pdf',
        },
        { label: 'Journey Timeline', href: '#experience' },
      ],
      followUps: ['Education & CGPA', 'Resume', 'Projects', 'Contact'],
    };
  }

  // 6. Academics, DSA metrics & leadership
  if (/(edu|college|xim|cgpa|leetcode|dsa|streak|ieee|about|who)/.test(q)) {
    return {
      text: 'B.Tech CSE at Xavier University, Bhubaneswar (2023–2027) with a 9.16 CGPA (Four-year Academic Merit Scholarship recipient) and Webmaster & Treasurer of IEEE XIM Computer Society (2025–26). Solved 900+ LeetCode problems with an 800+ day active streak.',
      actions: [
        { label: 'LeetCode Profile', href: 'https://leetcode.com/u/TheUjjwal/' },
        { label: 'About Section', href: '#about' },
        { label: 'Resume PDF', href: '/resume.pdf' },
      ],
      followUps: ['PixScript Intern', 'Skills', 'Projects', 'Contact'],
    };
  }

  // 7. General experience, freelance & resume
  if (/(exp|career|journey|resume|cv|freelance)/.test(q)) {
    return {
      text: 'Experience includes Software Engineering Intern at PixScript Technologies (May–Jun 2026), Freelance Frontend Developer building production Next.js/React/TypeScript apps (Jan 2024–Present), and B.Tech CSE @ XIM University (9.16 CGPA).',
      actions: [
        { label: 'Resume PDF', href: '/resume.pdf' },
        {
          label: 'Internship Certificate',
          href: '/PixScripti_Ujjwal_Internship_Completion_Certificate.pdf',
        },
        { label: 'Journey Timeline', href: '#experience' },
      ],
      followUps: ['PixScript Intern', 'Education & CGPA', 'Projects', 'Contact'],
    };
  }

  // 8. Contact, hiring & social links
  if (/(contact|email|mail|hire|role|job|open|reach|github|linkedin|location|bhubaneswar)/.test(q)) {
    return {
      text: 'Based in Bhubaneswar, India and open to SDE & Frontend roles (Full-Time & Select Internships). Direct email: prajapatiu0802@gmail.com.',
      actions: [
        { label: 'Copy Email', copyText: 'prajapatiu0802@gmail.com' },
        { label: 'Email App', href: 'mailto:prajapatiu0802@gmail.com' },
        { label: 'GitHub', href: 'https://github.com/darknight08zz' },
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ujjwal-prajapati-34b44b285/' },
        { label: 'Contact Section', href: '#contact' },
      ],
      followUps: ['Projects', 'Resume', 'Skills'],
    };
  }

  // 9. Greeting
  if (/^(hi|hello|hey|yo|sup)\b/.test(q)) {
    return {
      text: "Hello! Tap a topic below or ask about any project, tech stack (Python, Next.js, FastAPI), internship, or contact link.",
      followUps: DEFAULT_PROMPTS,
    };
  }

  return {
    text: "I can show interactive project cards (filterable by stack like Python or Next.js), skills, PixScript internship, academics, or copy Ujjwal's contact info. Pick a topic below:",
    followUps: DEFAULT_PROMPTS,
  };
}

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [quickPrompts, setQuickPrompts] = useState<string[]>(DEFAULT_PROMPTS);
  const [input, setInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(prefersReducedMotion());
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const focusTimer = setTimeout(() => inputRef.current?.focus(), 140);
      return () => clearTimeout(focusTimer);
    }
  }, [messages, isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [isOpen]);

  const sendMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const id = String(Date.now());
    setMessages((prev) => [...prev, { id, text, sender: 'user' }]);
    setInput('');
    setIsLoading(true);

    timerRef.current = setTimeout(() => {
      const reply = buildReply(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `${id}-reply`,
          text: reply.text,
          sender: 'bot',
          items: reply.items,
          actions: reply.actions,
        },
      ]);
      setQuickPrompts(reply.followUps ?? DEFAULT_PROMPTS);
      setIsLoading(false);
    }, 220);
  };

  const handleHashJump = (href: string) => {
    scrollToHash(href);
    // On small viewports, collapse the panel so the target section is visible
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const resetChat = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsLoading(false);
    setMessages([INITIAL_MESSAGE]);
    setQuickPrompts(DEFAULT_PROMPTS);
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!isOpen ? (
        <motion.button
          key="chatbot-trigger"
          type="button"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.18 }}
          onClick={() => setIsOpen(true)}
          aria-label="Open portfolio assistant"
          data-cursor-label="ASK"
          className="cursor-target fixed bottom-6 right-6 z-[90] h-11 px-3.5 rounded-[2px] bg-[var(--accent-primary)] text-[var(--accent-contrast-text)] border border-[var(--border-subtle)] flex items-center gap-2 shadow-lg hover:bg-[var(--accent-secondary)] hover:-translate-y-0.5 active:scale-[0.96] transition-all"
        >
          <MessageSquare className="h-4 w-4 shrink-0" />
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold hidden sm:inline">
            Ask AI
          </span>
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
          />
        </motion.button>
      ) : (
        <motion.section
          key="chatbot-panel"
          aria-label="Portfolio Assistant"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 right-6 z-[90] w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] h-[520px] bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-[2px] shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
              />
              <div>
                <h3 className="font-display font-bold text-sm text-[var(--text-highlight)] tracking-tight leading-none">
                  Portfolio Assistant
                </h3>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-muted)] mt-1">
                  Projects · Stack · Contact
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="cursor-target p-1.5 rounded-[2px] text-[var(--text-muted)] hover:text-[var(--text-highlight)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close portfolio assistant"
                className="cursor-target p-1.5 rounded-[2px] text-[var(--text-muted)] hover:text-[var(--text-highlight)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            data-lenis-prevent
            className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-[var(--bg-primary)]"
          >
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] px-3.5 py-2.5 rounded-[2px] text-xs sm:text-[13px] leading-relaxed font-body ${
                    msg.sender === 'user'
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast-text)] font-medium'
                      : 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Interactive Project Cards */}
                {msg.items && msg.items.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                    {msg.items.map((proj) => (
                      <button
                        key={`${msg.id}-${proj.id}`}
                        type="button"
                        disabled={isLoading}
                        onClick={() => sendMessage(proj.title)}
                        className="cursor-target w-full text-left px-3 py-2 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-secondary)] transition-colors flex items-center justify-between gap-2 group"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-xs text-[var(--text-highlight)] group-hover:text-[var(--accent-primary)] transition-colors truncate">
                              {proj.title}
                            </span>
                            <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                              {proj.year}
                            </span>
                          </div>
                          <p className="font-mono text-[10px] text-[var(--text-secondary)] truncate mt-0.5">
                            {proj.tags.slice(0, 3).join(' · ')}
                          </p>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Action Chips */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[90%]">
                    {msg.actions.map((action) => {
                      const actionKey = `${msg.id}-${action.label}`;
                      if (action.copyText) {
                        const isCopied = copiedKey === actionKey;
                        return (
                          <button
                            key={actionKey}
                            type="button"
                            onClick={() => handleCopy(actionKey, action.copyText!)}
                            className={CHIP_CLASS}
                          >
                            {isCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            <span>{isCopied ? 'Copied' : action.label}</span>
                          </button>
                        );
                      }
                      return action.href?.startsWith('#') ? (
                        <button
                          key={actionKey}
                          type="button"
                          onClick={() => handleHashJump(action.href!)}
                          className={CHIP_CLASS}
                        >
                          <span>{action.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <a
                          key={actionKey}
                          href={action.href}
                          target={action.href?.startsWith('mailto:') ? undefined : '_blank'}
                          rel={action.href?.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                          className={CHIP_CLASS}
                        >
                          <span>{action.label}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] px-3.5 py-2.5 rounded-[2px] text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
                  <span>Looking up details...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Contextual Follow-Up Prompts */}
          <div className="px-3 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex flex-wrap gap-1.5">
            {quickPrompts.map((topic) => (
              <button
                key={topic}
                type="button"
                disabled={isLoading}
                onClick={() => sendMessage(topic)}
                className="cursor-target px-2 py-1 text-[10px] font-mono uppercase tracking-[0.1em] rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors disabled:opacity-40"
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about CrowdShield, Python, PixScript..."
              aria-label="Ask portfolio assistant"
              disabled={isLoading}
              className="flex-1 px-3 py-2 border border-[var(--border-subtle)] rounded-[2px] bg-[var(--bg-primary)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-xs font-body focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="cursor-target px-3 py-2 bg-[var(--accent-primary)] text-[var(--accent-contrast-text)] rounded-[2px] hover:bg-[var(--accent-secondary)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
