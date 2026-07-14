
import { motion, AnimatePresence } from 'framer-motion';
import { useTicker } from '../contexts/TickerContext';
import { useAudio } from '../contexts/AudioContext';

export function LiveTicker() {
  const { currentMessage } = useTicker();
  const { prefersReducedInteraction } = useAudio();

  // If reduced interaction is true, we might want to just show the text statically
  // or not show the ticker at all to avoid distraction. For now, we'll fade it in statically.

  return (
    <div className="fixed bottom-0 left-0 w-full h-8 bg-base-900 border-t border-base-700/50 z-40 hidden md:flex items-center overflow-hidden pointer-events-none">
      <AnimatePresence mode="wait">
        {currentMessage ? (
          <motion.div
            key={currentMessage}
            className="whitespace-nowrap flex items-center w-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Ticker Label / Prompt */}
            <div className="bg-accent text-base-900 font-mono text-[10px] font-bold tracking-widest px-3 h-8 flex items-center uppercase shrink-0 relative z-10 shadow-[10px_0_20px_rgba(13,15,18,1)]">
              LATEST
            </div>
            
            {/* Scrolling Text */}
            <div className="flex-1 overflow-hidden relative h-full flex items-center bg-base-900">
              <motion.div
                className="font-mono text-xs text-accent uppercase tracking-widest px-4 whitespace-nowrap"
                initial={prefersReducedInteraction ? { x: 0 } : { x: '100vw' }}
                animate={prefersReducedInteraction ? { x: 0 } : { x: '-100%' }}
                transition={
                  prefersReducedInteraction 
                    ? { duration: 0 }
                    : { duration: 15, ease: 'linear', repeat: Infinity }
                }
              >
                {currentMessage}
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            className="w-full h-full flex items-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="font-mono text-[10px] text-gray-700 tracking-widest uppercase">
              // ENCORE SYSTEM IDLE
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
