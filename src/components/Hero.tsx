import { useState, useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ScoreboardText } from './ScoreboardText';
import { useAudio } from '../contexts/AudioContext';

// Catmull-Rom to Bezier conversion for smooth continuous SVG paths
function catmullRom2bezier(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = i === 0 ? points[0] : points[i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = i + 2 < points.length ? points[i + 2] : p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;

    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}

function GenerativeWaveform({ heroRef }: { heroRef: React.RefObject<HTMLElement | null> }) {
  const pathRef = useRef<SVGPathElement>(null);
  const prefersReducedMotion = useReducedMotion();
  
  // Track cursor safely
  const mouseX = useRef<number | null>(null);
  const targetX = useRef<number | null>(null);
  const cursorAmp = useRef<number>(0);

  useEffect(() => {
    if (!heroRef.current || prefersReducedMotion) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      const rect = heroRef.current!.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom && e.clientX >= rect.left && e.clientX <= rect.right) {
        targetX.current = ((e.clientX - rect.left) / rect.width) * 1000;
      } else {
        targetX.current = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const rect = heroRef.current!.getBoundingClientRect();
      const touch = e.touches[0];
      if (touch && touch.clientY >= rect.top && touch.clientY <= rect.bottom && touch.clientX >= rect.left && touch.clientX <= rect.right) {
        targetX.current = ((touch.clientX - rect.left) / rect.width) * 1000;
      } else {
        targetX.current = null;
      }
    };

    const handleMouseLeave = () => {
      targetX.current = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleMouseLeave);
    heroRef.current.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseLeave);
      if (heroRef.current) heroRef.current.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [heroRef, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      // Static continuous wave for accessibility
      const points = [];
      for (let i = 0; i <= 100; i++) {
        const x = (i / 100) * 1000;
        const wave1 = Math.sin(x * 0.005) * 15;
        const wave2 = Math.sin(x * 0.01) * 8;
        points.push({ x, y: 50 + wave1 + wave2 });
      }
      if (pathRef.current) pathRef.current.setAttribute('d', catmullRom2bezier(points));
      return;
    }

    let animationFrameId: number;
    let lastTime = 0;
    
    const fps = 30;
    const interval = 1000 / fps;
    const numPoints = 80; // Capped for performance
    const svgWidth = 1000;
    const dx = svgWidth / (numPoints - 1);

    const render = (time: number) => {
      animationFrameId = requestAnimationFrame(render);
      
      if (time - lastTime < interval) return;
      lastTime = time;

      const t = time * 0.001; // seconds

      // Smooth interpolation for cursor state
      if (targetX.current !== null) {
        if (mouseX.current === null) mouseX.current = targetX.current;
        mouseX.current += (targetX.current - mouseX.current) * 0.1;
        cursorAmp.current += (1 - cursorAmp.current) * 0.1;
      } else {
        cursorAmp.current += (0 - cursorAmp.current) * 0.05;
      }

      const points = [];
      for (let i = 0; i < numPoints; i++) {
        const x = i * dx;

        // Layer 1: Ambient Idle (sum of sines)
        const wave1 = Math.sin(x * 0.004 + t * 0.6) * 12;
        const wave2 = Math.sin(x * 0.007 - t * 0.4) * 6;
        let yOffset = wave1 + wave2;

        // Layer 2: Cursor Reactive Ripple
        if (cursorAmp.current > 0.01 && mouseX.current !== null) {
          const dist = Math.abs(x - mouseX.current);
          const radius = 250; 
          if (dist < radius) {
            const falloff = 0.5 * (1 + Math.cos(Math.PI * dist / radius));
            const cursorWave = Math.sin(x * 0.02 + t * 6) * 25 * falloff * cursorAmp.current;
            yOffset += cursorWave;
          }
        }

        points.push({ x, y: 50 + yOffset });
      }

      if (pathRef.current) {
        pathRef.current.setAttribute('d', catmullRom2bezier(points));
      }
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [prefersReducedMotion]);

  return (
    <div className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none mix-blend-screen overflow-hidden">
      <svg 
        viewBox="0 0 1000 100" 
        className="w-full h-auto min-h-[50dvh] stroke-accent fill-none stroke-[0.75]"
        preserveAspectRatio="none"
      >
        <path ref={pathRef} />
      </svg>
    </div>
  );
}

export function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  return (
    <section ref={heroRef} id="hero" className="relative min-h-screen w-full flex flex-col justify-center items-center px-6 py-16 md:py-24 overflow-hidden">
      {/* 1. Ambient Light Sweep */}
      <motion.div
        className="absolute top-0 left-0 w-[200vw] h-[100dvh] pointer-events-none opacity-0"
        style={{
          background: 'radial-gradient(circle at 50% -20%, rgba(212, 160, 84, 0.15) 0%, rgba(13, 15, 18, 0) 60%)',
        }}
        initial={{ x: prefersReducedMotion ? '0%' : '-50%', opacity: 0 }}
        animate={{ x: '0%', opacity: [0, 1, 0.6] }}
        transition={{ duration: 4, ease: "easeOut" }}
      />

      {/* 2. Generative Oscilloscope Waveform */}
      <GenerativeWaveform heroRef={heroRef} />

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <h1 className="text-5xl md:text-8xl font-serif text-white mb-6 tracking-tight">
          <ScoreboardText text="SHAWN MICHAEL SEAMAN" delay={1} />
        </h1>

        <motion.p 
          className="font-mono text-sm md:text-base max-w-2xl text-gray-400 tracking-wider uppercase"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 2.5 }}
        >
          Full-Stack Developer <span className="text-accent mx-2">•</span> plays fast, builds clean
        </motion.p>
      </div>

      {/* Scroll Cue */}
      <ScrollCue />
    </section>
  );
}

function ScrollCue() {
  const prefersReducedMotion = useReducedMotion();
  const { playNote, isMuted } = useAudio();
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    document.getElementById('bio')?.scrollIntoView({ behavior: 'smooth' });
    if (!isMuted && typeof playNote === 'function') {
      playNote('G2', '8n');
    }
  };

  return (
    <button 
      className="absolute bottom-0 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-pointer group pb-0 outline-none focus-visible:outline-accent rounded"
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      aria-label="Scroll to next section"
    >
      <div className="flex flex-col items-center gap-4 relative">
        <motion.div 
          className="flex items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 4 }}
        >
          {/* Cue Light */}
          <motion.div
            className="w-2 h-2 rounded-full bg-accent"
            animate={
              prefersReducedMotion 
                ? { opacity: 0.8, scale: 1 } 
                : isHovered 
                  ? { opacity: 1, scale: 1.2, filter: 'drop-shadow(0 0 6px rgba(212,160,84,0.9))' }
                  : { opacity: [0.3, 0.8, 0.3], scale: [0.95, 1.05, 0.95], filter: 'drop-shadow(0 0 2px rgba(212,160,84,0.4))' }
            }
            transition={
              prefersReducedMotion || isHovered
                ? { duration: 0.3 }
                : { duration: 3, repeat: Infinity, ease: "easeInOut" }
            }
          />

          {/* Audio Meter */}
          <div className="flex items-end gap-[3px] h-4">
            {[0, 1, 2].map((i) => {
               const heights = [8, 14, 10];
               return (
                 <motion.div 
                   key={i}
                   className="w-[3px] bg-gray-500 group-hover:bg-accent rounded-sm origin-bottom transition-colors duration-300"
                   style={{ height: heights[i] }}
                   animate={
                     prefersReducedMotion
                       ? { scaleY: 1 }
                       : isHovered
                         ? { scaleY: [1, 1.4, 0.8, 1] }
                         : { scaleY: [1, 1.15, 1] }
                   }
                   transition={
                     prefersReducedMotion
                       ? { duration: 0 }
                       : isHovered
                         ? { duration: 0.5, times: [0, 0.3, 0.6, 1], delay: i * 0.08 }
                         : { duration: 2.5, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }
                   }
                 />
               );
            })}
          </div>
        </motion.div>

        {/* Trace Line */}
        <div className="h-16 w-[1px] relative overflow-hidden mt-2">
           <div className="absolute inset-0 bg-base-700/50" />
           <motion.div 
             className="absolute top-0 left-0 w-full bg-accent"
             initial={{ height: 0, opacity: 0 }}
             animate={
               prefersReducedMotion 
                 ? { height: 0, opacity: 0 }
                 : isHovered 
                   ? { height: '100%', opacity: 1 }
                   : { height: 0, opacity: 0 }
             }
             transition={{ duration: 0.5, ease: "circOut" }}
           />
        </div>
      </div>
    </button>
  );
}
