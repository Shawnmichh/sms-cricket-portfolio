import React, { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { FlipReveal } from './FlipReveal';
import { staggerItem } from '../utils/animations';
import { ChevronLeft, ChevronRight, Copy, Check, CheckCircle2 } from 'lucide-react';
import { useAudio } from '../contexts/AudioContext';

const honoursBoardSpotlight = false; // Feature flag for Tier 2

const CERTIFICATIONS = [
  {
    category: "AI & Machine Learning",
    items: [
      { id: "ai-ibm-dev", title: "AI Developer", issuer: "IBM", isOngoing: true },
      { id: "ai-ibm-intro", title: "Introduction to Artificial Intelligence", issuer: "IBM / Coursera", isOngoing: false },
      { id: "ai-ibm-genai", title: "Introduction to Generative AI", issuer: "IBM / Coursera", isOngoing: false },
      { id: "ai-ibm-prompt", title: "Generative AI - Prompt Engineering", issuer: "IBM / Coursera", isOngoing: false },
      { id: "ai-nptel-llm", title: "Introduction to Large Language Models (LLM)", issuer: "NPTEL", isOngoing: false },
      { id: "ai-simplilearn-intro", title: "Introduction to Artificial Intelligence", issuer: "Simplilearn", isOngoing: false },
      { id: "ai-simplilearn-ml", title: "Machine Learning", issuer: "Simplilearn", isOngoing: false }
    ]
  },
  {
    category: "Cloud & Infrastructure",
    items: [
      { id: "cloud-oracle-ai", title: "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate", issuer: "Oracle", isOngoing: false },
      { id: "cloud-gl-aws", title: "AWS for Beginners", issuer: "Great Learning Academy", isOngoing: false }
    ]
  },
  {
    category: "Programming & Engineering Foundations",
    items: [
      { id: "eng-ibm-intro", title: "Introduction to Software Engineering", issuer: "IBM / Coursera", isOngoing: false },
      { id: "eng-nptel-java", title: "Programming in Java", issuer: "NPTEL", isOngoing: false },
      { id: "eng-math-linear", title: "Linear Algebra with MATLAB", issuer: "MathWorks", isOngoing: false },
      { id: "eng-math-vectors", title: "Calculations with Vectors and Matrices with MATLAB", issuer: "MathWorks", isOngoing: false }
    ]
  },
  {
    category: "Professional Development",
    items: [
      { id: "prof-nasscom-digital", title: "Digital 101", issuer: "NASSCOM", isOngoing: false }
    ]
  }
];

const trackContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const EngravedText = ({ text, prefersReducedMotion }: { text: string, prefersReducedMotion: boolean }) => {
  return (
    <motion.div
      initial={{ clipPath: prefersReducedMotion ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }}
      whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: prefersReducedMotion ? 0 : 1.2, ease: "easeInOut" }}
      style={{ transform: "translateZ(10px)" }}
    >
      <h4 
        className="font-serif text-lg md:text-xl text-white mb-2 leading-tight pr-4"
        style={{
          WebkitTextStroke: '0.5px rgba(212,160,84,0.6)',
          textShadow: '0 0 12px rgba(212,160,84,0.15)'
        }}
      >
        {text}
      </h4>
    </motion.div>
  );
};

function TiltCard({ item, index, prefersReducedMotion }: any) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [-6, 6]);

  const { playNote, isMuted } = useAudio();
  const [hasRevealed, setHasRevealed] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const xPct = (mouseX / width) - 0.5;
    const yPct = (mouseY / height) - 0.5;
    
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const handleViewportEnter = () => {
    if (!hasRevealed) {
      setHasRevealed(true);
      if (!isMuted && typeof playNote === 'function') {
        setTimeout(() => {
          playNote('C6', '16n');
          setTimeout(() => playNote('E6', '8n'), 100);
        }, index * 80);
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      variants={staggerItem(prefersReducedMotion)}
      onViewportEnter={handleViewportEnter}
      viewport={{ once: true, margin: "-50px" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: prefersReducedMotion ? 0 : rotateX,
        rotateY: prefersReducedMotion ? 0 : rotateY,
        transformStyle: "preserve-3d",
      }}
      className="relative h-[220px] flex flex-col justify-between p-6 bg-base-900 rounded-lg group focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-2 transition-colors duration-300 hover:bg-base-800 w-[280px] md:w-[320px] shrink-0"
      tabIndex={0}
      role="listitem"
    >
      {/* 3D Depth Shadow */}
      <div 
        className="absolute inset-0 rounded-lg pointer-events-none transition-all duration-300 group-hover:shadow-[0_15px_30px_rgba(0,0,0,0.6)]"
        style={{ transform: "translateZ(-20px)" }}
      />
      {/* Border Layer */}
      <div 
        className={`absolute inset-0 border rounded-lg pointer-events-none transition-colors duration-300 ${item.isOngoing ? 'border-accent/60 animate-pulse' : 'border-base-700 group-hover:border-accent'}`} 
        style={{ transform: "translateZ(0px)" }}
      />
      
      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full justify-between" style={{ transformStyle: "preserve-3d" }}>
        {item.isOngoing && (
          <div className="absolute top-0 right-0 -mt-2 -mr-2 md:-mr-0" style={{ transform: "translateZ(15px)" }}>
            <span className="font-mono text-[10px] text-accent tracking-widest border border-accent/50 px-2 py-1 rounded bg-[#0a0c0e]">
              [ IN PROGRESS ]
            </span>
          </div>
        )}
        
        <EngravedText text={item.title} prefersReducedMotion={prefersReducedMotion} />
        
        <div className="font-sans text-sm text-gray-400 mt-4 pr-12" style={{ transform: "translateZ(5px)" }}>
          {item.issuer}
        </div>

        {/* Verification Stamp */}
        {!item.isOngoing && (
          <div className="absolute bottom-0 right-0">
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 2 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ 
                type: 'spring', 
                stiffness: 200, 
                damping: 15,
                delay: prefersReducedMotion ? 0 : 0.2 + (index * 0.08)
              }}
              style={{ transform: "translateZ(25px)" }}
              className="text-accent/60 flex items-center justify-center opacity-80 mix-blend-screen"
            >
              <CheckCircle2 className="w-10 h-10 drop-shadow-[0_0_8px_rgba(212,160,84,0.4)]" strokeWidth={1.5} />
            </motion.div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SpotlightOverlay() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!honoursBoardSpotlight) return;
    const handleMouseMove = (e: MouseEvent) => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (!honoursBoardSpotlight) return null;

  return (
    <div 
      ref={ref}
      className="absolute inset-0 pointer-events-none z-20 overflow-hidden"
    >
      <div 
        className="absolute inset-0 bg-[#0a0c0e]/60 mix-blend-multiply" 
      />
      <div 
        className="absolute w-[800px] h-[800px] rounded-full bg-transparent"
        style={{
          transform: `translate(${mousePos.x - 400}px, ${mousePos.y - 400}px)`,
          background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 60%)',
          mixBlendMode: 'screen'
        }}
      />
    </div>
  );
}

const Track = ({ category, prefersReducedMotion }: any) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      // 320px + 16px gap = 336px
      const scrollAmount = 336; 
      scrollRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const trackId = `track-${category.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return (
    <div className="w-full mb-12 relative z-30" id={trackId}>
       <div className="flex justify-between items-center mb-4 border-b border-base-700/50 pb-2">
         <h3 className="font-mono text-sm tracking-widest text-accent uppercase">
           {category.category}
         </h3>
         <div className="flex gap-2">
           <button 
             onClick={() => scroll('left')} 
             className="p-1 text-gray-500 hover:text-white transition-colors rounded hover:bg-base-800 focus-visible:outline-accent" 
             aria-label={`Scroll ${category.category} left`}
           >
             <ChevronLeft className="w-5 h-5"/>
           </button>
           <button 
             onClick={() => scroll('right')} 
             className="p-1 text-gray-500 hover:text-white transition-colors rounded hover:bg-base-800 focus-visible:outline-accent" 
             aria-label={`Scroll ${category.category} right`}
           >
             <ChevronRight className="w-5 h-5"/>
           </button>
         </div>
       </div>

       <motion.div 
         variants={trackContainerVariants}
         initial="hidden"
         whileInView="visible"
         viewport={{ once: true, margin: "-50px" }}
         className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-8 pt-4 -mx-6 px-6 md:-mx-0 md:px-0 scrollbar-hide"
         ref={scrollRef}
         style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} 
       >
         {category.items.map((item: any, index: number) => (
           <div key={item.id} className="snap-start shrink-0" style={{ perspective: "1000px" }}>
             <TiltCard item={item} index={index} prefersReducedMotion={prefersReducedMotion} />
           </div>
         ))}
       </motion.div>
    </div>
  );
};

export function HonoursBoard() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = CERTIFICATIONS.map(cat => {
      const items = cat.items.map(item => `- ${item.title} (${item.issuer})`).join('\n');
      return `${cat.category}:\n${items}`;
    }).join('\n\n');
    
    navigator.clipboard.writeText(`Verified Credentials Summary\n\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="certifications" className="relative min-h-screen w-full flex flex-col justify-center items-center px-6 py-16 md:py-24 border-b border-base-700/50 bg-[#0a0c0e] overflow-hidden">
      
      <SpotlightOverlay />
      
      <div className="relative z-30 w-full max-w-5xl mx-auto flex flex-col">
        
        <div className="w-full mb-12">
          <FlipReveal direction="left">
            <div className="flex flex-col md:flex-row gap-4 md:items-end border-b border-base-700 pb-4">
              <h2 className="text-4xl md:text-5xl font-serif text-white tracking-tight uppercase">
                The Honours Board
              </h2>
              <div className="font-serif italic text-sm text-gray-400 md:ml-auto flex items-center gap-4 mb-1 md:mb-0">
                <span className="hidden md:inline">Career milestones, engraved</span>
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1.5 border border-base-700 rounded text-[10px] font-mono text-gray-400 hover:text-white hover:border-accent hover:bg-base-800 transition-colors focus-visible:outline-accent"
                  aria-label="Copy verified credentials summary"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? "COPIED" : "COPY SUMMARY"}
                </button>
              </div>
            </div>
          </FlipReveal>
        </div>

        <div className="flex flex-col w-full">
          {CERTIFICATIONS.map((category) => (
            <Track key={category.category} category={category} prefersReducedMotion={prefersReducedMotion} />
          ))}
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
      `}} />
    </section>
  );
}
