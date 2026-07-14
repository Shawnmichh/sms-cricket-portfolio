import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FlipReveal } from './FlipReveal';
import { TheNets } from './TheNets';
import { Mail, Briefcase, Code2, FileText, ArrowUpRight } from 'lucide-react';
import { drawOnVariants } from '../utils/animations';

export function Contact() {
  const prefersReducedMotion = useReducedMotion();
  const [showNets, setShowNets] = useState(false);

  const links = [
    { 
      name: "Email", 
      icon: Mail, 
      href: "https://mail.google.com/mail/?view=cm&fs=1&to=michshawnn@gmail.com&su=Portfolio%20Inquiry",
      external: true,
      ariaLabel: "Email Shawn via Gmail"
    },
    { 
      name: "LinkedIn", 
      icon: Briefcase, 
      href: "https://www.linkedin.com/in/shawn-michael-a52320335",
      external: true,
      ariaLabel: "LinkedIn profile"
    },
    { 
      name: "GitHub", 
      icon: Code2, 
      href: "https://github.com/Shawnmichh",
      external: true,
      ariaLabel: "GitHub profile"
    },
    { 
      name: "Resume", 
      icon: FileText, 
      href: "/ShawnMichaelSeaman-Resume.pdf",
      download: "Shawn Seaman - Resume.pdf",
      ariaLabel: "Download Resume"
    }
  ];

  return (
    <footer id="contact" className="w-full flex flex-col items-center bg-[#0d0f12]">
      <div className="w-full max-w-4xl px-6 py-16 md:py-24 flex flex-col items-center text-center">
        
        <FlipReveal direction="up">
          <h2 className="text-5xl md:text-7xl font-serif text-white mb-6">
            Encore.
          </h2>
          <p className="font-mono text-gray-400 text-lg md:text-xl max-w-2xl mb-12 leading-relaxed">
            Hope you liked my Portfolio. <br className="hidden md:block" />
            <span className="text-accent">Let's talk.</span>
          </p>

          {/* Animated SVG Signature */}
          <motion.div 
            className="w-48 h-24 mb-16 mx-auto text-white"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-10%" }}
          >
            <svg viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" className="w-full h-full stroke-current fill-none stroke-2" style={{ strokeLinecap: 'round', strokeLinejoin: 'round' }}>
              <motion.path 
                d="M 50,100 C 60,60 80,40 100,80 C 110,100 120,120 140,90 C 150,70 160,50 170,100 C 180,120 190,130 210,80 C 220,60 230,40 250,90 C 260,110 270,120 290,70 C 310,30 330,80 350,110"
                variants={drawOnVariants(prefersReducedMotion ?? false)}
              />
            </svg>
          </motion.div>
        </FlipReveal>

      <FlipReveal delay={0.2} direction="up">
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 mb-24 max-w-3xl mx-auto">
            {links.map((link) => (
              <a 
                key={link.name} 
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                download={link.download}
                aria-label={link.ariaLabel}
                className="group flex items-center justify-center gap-3 w-[160px] sm:w-[180px] md:w-[200px] px-6 py-4 bg-base-900 border border-base-700 rounded-lg hover:border-accent hover:bg-base-800 hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(212,160,84,0.15)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-2 transition-all duration-300"
              >
                <link.icon className="w-5 h-5 text-gray-400 group-hover:text-accent transition-colors shrink-0" />
                <span className="font-sans font-medium text-gray-200 group-hover:text-white transition-colors">
                  {link.name}
                </span>
                <ArrowUpRight className="w-4 h-4 text-gray-600 group-hover:text-accent transition-colors shrink-0" />
              </a>
            ))}
          </div>
        </FlipReveal>

        {/* Easter Egg Trigger */}
        <div className="mb-24 w-full flex flex-col items-center">
          <button 
            onClick={() => setShowNets(!showNets)}
            className="text-xs font-mono text-gray-400 hover:text-accent transition-colors opacity-60 hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-4 rounded-sm"
          >
            {showNets ? '[ Close Nets ]' : 'Fancy a bowl?'}
          </button>
          
          {showNets && (
            <div className="mt-8 w-full animate-in fade-in slide-in-from-top-4 duration-500">
              <TheNets onClose={() => setShowNets(false)} />
            </div>
          )}
        </div>

      </div>
      

    </footer>
  );
}
