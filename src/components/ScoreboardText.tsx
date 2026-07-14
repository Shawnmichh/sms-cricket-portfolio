import { motion, useReducedMotion } from 'framer-motion';

interface ScoreboardTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export function ScoreboardText({ text, className = '', delay = 0 }: ScoreboardTextProps) {
  const words = text.split(' ');
  const prefersReducedMotion = useReducedMotion();

  let globalIndex = 0;

  return (
    <span 
      className={`inline-flex flex-wrap justify-center gap-x-[0.3em] ${className}`} 
      style={{ perspective: 1000 }}
    >
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block whitespace-nowrap">
          {Array.from(word).map((letter, letterIndex) => {
            const currentDelay = delay + (prefersReducedMotion ? 0 : globalIndex * 0.1);
            globalIndex++;
            return (
              <motion.span
                key={letterIndex}
                initial={{ 
                  opacity: 0, 
                  rotateX: prefersReducedMotion ? 0 : 90,
                  filter: prefersReducedMotion ? "blur(0px)" : "blur(4px)"
                }}
                animate={{ 
                  opacity: 1, 
                  rotateX: 0,
                  filter: "blur(0px)"
                }}
                transition={{ 
                  delay: currentDelay,
                  type: prefersReducedMotion ? 'tween' : 'spring', 
                  stiffness: 200, 
                  damping: 12 
                }}
                className="inline-block"
                style={{ transformStyle: "preserve-3d" }}
              >
                {letter}
              </motion.span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
