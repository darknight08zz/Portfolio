import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { About } from '@/components/sections/About';
import { Skills } from '@/components/sections/Skills';
import { Experience } from '@/components/sections/Experience';
import { Contact } from '@/components/sections/Contact';

export default function Home() {
  return (
    <>
      {/* Swiss Asymmetric Split-Grid Hero */}
      <Hero />

      {/* Selected Work & Systems */}
      <Projects />

      {/* Profile, Background & Technical Arsenal */}
      <section
        id="about"
        className="relative bg-transparent border-t border-[var(--border-subtle)]"
      >
        <div className="w-full px-6 sm:px-8 lg:px-10 py-16 md:py-24">
          <About />
          <div className="mt-14 pt-12 border-t border-[var(--border-subtle)]">
            <Skills />
          </div>
        </div>
      </section>

      {/* Verified Experience & Education */}
      <Experience />

      {/* Contact Closing Band & Footer */}
      <Contact />
    </>
  );
}
