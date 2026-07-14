import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function useKonamiCode(secretCode: string) {
  const [success, setSuccess] = useState(false);
  const [, setInputBuffer] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' || 
        target.tagName === 'TEXTAREA' || 
        target.isContentEditable
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key.length !== 1) return;

      setInputBuffer((prev) => {
        const newBuffer = (prev + key).slice(-secretCode.length);
        if (newBuffer === secretCode) {
          setSuccess(true);
          return '';
        }
        return newBuffer;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [secretCode]);

  return { success, setSuccess };
}

export function EncoreEasterEgg() {
  const { success, setSuccess } = useKonamiCode('encore');

  useEffect(() => {
    if (success) {
      // Auto-hide after 4 seconds
      const timer = setTimeout(() => setSuccess(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [success, setSuccess]);

  return (
    <AnimatePresence>
      {success && (
        <motion.div 
          className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none overflow-hidden bg-[#0a0c0e]/95 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Spotlight Effect */}
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80vw] h-[120dvh] bg-accent/20 blur-[100px] rotate-[15deg] pointer-events-none" />

          <motion.h1 
            className="font-serif text-[20vw] md:text-[15vw] text-white tracking-tighter mix-blend-overlay relative z-10"
            initial={{ scale: 0.5, y: 50, rotate: -5, opacity: 0 }}
            animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
            exit={{ scale: 1.1, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            ENCORE<span className="text-accent">!</span>
          </motion.h1>

          {/* Optional fireworks/confetti could go here */}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
