import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface ColdOpenProps {
  onComplete: () => void;
}

export function ColdOpen({ onComplete }: ColdOpenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [showSkip, setShowSkip] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    // If reduced motion is preferred or already seen, skip immediately
    if (prefersReducedMotion || sessionStorage.getItem('hasSeenColdOpen')) {
      handleComplete();
      return;
    }

    // Show skip button after a short delay
    const skipTimer = setTimeout(() => {
      setShowSkip(true);
    }, 500);

    // Auto-complete the sequence after 2.5 seconds
    const completeTimer = setTimeout(() => {
      handleComplete();
    }, 2500);

    return () => {
      clearTimeout(skipTimer);
      clearTimeout(completeTimer);
    };
  }, [prefersReducedMotion]);

  const handleComplete = () => {
    sessionStorage.setItem('hasSeenColdOpen', 'true');
    setIsVisible(false);
    onComplete();
  };

  // Restrained countdown sequence
  const countdownVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.1 }
  };

  return (
    <AnimatePresence>
      {isVisible && !prefersReducedMotion && (
        <motion.div 
          className="fixed inset-0 z-[200] bg-base-900 flex items-center justify-center overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
        >
          {/* Subtle Projector Ring Motif */}
          <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
            <motion.div 
              className="w-[80vmin] h-[80vmin] rounded-full border border-gray-400"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            >
              {/* Target lines */}
              <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-gray-400 -translate-x-1/2" />
              <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-gray-400 -translate-y-1/2" />
            </motion.div>
          </div>

          {/* Sequential Countdown Numbers */}
          <div className="relative font-mono text-6xl text-gray-500 font-bold z-10 select-none">
            <motion.span
              className="absolute -translate-x-1/2 -translate-y-1/2"
              variants={countdownVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              transition={{ duration: 0.3 }}
              onAnimationComplete={(definition) => {
                if (definition === "show") {
                  // Wait briefly then exit
                }
              }}
            >
              {/* Using a keyframe animation for the fast 3-2-1 flash */}
            </motion.span>
            
            <motion.div
              animate={{ opacity: [0, 1, 0, 1, 0, 1, 0] }}
              transition={{ duration: 2, times: [0, 0.1, 0.3, 0.4, 0.6, 0.7, 1] }}
              className="flex justify-center items-center h-24 w-24"
            >
              {/* Trick to show sequential numbers without complex react state re-renders */}
              <motion.span animate={{ opacity: [1, 1, 0, 0, 0] }} transition={{ duration: 2, times: [0, 0.33, 0.34, 1, 1] }} className="absolute">3</motion.span>
              <motion.span animate={{ opacity: [0, 0, 1, 1, 0] }} transition={{ duration: 2, times: [0, 0.33, 0.34, 0.66, 0.67] }} className="absolute">2</motion.span>
              <motion.span animate={{ opacity: [0, 0, 0, 0, 1] }} transition={{ duration: 2, times: [0, 0.66, 0.67, 1, 1] }} className="absolute">1</motion.span>
            </motion.div>
          </div>

          {/* Skip Button */}
          <AnimatePresence>
            {showSkip && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleComplete}
                className="absolute bottom-12 right-12 font-mono text-xs uppercase tracking-[0.3em] text-gray-500 hover:text-white transition-colors z-20 group flex items-center gap-2"
              >
                Skip 
                <span className="w-0 h-[1px] bg-white group-hover:w-4 transition-all duration-300" />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
