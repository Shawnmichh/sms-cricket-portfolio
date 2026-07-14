import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface FlipRevealProps {
  children: ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  immediate?: boolean;
}

export function FlipReveal({ children, delay = 0, direction = 'up', immediate = false }: FlipRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  // Define starting rotation based on direction, default to 0 if reduced motion
  const rotationAxis = direction === 'up' || direction === 'down' ? 'rotateX' : 'rotateY';
  const rotationValue = prefersReducedMotion ? 0 : (direction === 'up' || direction === 'left' ? 90 : -90);

  // Define starting offset based on direction, default to 0 if reduced motion
  const yOffset = prefersReducedMotion ? 0 : (direction === 'up' ? 40 : direction === 'down' ? -40 : 0);
  const xOffset = prefersReducedMotion ? 0 : (direction === 'left' ? 40 : direction === 'right' ? -40 : 0);

  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        [rotationAxis]: rotationValue,
        y: yOffset,
        x: xOffset,
      }}
      {...(immediate ? { animate: { 
        opacity: 1, 
        [rotationAxis]: 0,
        y: 0,
        x: 0
      }} : { whileInView: { 
        opacity: 1, 
        [rotationAxis]: 0,
        y: 0,
        x: 0
      }})}
      viewport={!immediate ? { once: true, margin: "-100px" } : undefined}
      transition={{
        duration: 0.8,
        delay,
        type: prefersReducedMotion ? 'tween' : 'spring',
        bounce: prefersReducedMotion ? 0 : 0.3,
      }}
      style={{ perspective: 1000, transformStyle: "preserve-3d" }}
    >
      {children}
    </motion.div>
  );
}
