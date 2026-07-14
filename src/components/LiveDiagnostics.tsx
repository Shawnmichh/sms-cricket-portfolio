import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Activity, X } from 'lucide-react';
import { useSection } from '../contexts/SectionContext';
import { useAudio } from '../contexts/AudioContext';

const MAX_SPARKLINE_POINTS = 40;

export function LiveDiagnostics() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [scrollDepth, setScrollDepth] = useState(0);
  const [sparklineData, setSparklineData] = useState<number[]>([]);
  
  const { activeSection } = useSection();
  const { isMuted } = useAudio();
  const prefersReducedMotion = useReducedMotion();
  const sparklineRef = useRef<number[]>([]);

  // Session Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format MM:SS
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Scroll Listener
  useEffect(() => {
    let animationFrameId: number;
    let lastSparklineUpdate = performance.now();

    const handleScroll = () => {
      animationFrameId = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight = document.body.scrollHeight;
        const winHeight = window.innerHeight;
        const scrollPercent = docHeight > winHeight 
          ? Math.max(0, Math.min(100, (scrollTop / (docHeight - winHeight)) * 100))
          : 0;
          
        setScrollDepth(Math.round(scrollPercent));

        // Update sparkline at most once per second while scrolling
        const now = performance.now();
        if (now - lastSparklineUpdate > 1000) {
          lastSparklineUpdate = now;
          sparklineRef.current = [...sparklineRef.current.slice(-(MAX_SPARKLINE_POINTS - 1)), scrollPercent];
          setSparklineData([...sparklineRef.current]);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial read

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Render SVG Sparkline
  const renderSparkline = () => {
    if (sparklineData.length < 2) return null;
    const width = 100;
    const height = 30;
    const dx = width / (MAX_SPARKLINE_POINTS - 1);
    
    // Convert data to points: y is inverted because 0 depth = top = y:0 in SVG
    const points = sparklineData.map((val, i) => {
      const x = i * dx;
      const y = (val / 100) * height;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width="100%" height="30" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
        {/* Draw faint grid lines */}
        <line x1="0" y1="0" x2="100" y2="0" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="2,2" />
        <line x1="0" y1="15" x2="100" y2="15" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="2,2" />
        <line x1="0" y1="30" x2="100" y2="30" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" strokeDasharray="2,2" />
        
        <motion.polyline 
          points={points}
          fill="none"
          stroke="#d4a054" // accent color
          strokeWidth="1.5"
          initial={prefersReducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, ease: "linear" }}
        />
        {/* Blinking head dot */}
        {!prefersReducedMotion && sparklineData.length > 0 && (
          <circle 
            cx={(sparklineData.length - 1) * dx} 
            cy={(sparklineData[sparklineData.length - 1] / 100) * height} 
            r="2" 
            fill="#d4a054"
            className="animate-pulse"
          />
        )}
      </svg>
    );
  };

  const isExploring = scrollDepth >= 40;
  const statusLabel = isExploring ? "EXPLORING" : "NOMINAL";

  return (
    <div 
      className="fixed z-50 flex flex-col items-end pointer-events-none"
      style={{ right: 'max(1.5rem, env(safe-area-inset-right))', top: 'max(6rem, env(safe-area-inset-top))' }}
    >
      
      {/* ARIA Live Region for accessibility announcement */}
      <div aria-live="polite" className="sr-only">
        {isExpanded ? "Diagnostics panel expanded" : "Diagnostics panel collapsed"}
      </div>

      <AnimatePresence mode="wait">
        {!isExpanded ? (
          <motion.button
            key="collapsed"
            onClick={() => setIsExpanded(true)}
            className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 bg-base-900 border border-base-700 rounded-sm text-gray-400 hover:text-accent hover:border-accent transition-colors shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-4"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            tabIndex={0}
            aria-label="Open Live Diagnostics"
          >
            {!prefersReducedMotion && (
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping opacity-75" />
            )}
            <span className="font-mono text-[10px] tracking-widest uppercase">
              [+] Diagnostics
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="expanded"
            className="pointer-events-auto w-64 bg-[#0a0c0e]/95 backdrop-blur-md border border-base-700 rounded-sm shadow-2xl overflow-hidden"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onKeyDown={(e) => e.key === 'Escape' && setIsExpanded(false)}
          >
            {/* Header */}
            <div className="px-3 py-2 border-b border-base-700 bg-base-800/50 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 text-accent" />
                <span className="font-mono text-[10px] text-gray-300 tracking-widest uppercase">
                  Telemetry
                </span>
              </div>
              <button 
                onClick={() => setIsExpanded(false)}
                className="text-gray-500 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-2 rounded-sm"
                aria-label="Close Diagnostics"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            {/* Readouts */}
            <div className="p-4 flex flex-col gap-3 font-mono text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">UPTIME</span>
                <span className="text-accent">{formatTime(sessionTime)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">SECTION</span>
                <span className="text-white uppercase truncate ml-4 text-right">
                  {activeSection || 'START'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">DEPTH</span>
                <span className="text-white">{scrollDepth}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">AUDIO</span>
                <span className={isMuted ? 'text-gray-500' : 'text-accent'}>
                  {isMuted ? 'MUTED' : 'ACTIVE'}
                </span>
              </div>
              
              <div className="h-px w-full bg-base-700 my-1" />
              
              {/* Status Flourish */}
              <div className="flex justify-between items-center">
                <span className="text-gray-500">STATUS</span>
                <span className="text-accent transition-colors duration-500">
                  {statusLabel}
                </span>
              </div>

              {/* Sparkline Graph */}
              <div className="mt-2 w-full h-[30px] border border-base-700 bg-base-800/30 rounded-sm overflow-hidden relative">
                {renderSparkline()}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
