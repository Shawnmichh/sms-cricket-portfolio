import React, { useState } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../contexts/AudioContext';
import { FlipReveal } from './FlipReveal';

// Standard guitar tuning
const GUITAR_STRINGS = [
  { id: 'string-1', note: 'E4', category: 'AI & ML', tech: ['Machine Learning', 'Generative AI tools'], thickness: 1 },
  { id: 'string-2', note: 'B3', category: 'Tools & Platforms', tech: ['Git / GitHub', 'Node.js'], thickness: 2 },
  { id: 'string-3', note: 'G3', category: 'Languages', tech: ['Python', 'Java', 'JavaScript'], thickness: 3 },
  { id: 'string-4', note: 'D3', category: 'Databases', tech: ['SQL', 'MongoDB'], thickness: 4 },
  { id: 'string-5', note: 'A2', category: 'Backend', tech: ['Django', 'REST API'], thickness: 5 },
  { id: 'string-6', note: 'E2', category: 'Frontend', tech: ['React'], thickness: 6 },
];

export function Skills() {
  const { playNote, prefersReducedInteraction } = useAudio();
  const prefersReducedMotion = useReducedMotion();
  const [activeString, setActiveString] = useState<number | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [vibratingStrings, setVibratingStrings] = useState<Record<number, number>>({}); // tracks animation keys

  const handlePluck = (index: number, note: string) => {
    setHasInteracted(true);
    setActiveString(index);
    
    if (!prefersReducedInteraction) {
      playNote(note);
    }

    if (!prefersReducedMotion) {
      // Trigger a re-render to restart the keyframe animation for this string
      setVibratingStrings(prev => ({ ...prev, [index]: Date.now() }));
    }
  };

  const handlePointerDown = (index: number, note: string) => {
    handlePluck(index, note);
  };

  const handlePointerEnter = (e: React.PointerEvent, index: number, note: string) => {
    // Only strum if the primary mouse button is held down (e.buttons === 1)
    // or if it's a touch device dragging across (pressure > 0)
    if (e.buttons === 1 || e.pressure > 0) {
      handlePluck(index, note);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number, note: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handlePluck(index, note);
    }
  };

  const activeData = activeString !== null ? GUITAR_STRINGS[activeString] : null;

  return (
    <section id="skills" className="min-h-screen w-full flex flex-col justify-center items-center px-6 py-16 md:py-24 border-b border-base-700/50 bg-[#0a0c0e]">
      <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
        
        <div className="w-full mb-16">
          <FlipReveal direction="left">
            <div className="flex flex-col border-b border-base-700 pb-4 mb-4">
              <h2 className="text-4xl md:text-5xl font-serif text-white tracking-tight uppercase">
                The Instrument
              </h2>
              <div className="font-mono text-sm text-gray-500 tracking-widest uppercase mt-2">
                Technical Repertoire
              </div>
            </div>
          </FlipReveal>
        </div>

        {/* Fretboard Area */}
        <div className="w-full relative py-12 flex flex-col gap-6 md:gap-8 justify-center min-h-[300px]">
          
          {/* Fret Markers (Background) */}
          <div className="absolute inset-0 flex justify-evenly pointer-events-none opacity-20">
            {[1, 2, 3, 4].map(fret => (
              <div key={fret} className="h-full w-[2px] bg-base-700" />
            ))}
          </div>

          {/* Fret Dots */}
          <div className="absolute inset-0 flex justify-evenly items-center pointer-events-none opacity-20">
            <div className="w-4 h-4 rounded-full bg-base-700 ml-[25%]" />
            <div className="w-4 h-4 rounded-full bg-base-700 ml-[25%]" />
          </div>

          {/* Strings */}
          <div className="relative z-10 flex flex-col gap-6 md:gap-8 w-full" role="group" aria-label="Interactive guitar strings">
            {GUITAR_STRINGS.map((string, index) => {
              const isVibrating = !!vibratingStrings[index];
              const isActive = activeString === index;
              
              return (
                <div 
                  key={string.id} 
                  className="relative w-full flex items-center group touch-none outline-none"
                  onPointerDown={() => handlePointerDown(index, string.note)}
                  onPointerEnter={(e) => handlePointerEnter(e, index, string.note)}
                  onKeyDown={(e) => handleKeyDown(e, index, string.note)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Play ${string.category} skills`}
                >
                  {/* Invisible Hit Area (WCAG 44x44 minimum touch target) */}
                  <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[44px] z-20 cursor-crosshair pointer-events-auto" />

                  {/* String Line */}
                  <motion.div
                    key={vibratingStrings[index] || `static-${index}`}
                    className="w-full bg-gray-500 group-hover:bg-accent focus:bg-accent group-focus:bg-accent transition-colors relative z-10 rounded-full"
                    style={{ height: `${string.thickness}px` }}
                    animate={
                      isVibrating && !prefersReducedMotion
                        ? { y: [0, -4, 4, -3, 3, -1, 1, 0] }
                        : { y: 0 }
                    }
                    transition={
                      isVibrating && !prefersReducedMotion
                        ? { duration: 1.5, ease: "easeOut" }
                        : { duration: 0 }
                    }
                  />

                  {/* Active Indicator / String Label */}
                  <div className={`absolute left-0 md:-left-12 font-mono text-[10px] uppercase tracking-widest px-2 bg-[#0a0c0e] ${isActive ? 'text-accent' : 'text-gray-600'} transition-colors pointer-events-none`}>
                    {string.note}
                  </div>

                  {/* "Play me" Discoverability Hint on the first string */}
                  {!hasInteracted && index === 0 && (
                    <motion.div 
                      className="absolute left-1/4 -top-8 bg-accent text-[#0a0c0e] font-mono text-xs px-2 py-1 rounded shadow-lg pointer-events-none flex items-center gap-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 2, duration: 0.5 }}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#0a0c0e] animate-ping" />
                      Strum me
                      {/* Triangle pointer */}
                      <div className="absolute -bottom-1 left-4 w-2 h-2 bg-accent rotate-45" />
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Pedalboard / Amp Reveal Panel */}
        <div className="w-full mt-12 min-h-[200px]">
          <AnimatePresence mode="wait">
            {activeData ? (
              <motion.div
                key={activeData.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full bg-base-900 border border-base-700 rounded-lg p-6 md:p-8 flex flex-col items-center text-center relative overflow-hidden"
              >
                {/* Subtle Amp Mesh Texture Overlay */}
                <div className="absolute inset-0 bg-[radial-gradient(#282a2d_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

                <div className="font-mono text-xs text-accent tracking-widest uppercase mb-4 relative z-10">
                  {activeData.category}
                </div>
                
                <div className="flex flex-wrap justify-center gap-3 relative z-10">
                  {activeData.tech.map((tech) => (
                    <span 
                      key={tech} 
                      className="px-4 py-2 bg-[#0a0c0e] border border-base-700 rounded text-gray-200 font-sans shadow-sm"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full h-full flex items-center justify-center border border-dashed border-base-700/50 rounded-lg p-8"
              >
                <span className="font-mono text-sm text-gray-600 uppercase tracking-widest">
                  Waiting for input...
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
