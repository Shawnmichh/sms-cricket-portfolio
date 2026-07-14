import { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useVelocity, useTransform, useReducedMotion, useAnimation } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useAudio } from '../contexts/AudioContext';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice';

export function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const isTouchDevice = useIsTouchDevice();
  const { getMeterValue, isMuted } = useAudio();
  const prefersReducedMotion = useReducedMotion();

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth following
  const springConfig = { stiffness: 400, damping: 25 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  // Tilt based on X velocity
  const xVelocity = useVelocity(springX);
  const tilt = useTransform(xVelocity, [-1000, 0, 1000], [-25, 0, 25]);

  // Imperative animation controls for the pulse
  const pulseControls = useAnimation();
  const lastMeterValueRef = useRef(-Infinity);
  const lastPulseTimeRef = useRef(0);
  const PULSE_COOLDOWN = 300;
  const THRESHOLD = -40; // dB

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === 'a' ||
        target.tagName.toLowerCase() === 'button' ||
        target.closest('a') ||
        target.closest('button') ||
        target.style.cursor === 'pointer'
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, [mouseX, mouseY]);

  // Audio Reactivity Loop
  useEffect(() => {
    if (prefersReducedMotion || isMuted || isTouchDevice) return;

    let frameId: number;
    const loop = () => {
      const currentVal = getMeterValue();
      const prevVal = lastMeterValueRef.current;

      // Rising edge detection
      if (prevVal <= THRESHOLD && currentVal > THRESHOLD) {
        const now = performance.now();
        if (now - lastPulseTimeRef.current > PULSE_COOLDOWN) {
          lastPulseTimeRef.current = now;
          
          // Map amplitude (-40 to 0) to scale (1.5 to 3)
          const clampedVal = Math.max(THRESHOLD, Math.min(0, currentVal));
          const normalized = (clampedVal - THRESHOLD) / Math.abs(THRESHOLD); // 0 to 1
          const scale = 1.5 + (normalized * 1.5); 
          
          // Fire pulse
          pulseControls.set({ scale: 1, opacity: 0.6 });
          pulseControls.start({
            scale,
            opacity: 0,
            transition: { duration: 0.5, ease: "easeOut" }
          });
        }
      }
      lastMeterValueRef.current = currentVal;
      frameId = requestAnimationFrame(loop);
    };
    
    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [prefersReducedMotion, isMuted, getMeterValue, pulseControls, isTouchDevice]);

  if (isTouchDevice) return null;

  // Use raw motion values if reduced motion is preferred
  const activeX = prefersReducedMotion ? mouseX : springX;
  const activeY = prefersReducedMotion ? mouseY : springY;
  const activeRotate = prefersReducedMotion ? 0 : tilt;

  return createPortal(
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 99999 }}>
      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center"
        style={{
          x: activeX,
          y: activeY,
          rotate: activeRotate
        }}
        animate={{
          scale: isHovering ? 1.2 : 1,
        }}
        transition={{ duration: 0.15 }}
      >
        <div className="absolute -top-6 -left-3 flex items-center justify-center w-6 h-6">
          {/* The Audio Pulse Ring */}
          {!prefersReducedMotion && (
            <motion.div 
              className="absolute inset-0 rounded-full bg-accent pointer-events-none"
              animate={pulseControls}
              initial={{ opacity: 0, scale: 1 }}
            />
          )}
          
          {/* Plectrum SVG Shape */}
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            className="text-accent drop-shadow-md relative z-10"
          >
            {/* A smooth plectrum pointing downwards */}
            <path 
              fill="currentColor" 
              d="M12 24 C24 14 22 0 12 0 C2 0 0 14 12 24 Z" 
            />
          </svg>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
