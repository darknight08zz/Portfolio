# AGENTS.md


## Project Instructions & Guidelines for AI Agents

This file serves as the persistent context, architectural specification, and instruction guide for AI agents working on this portfolio codebase.

---

### Core Rules & Principles

1. **Targeted Inspection**: For future small changes, inspect **ONLY** the files directly relevant to that change instead of repeatedly analyzing or scanning the entire project.
2. **Minimal Changes**: Make the smallest possible code change that achieves the requested result. Do not rewrite unrelated files or components.
3. **Reuse Existing Assets**: Reuse existing components, utilities, styles, CSS variables, data structures, and UI patterns whenever possible.
4. **No Unnecessary Dependencies**: Do not introduce new dependencies (e.g., Three.js, GSAP, WebGL, external animation libraries). The existing stack (Next.js, Tailwind, Framer Motion, Lenis) is complete and authoritative.
5. **Preserve Existing Architecture & UI**: Preserve the editorial visual design, typography, spacing, responsive layout, functionality, and performance.
6. **In-Place Modifications**: Before modifying a file, check its existing implementation and modify it in place whenever practical. Avoid duplicate components or duplicate logic.
7. **Targeted Validation**: After a change, perform only relevant targeted validation (`npx tsc --noEmit`) rather than full project rebuilding or broad re-analysis.
8. **Record Context**: Maintain a concise record of completed architectural or structural changes in this document.

---

### Visual Direction & Design Tokens

The visual language is **editorial, minimal, technical, cinematic, and sophisticated**, conveying a serious Software Engineer & Frontend Developer.

#### Dark Theme (Default)
- **Backgrounds**:
  - `--bg-primary`: `#0B0D0E` (near-black charcoal)
  - `--bg-secondary`: `#111416` (graphite)
  - `--bg-card`: `#181A1B` (elevated charcoal)
  - `--bg-elevated`: `#232526` (warm graphite)
- **Typography Colors**:
  - `--text-primary`: `#E8E2D8` (warm off-white)
  - `--text-highlight`: `#F4EEE4` (ivory highlight)
  - `--text-secondary`: `#A7A09A` (warm gray)
  - `--text-muted`: `#68635E` (muted warm gray)
- **Accents (Restrained & Muted)**:
  - `--accent-primary`: `#C5A574` (muted warm gold)
  - `--accent-secondary`: `#D7B98A` (muted champagne)
  - `--accent-tertiary`: `#B89568` (restrained bronze)
  - `--accent-glow`: `rgba(215, 185, 138, 0.12)` (soft champagne ambient)
  - `--accent-cyan`: `#9EA7AA` (restrained desaturated slate)
  - `--accent-warm`: `#D7B98A`
- **Borders & Surfaces**:
  - `--border-subtle`: `rgba(232, 226, 216, 0.08)`
  - `--border-hover`: `rgba(215, 185, 138, 0.28)`
  - `--nav-bg`: `rgba(11, 13, 14, 0.88)`
  - `--card-shadow`: `0 8px 32px -4px rgba(0, 0, 0, 0.5)`

#### Light Theme (Architectural Warm Stone)
- **Backgrounds**:
  - `--bg-primary`: `#F5F1E9` (warm ivory)
  - `--bg-secondary`: `#ECE7DE` (soft stone)
  - `--bg-card`: `#FFFFFF` (crisp white)
  - `--bg-elevated`: `#DED8CF` (warm light gray)
- **Typography Colors**:
  - `--text-primary`: `#1B1B1A` (charcoal)
  - `--text-highlight`: `#0D0E0E` (deep charcoal)
  - `--text-secondary`: `#5E5A55` (secondary text)
  - `--text-muted`: `#8E8880` (muted gray)
- **Accents**:
  - `--accent-primary`: `#B89568` (restrained bronze)
  - `--accent-secondary`: `#C5A574` (muted warm gold)
  - `--accent-tertiary`: `#D7B98A` (champagne)
  - `--accent-glow`: `rgba(197, 165, 116, 0.14)`
- **Borders & Surfaces**:
  - `--border-subtle`: `rgba(27, 27, 26, 0.08)`
  - `--border-hover`: `rgba(184, 149, 104, 0.35)`
  - `--nav-bg`: `rgba(245, 241, 233, 0.88)`
  - `--card-shadow`: `0 8px 30px -4px rgba(27, 27, 26, 0.06)`

#### Typography Hierarchy
- **Brand / Headline Display**: `Bebas Neue` (`.bebas-neue-regular`, `font-bebas`, weight 400) for monumental, editorial all-caps brand signature (*Ujjwal Prajapati*).
- **Display**: `Space Grotesk` (`font-display`, weights 600–700) with tight letter spacing (`-0.035em`) for punchy, modern geometric section headlines.
- **Body**: `Inter` (`font-body`, weights 300–500) for comfortable, neutral, highly legible reading copy.
- **Monospace**: `JetBrains Mono` (`font-mono`, weights 400–600) for section tags, metadata, dates, and technical telemetry.
- **Fluid Scaling**: Fluid headings using `clamp()` rules (`.text-display`, `.text-heading`, `--section-padding`).

---

### Motion System & Timing Hierarchy

- **FAST (150–250ms)**: Hover states, button transitions, micro-interactions, cursor scaling.
- **MEDIUM (300–500ms)**: Card interactions, UI tab switches, theme toggling, page transitions (`[0.16, 1, 0.3, 1]`).
- **SLOW (500–900ms)**: Section entrance reveals (`useReveal`), Hero text clips, spring physics.
- **LOADING (900–1200ms)**: Preloader progress counting and unmount sequence (`LoadingScreen.tsx`).
- **3D Design Rules**:
  - Subtle physical depth via CSS perspective + Framer Motion (`rotateX: [-6, 6]`, `rotateY: [-6, 6]`, `translateZ`).
  - No Three.js/WebGL. Disabled on mobile/touch (`pointer: coarse`) and when `prefers-reduced-motion` is enabled.

---

### Component Responsibilities

- **`LoadingScreen.tsx`**: Editorial preloader with smooth progress counter (0–100%), minimal line indicator, and elegant unmount.
- **`Navbar.tsx`**: Editorial top bar with brand mark, section anchor links, theme toggle, and resume trigger.
- **`Hero.tsx`**: Lead engineering positioning, 4-metric evidence row (900+ LeetCode, 800+ Days Streak, 9.16 CGPA, 10+ Projects), CTAs, and 3D layered workstation depth visual.
- **`About.tsx`**: Narrative bio, final-year student status, architectural avatar card, and verified highlight chips.
- **`Projects.tsx` & `ProjectCard.tsx`**: Category-filtered showcases with primary order: 1. CrowdShield, 2. NetSentinel, 3. VTRACE. 3D card tilt with champagne cursor spotlight.
- **`Skills.tsx`**: 6 categorized engineering competency cards (`Languages`, `Frontend`, `Backend & APIs`, `Databases`, `Tools & Platforms`, `Core Engineering`).
- **`Experience.tsx` & `Education.tsx`**: Editorial timeline journey using shared [`TimelineItem.tsx`](src/components/ui/TimelineItem.tsx) with refined stem, restrained nodes, and document links.
- **`Contact.tsx`**: "Let's build something useful." closing section with form and direct channels (Email, GitHub, LinkedIn, Resume).
- **`CustomCursor.tsx`**: Hardware-accelerated minimal dual-element cursor with touch-disabling and champagne palette.
- **`ScrollProgress.tsx`**: Minimal 1.5px top progress line tracking scroll position.

---

### Accessibility & Performance

- **Reduced Motion**: Full support for `@media (prefers-reduced-motion: reduce)`. 3D tilts, spring follow, and preloader delays are bypassed.
- **Touch-Friendly**: Custom cursor, magnetic effects, and hover tilts are automatically disabled on coarse pointer devices.
- **Zero Heavy Dependencies**: Pure CSS, Tailwind, Framer Motion, and Lenis. GPU-accelerated transforms (`translate3d`, `opacity`, `clip-path`).

---

### Visual Correction Architecture & Reference Alignment

1. **Editorial Sequence**:
   - `Hero`: Personal intro "Hi, I'm Ujjwal Prajapati — Building scalable, high-performance web products.", availability status "● OPEN TO FULL-TIME & INTERNSHIP OPPORTUNITIES", filled champagne CTA ("View My Work →"), secondary "Download Resume", 4 stats (900+ LeetCode, 800+ Days Active Streak, 9.16 CGPA, 10+ Projects Completed), and 3D architectural portrait frame featuring Ujjwal's photo (`/Ujjwal_Profile_photo.jpeg`).
   - `01 / FEATURED PROJECTS`: 3-card featured showcase (CrowdShield, NetSentinel, VTRACE) and full project grid with dedicated domain-specific 16:9 previews for each project (MarketMind, FraudShield, FinPath, SynaptiScan, OMR, Earthquake; fMRI project commented out). Circular `↗` button, verified descriptions, and tech badges. Zero image duplication across projects.
   - `02 / ABOUT ME & 03 / SKILLS`: 2-column side-by-side block. Left: "Turning ideas into real solutions." + narrative + desk image (`/about-developer.jpg`). Right: "Technologies I work with" grouped into 5 strategic engineering tiers (01 Core Engineering, 02 Frontend, 03 Backend & APIs, 04 Data, 05 Languages & Tools) with tailored icons.
   - `04 / EXPERIENCE`: "My journey so far" with vertical line and golden circular nodes (PixScript Technologies, Freelance Frontend Developer, B.Tech CSE @ XIM University).
   - `05 / GET IN TOUCH`: "Let's build something useful." supported by concise availability statement ("Currently open to full-time software engineering and frontend development opportunities, as well as relevant internships."), email pill input, social channels, curved horizon backdrop (`/contact-horizon.jpg`) with "Open for new opportunities.", and minimal footer bar.
2. **Clean Architecture**: Legacy blog routes (`/blog`, `/admin`, `/api/posts`, `BlogPreview.tsx`) and deprecated layout headers/sidebars have been removed. Removed orphaned database files (`src/lib/db.ts`, `src/models/Post.ts`) and uninstalled unused blog dependencies (`mongoose`, `axios`, `react-markdown`, `react-simple-wysiwyg`).
3. **Design Tokens**: Vibrant High-Craft Monochrome Zinc (`#09090B`, `#121316`, `#18181B`, `#27272A`), Crisp White highlight (`#FFFFFF`), Refined Zinc text (`#F4F4F5`, `#A1A1AA`, `#71717A`), and Hairline borders (`rgba(255, 255, 255, 0.08)`). Light mode uses crisp architectural zinc and stone (`#FAFAFA`, `#F4F4F5`, `#FFFFFF`, `#18181B`).
4. **Anti-AI Craft Overhaul**: Removed mock AI chatbot (`<AIChatbot />`) and artificial loading screen (`<LoadingScreen />`). Replaced generic stock imagery (`/about-developer.jpg`) with an interactive `engineer_spec.ts` verification card. Restored the user-preferred Contact design featuring `/contact-horizon.jpg` background, interactive email form pill, and cursive script accent ("Open for new opportunities.").
5. **shadcn UI Architecture**: Integrated official shadcn component system configured via `components.json`, powered by `class-variance-authority`, `@radix-ui/react-slot`, and `@radix-ui/react-tabs`. Added standard primitives:
   - `Button` (`@/components/ui/button`): Multi-variant (default, secondary, outline, ghost, pill, pillOutline).
   - `Badge` (`@/components/ui/badge`): Variants (default, secondary, outline, mono, tag, active).
   - `Card` (`@/components/ui/card`): Full Card family (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter).
   - `Tabs` (`@/components/ui/tabs`): Integrated into `Projects.tsx` for real-time category filtering (All, AI & ML, Systems & Vision, Fullstack, Research).
   - `Separator` (`@/components/ui/separator`): Hairline dividers.
6. **Cross-Device Responsiveness**:
   - `Hero.tsx`: Dynamic headline scaling (`clamp(2.4rem, 6.2vw, 5.5rem)`) keeping *UJJWAL PRAJAPATI* on a unified, high-impact line without awkward mid-name breaks on mobile or desktop.
   - Preserved above-the-fold vertical rhythm on standard laptop screens (768px–900px height) and mobile viewports with tight vertical padding (`pt-24 lg:pt-24 pb-12 lg:pb-10`).
   - Stats row formatted with `whitespace-nowrap` so values like `800+ Days` remain on a single line with zero text truncation.
   - Touch guards (`window.matchMedia('(pointer: coarse)')`) active on 3D tilt tracking in `Hero.tsx` and `ProjectCard.tsx` to ensure frictionless mobile scrolling.
7. **StartBootstrap Grayscale Architectural Upgrade**:
   - **Atmospheric Visuals**: Integrated authentic Grayscale scenic landscape backdrops (`/bg-masthead.jpg`, `/bg-signup.jpg`) with deep vignette overlays in Hero and the About & Skills block.
   - **Signature Alternating Projects Showcase**: Added Grayscale's iconic featured row with vertical slate-teal accent bar (`border-l-4 border-[var(--accent-grayscale-teal)]`) and 50/50 alternating split showcase rows for top systems (CrowdShield, NetSentinel, VTRACE) alongside full category tabs and 3-column project directory.
   - **3-Card Grayscale Contact Architecture**: Integrated Grayscale's 3-card contact layout (Location & Campus, Direct Email, SDE Status) with bottom accent border indicators (`border-b-4 border-b-[var(--accent-grayscale-teal)]`) and center dividers above the horizon email pill and minimal footer.
   - **Editorial Elevation**: Eliminated mechanical code-bracket tags (`[00] //`, `[01] //`, `[02] //`, etc.) across all sections in favor of clean, refined dot indicators and human-centric, high-impact engineering copy.
   - **Elimination of Artificial Vibe-Coding/Terminal Gimmicks**: Replaced retro matrix-green monospace pills and macOS terminal mockups with sleek modern status indicators (subtle slate-teal ping) and a clean architectural Engineering Foundations & Credentials card.
8. **Professional Engineering Portrait Frame & React Bits TargetCursor Architecture**:
   - Replaced experimental arch shape in [`Hero.tsx`](src/components/sections/Hero.tsx) with a high-craft **Professional Engineering Bezel**: restrained `rounded-2xl` outer container (`aspect-[3/3.9]`), inner `rounded-xl` photo frame, hairline precision halo (`-inset-2 border-[var(--border-subtle)]`), minimal architectural corner alignment marks, and an integrated solid bottom status bar (`Full-Time & Internships · XIM '27`).
   - Integrated `@react-bits/TargetCursor-JS-CSS` via [`TargetCursor.tsx`](src/components/ui/TargetCursor.tsx) and [`TargetCursor.css`](src/components/ui/TargetCursor.css) mounted through [`CustomCursor.tsx`](src/components/ui/CustomCursor.tsx): rotating precision target brackets (`spinDuration: 2s`, `size: 36px`, `cornerSize: 12px`, `thickness: 3px`) that smoothly close into a circular reticle icon when idle/not targeting anything, lock onto interactive targets (`a, button, input, .cursor-target`), snap to target radius with spring physics (`matchRadius: true`, `padding: 6px`), support click squeeze effects, dynamic color mixing, and contextual HUD labels (`data-cursor-label`).
9. **Web3Forms Direct Background Email Delivery**:
   - Integrated Web3Forms API using the exact environment variable name `WEB3FORMS_ACCESS_KEY` defined in `.env.local`.
   - Exposed `WEB3FORMS_ACCESS_KEY` to client components via the `env` config in [`next.config.mjs`](next.config.mjs).
   - Direct background browser submission to `https://api.web3forms.com/submit` in [`Contact.tsx`](src/components/sections/Contact.tsx) with seamless interactive states: `loading` (spinner), `success` (green checkmark + inline confirmation), and `error` fallback.
10. **Alexfolio-Inspired High-Craft Editorial & Kinetic Storytelling Upgrade**:
   - **2.5D Monumental Typography Layering**: Integrated colossal, subtle watermark typography in [`Hero.tsx`](src/components/sections/Hero.tsx) (`UJJWAL PRAJAPATI`) and [`Contact.tsx`](src/components/sections/Contact.tsx) (`Reach Out`) with counter-motion mouse parallax that produces tangible physical z-depth behind portrait frames and foreground content.
   - **Anime.js Kinetic Character Staggering**: Added character-level spring entrance animation using Anime.js v4 on the Hero headline, animating smoothly into place with elastic easing on page load.
   - **Left Telemetry Spine**: Integrated an editorial vertical navigation spine on desktop with direct links to GitHub, LeetCode, and LinkedIn.
   - **Editorial 50/50 Case Study Spreads with Wireframe Numerals**: Overhauled top 3 project showcases (CrowdShield `01`, NetSentinel `02`, VTRACE `03`) in [`Projects.tsx`](src/components/sections/Projects.tsx) into authorial problem/solution narratives with precision technical deliverables matrices (Latency, Throughput, Verification) and smooth hover zooms.
   - **Architectural Waypoints**: Replaced generic labels with clean editorial slash waypoints across the portfolio (`// 01 Featured Systems & Architecture`, `// 02 Engineering Philosophy & Mindset`, `// 03 Technical Arsenal & Systems`, `// 04 Career Journey & Milestones`, `// 05 Direct Channel & Opportunities`).
11. **Swiss Gallery Split-Grid & Eye-Comfort Warm Linen Overhaul**:
   - **Dimmed Eye-Comfort Light Default + Obsidian Dark Toggle**: Updated [`globals.css`](src/app/globals.css) and [`layout.tsx`](src/app/layout.tsx) to default to a matte Warm Linen (`#E8E4DA`) and Warm Travertine (`#DDD7CA`) light palette with Matte Charcoal (`#1C1D1B`) ink and Deep Cobalt (`#243AD8`) focal accents, while preserving full `.dark` Obsidian (`#0B0C0E`) theme toggling.
   - **Expressive Mixed Typography**: Switched to `Bricolage Grotesque` (display), `Instrument Serif` (italic emphasis), `Inter` (body), and `IBM Plex Mono` (telemetry) across [`globals.css`](src/app/globals.css) and [`tailwind.config.ts`](tailwind.config.ts).
   - **Zero-Dependency Interactive 3D Hero Centerpiece**: Added [`InteractiveKnot3D.tsx`](src/components/ui/InteractiveKnot3D.tsx) (pure HTML5 Canvas parametric 3D torus knot with drag-to-orbit and specular shading) inside the 26%/74% Swiss split-grid [`Hero.tsx`](src/components/sections/Hero.tsx).
   - **Profile Portrait Move & Editorial Cleanup**: Moved `/Ujjwal_Profile_photo.jpeg` into the Warm Travertine frame in [`About.tsx`](src/components/sections/About.tsx) with ruled telemetry and `Technical Arsenal` / `Journey` ledgers; removed `// 01`–`// 05` slash tags across [`Navbar.tsx`](src/components/Navbar.tsx), [`Projects.tsx`](src/components/sections/Projects.tsx), [`About.tsx`](src/components/sections/About.tsx), [`Skills.tsx`](src/components/sections/Skills.tsx), [`Experience.tsx`](src/components/sections/Experience.tsx), and [`Contact.tsx`](src/components/sections/Contact.tsx).
12. **GSAP Scroll-Choreographed Hero & Dither UI Overhaul**:
   - Installed `gsap` (`ScrollTrigger` synced with Lenis in [`lenis.ts`](src/lib/lenis.ts)) per explicit user direction and added [`dithering-scroll-animated-hero.tsx`](src/components/ui/dithering-scroll-animated-hero.tsx) (`CinematicHero`, `DitherWave`, `DitherButton`, `DitherActionButton`) wired to the portfolio's Paper/Obsidian Cobalt CSS tokens in [`globals.css`](src/app/globals.css).
   - Replaced [`Hero.tsx`](src/components/sections/Hero.tsx) with the scroll-choreographed showcase (opening identity + quick CTAs, rising/expanding `CrowdShield` depth card, 3D iPhone mockup with `900+` LeetCode progress ring, floating `900+ LeetCode` & `9.16 CGPA` badges, and `DitherWave` end-state dock), updated [`PageTransition.tsx`](src/components/PageTransition.tsx) to avoid breaking `position: sticky`, and unified [`Projects.tsx`](src/components/sections/Projects.tsx) and [`Contact.tsx`](src/components/sections/Contact.tsx) with `DitherButton` / `DitherActionButton` / `DitherWave`.
