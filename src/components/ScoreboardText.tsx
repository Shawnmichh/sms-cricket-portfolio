import { motion, useReducedMotion, type Variants } from 'framer-motion';

interface ScoreboardTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export function ScoreboardText({ text, className = '', delay = 0 }: ScoreboardTextProps) {
  const letters = Array.from(text);
  const prefersReducedMotion = useReducedMotion();

  const container: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.1,
        delayChildren: delay,
      },
    },
  };

  const child: Variants = {
    hidden: { 
      opacity: 0, 
      rotateX: prefersReducedMotion ? 0 : 90,
      filter: prefersReducedMotion ? "blur(0px)" : "blur(4px)"
    },
    visible: { 
      opacity: 1, 
      rotateX: 0,
      filter: "blur(0px)",
      transition: { 
        type: prefersReducedMotion ? 'tween' : 'spring', 
        stiffness: 200, 
        damping: 12 
      } 
    },
  };

  return (
    <motion.span
      variants={container}
      initial="hidden"
      animate="visible"
      className={`inline-block ${className}`}
      style={{ perspective: 1000 }}
    >
      {letters.map((letter, index) => (
        <motion.span
          key={index}
          variants={child}
          className="inline-block"
          style={{ transformStyle: "preserve-3d" }}
        >
          {letter === ' ' ? '\u00A0' : letter}
        </motion.span>
      ))}
    </motion.span>
  );
}
