import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { About } from '@/components/sections/About';
import { Skills } from '@/components/sections/Skills';
import { Experience } from '@/components/sections/Experience';
import { Contact } from '@/components/sections/Contact';

export default function Home() {
  return (
    <>
      <Hero />

      <Projects />

      <section
        id="about"
        className="relative bg-transparent border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 md:py-24">
          <About />
          <div className="mt-16 pt-14 border-t border-[var(--border-subtle)]">
            <Skills />
          </div>
        </div>
      </section>

      <Experience />

      <Contact />
    </>
  );
}
