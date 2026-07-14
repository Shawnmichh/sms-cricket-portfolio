import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSection } from '../contexts/SectionContext';
import { TerminalSquare } from 'lucide-react';

const SECTIONS = [
  { id: 'hero', label: 'Start' },
  { id: 'bio', label: 'Bio' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export function Navigation() {
  const { activeSection, setActiveSection } = useSection();

  // Simple intersection observer logic to update active section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );

    // Slight delay ensures the DOM is fully constructed before attaching observers,
    // which prevents the newly added Certifications section from being missed
    // during HMR or slightly asynchronous rendering.
    const timeoutId = setTimeout(() => {
      SECTIONS.forEach(({ id }) => {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      });
    }, 100);

    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-40 px-6 py-6 flex justify-between items-center mix-blend-difference pointer-events-none">
      <div className="flex items-center gap-4 pointer-events-auto">
        <svg 
          width="32" 
          height="32" 
          viewBox="0 0 100 100" 
          fill="currentColor" 
          fillRule="evenodd" 
          className="text-accent"
        >
          <path d="
            M 50,5 
            C 90,5 95,20 95,40 
            C 95,70 60,95 50,95 
            C 40,95 5,70 5,40 
            C 5,20 10,5 50,5 
            Z
            M 120,25 L 120,45 L 35,45 A 10,10 0 0 1 35,25 Z
            M -20,55 L -20,75 L 65,75 A 10,10 0 0 1 65,55 Z
          " />
        </svg>
        <button
          onClick={() => window.dispatchEvent(new Event('openCommandPalette'))}
          className="text-gray-400 hover:text-accent transition-colors p-2 md:hidden"
          aria-label="Open Command Palette"
        >
          <TerminalSquare className="w-5 h-5" />
        </button>
      </div>
      
      <ul className="flex space-x-4 lg:space-x-8 font-mono text-xs uppercase tracking-widest text-white/70 pointer-events-auto hidden md:flex">
        {SECTIONS.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <li key={section.id} className="relative">
              <button 
                onClick={() => scrollToSection(section.id)}
                className={`hover:text-white transition-colors duration-300 py-2 ${isActive ? 'text-white' : ''}`}
              >
                {section.label}
              </button>
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
