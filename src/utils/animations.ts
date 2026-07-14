import type { Variants } from "framer-motion";

export const drawOnVariants = (prefersReducedMotion: boolean): Variants => ({
  hidden: { pathLength: 0, opacity: 0 },
  visible: { 
    pathLength: 1, 
    opacity: 1,
    transition: { duration: prefersReducedMotion ? 0 : 2, ease: "easeInOut" }
  }
});

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    }
  }
};

export const staggerItem = (prefersReducedMotion: boolean): Variants => ({
  hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: prefersReducedMotion ? 0 : 0.6, ease: "easeOut" }
  }
});
