import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useMotionValueEvent, animate, useTransform, useMotionTemplate } from 'framer-motion';
import { useIsTouchDevice } from '../hooks/useIsTouchDevice';
import { FlipReveal } from './FlipReveal';
import { ExternalLink, Code2, BookOpen, ChevronLeft, ChevronRight, X, Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../contexts/AudioContext';
import * as Tone from 'tone';

interface Project {
  id: string;
  title: string;
  tagline: string;
  status: 'Now Showing' | 'Coming Soon';
  tags: string[]; // Front-facing genre style tags
  description: string;
  role: string;
  stack: string[];
  links: { demo?: string; github?: string; caseStudy?: string };
}

const PROJECTS: Project[] = [
  {
    id: "p1",
    title: "Outora",
    tagline: "AI trip planner that checks the weather",
    status: "Now Showing",
    tags: ["TravelTech", "AI", "React"],
    description: "I wanted a trip planner that actually looks at the forecast before telling you to visit a park. Outora builds a full-day itinerary based on your budget, vibe, and food preferences, complete with an interactive map, accounts, and trip sharing.",
    role: "I handled the full stack: building the React UI, wiring up the Django REST backend, and tying multiple APIs together.",
    stack: ["React 19", "Vite", "Tailwind CSS", "Django REST", "PostgreSQL", "Google Maps API"],
    links: { demo: "PLACEHOLDER_OUTORA_URL" }
  },
  {
    id: "p2",
    title: "NaMy Portfolios",
    tagline: "Investment and subscription tracking dashboard",
    status: "Now Showing",
    tags: ["FinTech", "Dashboard", "Django"],
    description: "A portfolio tracker I built to monitor investments and subscriptions in one place. It handles real-time updates and includes a one-click export to Excel, so you get actual spreadsheets instead of just looking at web graphs.",
    role: "I designed the database schema, wrote the Django REST APIs, and built the React frontend.",
    stack: ["React.js", "Django", "SQLite", "Axios", "Pandas", "OpenPyXL"],
    links: { caseStudy: "#namy" }
  },
  {
    id: "p3",
    title: "Avaris",
    tagline: "Environmental monitor & food allergen detector",
    status: "Coming Soon",
    tags: ["IoT", "AI/ML", "Hardware"],
    description: "A hardware-meets-software project using two microcontrollers to monitor air quality and scan for food allergens using image analysis. It runs local ML pipelines to spot anomalies before they become a problem.",
    role: "I wrote the C++ firmware for the ESP32 boards, built the Python FastAPI backend, and put together the React dashboard.",
    stack: ["React.js", "FastAPI", "Python", "ESP32", "Arduino", "ML Models"],
    links: { caseStudy: "#avaris" }
  }
];

const CountdownOverlay = ({ onShowModal, onComplete, onSkip, prefersReducedMotion }: { onShowModal: () => void, onComplete: () => void, onSkip: () => void, prefersReducedMotion: boolean }) => {
  const [stage, setStage] = useState<'counting' | 'curtains'>(prefersReducedMotion ? 'curtains' : 'counting');
  const [count, setCount] = useState(3);
  
  useEffect(() => {
    if (prefersReducedMotion) {
      onShowModal();
      setTimeout(() => onComplete(), 50);
      return;
    }

    let c = 3;
    const int = setInterval(() => {
      c--;
      if (c > 0) setCount(c);
      else {
        clearInterval(int);
        setStage('curtains');
        onShowModal();
        setTimeout(() => {
          onComplete();
        }, 600); // Wait for curtains to open
      }
    }, 266);
    return () => clearInterval(int);
  }, [onShowModal, onComplete, prefersReducedMotion]);

  const handleSkip = () => {
    onSkip();
  };

  return (
    <div 
      className="absolute inset-0 z-[250] pointer-events-auto cursor-pointer overflow-hidden flex"
      onClick={handleSkip}
      aria-label="Skip countdown"
    >
      {/* Cinematic Curtains */}
      <motion.div 
        className="w-1/2 h-full bg-gradient-to-r from-[#050608] to-base-900 border-r border-base-700 origin-left z-0"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: stage === 'curtains' ? 0 : 1 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      />
      <motion.div 
        className="w-1/2 h-full bg-gradient-to-l from-[#050608] to-base-900 border-l border-base-700 origin-right z-0"
        initial={{ scaleX: 1 }}
        animate={{ scaleX: stage === 'curtains' ? 0 : 1 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
      />

      <AnimatePresence>
        {stage === 'counting' && (
          <motion.div 
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-32 h-32 rounded-full border border-base-700 bg-base-900/80 backdrop-blur-sm pointer-events-none z-10 shadow-2xl"
          >
            <svg className="absolute inset-0 w-full h-full text-accent opacity-80" viewBox="0 0 100 100">
              <motion.circle 
                cx="50" cy="50" r="48"
                fill="transparent"
                strokeWidth="2"
                stroke="currentColor"
                initial={{ strokeDasharray: 302, strokeDashoffset: 302 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.8, ease: "linear" }}
              />
            </svg>

            <style>{`
              @keyframes scratch {
                0%, 100% { opacity: 1; transform: translateX(0); }
                10% { opacity: 0.8; transform: translateX(-1px); }
                30% { opacity: 0.9; transform: translateX(1px); }
                50% { opacity: 0.7; transform: translateX(0); }
                70% { opacity: 0.9; transform: translateX(1px); }
                90% { opacity: 0.8; transform: translateX(-1px); }
              }
            `}</style>
            <div className="font-serif text-5xl text-accent relative font-bold" style={{ animation: 'scratch 0.2s infinite' }}>
              {count}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ProjectFrame = ({ 
  project, 
  index, 
  triggerOpen, 
  handleFocus, 
  prefersReducedMotion 
}: { 
  project: Project, 
  index: number, 
  triggerOpen: (id: string, e?: React.MouseEvent | React.KeyboardEvent) => void, 
  handleFocus: (i: number, e: React.FocusEvent) => void, 
  prefersReducedMotion: boolean 
}) => {
  const isTouchDevice = useIsTouchDevice();
  const [isHovered, setIsHovered] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (isHovered && !prefersReducedMotion && !isTouchDevice) {
      const timer = setTimeout(() => setShowPreview(true), 600);
      return () => {
        clearTimeout(timer);
        setShowPreview(false);
      };
    } else {
      setShowPreview(false);
    }
  }, [isHovered, prefersReducedMotion]);

  return (
    <motion.div 
      className="shrink-0 w-[80vw] md:w-[60vw] lg:w-[45vw] frame-flicker focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-4 rounded-lg flex flex-col relative z-20 group"
      onClick={(e) => triggerOpen(project.id, e)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerOpen(project.id, e);
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={(e) => { setIsHovered(true); handleFocus(index, e); }}
      onBlur={() => setIsHovered(false)}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${project.title}`}
      whileHover={prefersReducedMotion ? {} : { scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      {/* Top Sprockets & Frame Number + Laurel Wreath */}
      <div className="flex justify-between items-end mb-2 w-full">
        <div className="flex flex-col">
          <div className="font-mono text-[10px] text-gray-500 tracking-widest flex items-center gap-2">
            FRAME 0{index + 1}
            <div className="flex items-center gap-1.5 opacity-80">
              <svg className="w-3.5 h-3.5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M4 19C4 19 3 9 12 4C21 9 20 19 20 19" strokeLinecap="round" />
                <path d="M12 4V7" strokeLinecap="round" />
                <path d="M7 13.5C7.5 12 6.5 11 5 12C5 13 6 14 7 13.5Z" />
                <path d="M17 13.5C16.5 12 17.5 11 19 12C19 13 18 14 17 13.5Z" />
                <path d="M9 9C9.5 7.5 8.5 6.5 7 7.5C7 8.5 8 9.5 9 9Z" />
                <path d="M15 9C14.5 7.5 15.5 6.5 17 7.5C17 8.5 16 9.5 15 9Z" />
              </svg>
              <span className="text-[8px] text-gray-500 uppercase tracking-widest leading-none mt-px hidden sm:block">
                Official Selection — 2025
              </span>
            </div>
          </div>
        </div>
        <div className="h-3 grow ml-4 bg-[radial-gradient(circle,rgba(255,255,255,0.1)_2px,transparent_3px)] [background-size:16px_12px]" />
      </div>
      
      <motion.div 
        className="w-full aspect-video bg-base-900 border border-base-700 rounded-lg relative overflow-hidden flex flex-col justify-between p-6 md:p-8"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-base-800 to-base-900 z-0 pointer-events-none" />
        
        {/* Ken Burns Dwell Pan/Zoom */}
        <motion.div 
          className="absolute inset-0 bg-gradient-to-tr from-accent/5 to-transparent z-0 pointer-events-none origin-center"
          initial={{ scale: 1, x: 0 }}
          animate={showPreview ? { scale: 1.05, x: 5 } : { scale: 1, x: 0 }}
          transition={{ duration: 4, ease: "linear" }}
        />

        {/* Ken Burns Dwell Tagline Overlay */}
        <AnimatePresence>
          {showPreview && (
            <motion.div 
              className="absolute inset-0 bg-[#0a0c0e]/80 z-[5] pointer-events-none flex flex-col items-center justify-center p-8 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <p className="font-serif text-2xl text-accent text-center leading-tight">
                {project.tagline}
              </p>
              <div className="mt-4 w-12 h-[1px] bg-accent/50" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="poster-overlay absolute inset-0 bg-accent z-10 pointer-events-none opacity-0 mix-blend-overlay" />
        
        <motion.div className="relative z-20 flex justify-between items-center border-b border-base-700/50 pb-4">
          <span className={`font-mono text-xs uppercase tracking-widest ${project.status === 'Coming Soon' ? 'text-gray-400' : 'text-accent'}`}>
            {project.status}
          </span>
        </motion.div>

        <div className="relative z-20 mt-auto pointer-events-none">
          <motion.h3 className="font-serif text-3xl md:text-4xl text-white mb-2 leading-tight">
            {project.title}
          </motion.h3>
          <motion.p className={`font-sans text-sm md:text-base transition-colors duration-300 ${showPreview ? 'text-transparent' : 'text-gray-400'}`}>
            {project.tagline}
          </motion.p>
        </div>
      </motion.div>

      {/* Bottom Sprockets & Genres */}
      <div className="flex justify-between items-start mt-2 w-full">
        <div className="h-3 grow mr-4 bg-[radial-gradient(circle,rgba(255,255,255,0.1)_2px,transparent_3px)] [background-size:16px_12px]" />
      </div>
      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex flex-wrap gap-2 justify-center items-center pointer-events-none">
          {project.tags.map(tag => (
            <span key={tag} className="text-[10px] font-mono tracking-wider uppercase bg-base-800 text-gray-400 px-2 py-1 rounded-sm border border-base-700 transition-colors">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export function Projects() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [transitioningTo, setTransitioningTo] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const prefersReducedMotion = useReducedMotion();
  const { playNote, isMuted } = useAudio();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isTouchDevice = useIsTouchDevice();

  // House Lights Down spotlight tracking
  const [isMouseUser, setIsMouseUser] = useState(false);
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const spotlightBackground = useMotionTemplate`radial-gradient(circle 600px at ${spotX}px ${spotY}px, rgba(212,160,84,0.12), transparent 70%)`;
  
  useEffect(() => {
    const handleMouseMove = () => setIsMouseUser(true);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        setIsMouseUser(false);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSpotlightMove = (e: React.PointerEvent) => {
    if (!isMouseUser || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    spotX.set(e.clientX - rect.left);
    spotY.set(e.clientY - rect.top);
  };

  // Ambient Room Tone
  const [isAmbientMuted, setIsAmbientMuted] = useState(false);
  const volumeRef = useRef<Tone.Volume | null>(null);

  useEffect(() => {
    if (!selectedId) return;

    const vol = new Tone.Volume(-Infinity).toDestination();
    const filter = new Tone.Filter(300, "lowpass").connect(vol);
    const noise = new Tone.Noise({ type: 'brown', volume: -10 }).connect(filter);
    
    if (Tone.context.state === 'running') {
      noise.start();
    }
    volumeRef.current = vol;

    return () => {
       vol.volume.rampTo(-Infinity, 0.5);
       setTimeout(() => {
         noise.stop();
         noise.dispose();
         filter.dispose();
         vol.dispose();
         volumeRef.current = null;
       }, 550);
    };
  }, [selectedId]);

  useEffect(() => {
    if (volumeRef.current) {
      if (!isMuted && !isAmbientMuted) {
        // -30dB is extremely quiet, heavily attenuated room hum
        volumeRef.current.volume.rampTo(-30, 1.5);
      } else {
        volumeRef.current.volume.rampTo(-Infinity, 0.5);
      }
    }
  }, [isMuted, isAmbientMuted, selectedId]);

  // Single truth for filmstrip offset
  const trackRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const x = useMotionValue(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastPlayedIndex = useRef(0);

  useEffect(() => {
    const updateWidth = () => {
       if (trackRef.current && trackRef.current.firstChild) {
          const w = (trackRef.current.firstChild as HTMLElement).offsetWidth;
          setFrameWidth(w + 32); // 32px is the gap-8
       }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const snapPoints = PROJECTS.map((_, i) => -i * frameWidth);
  const maxDrag = Math.min(...snapPoints) || 0;

  useMotionValueEvent(x, "change", (latest) => {
     if (frameWidth === 0) return;
     const nearest = Math.round(latest / -frameWidth);
     const clamped = Math.max(0, Math.min(nearest, PROJECTS.length - 1));
     
     if (clamped !== lastPlayedIndex.current) {
        lastPlayedIndex.current = clamped;
        setActiveIndex(clamped);
        playNote('C2', '32n');
     }
  });

  const scrollBy = (direction: 'left' | 'right') => {
     const next = direction === 'left' ? activeIndex - 1 : activeIndex + 1;
     const clamped = Math.max(0, Math.min(next, PROJECTS.length - 1));
     animate(x, -clamped * frameWidth, { type: 'spring', stiffness: 300, damping: 30 });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
     if (e.key === 'ArrowRight') {
       e.preventDefault();
       scrollBy('right');
     } else if (e.key === 'ArrowLeft') {
       e.preventDefault();
       scrollBy('left');
     }
  };

  // Modality tracking for focus-snap bailout
  const lastInteraction = useRef<'keyboard' | 'pointer'>('pointer');
  useEffect(() => {
    const setPointer = () => { lastInteraction.current = 'pointer'; };
    const setKeyboard = () => { lastInteraction.current = 'keyboard'; };
    window.addEventListener('pointerdown', setPointer, true);
    window.addEventListener('keydown', setKeyboard, true);
    return () => {
      window.removeEventListener('pointerdown', setPointer, true);
      window.removeEventListener('keydown', setKeyboard, true);
    };
  }, []);

  const handleFocus = (index: number, e: React.FocusEvent) => {
     const isFocusVisible = (e.target as HTMLElement).matches(':focus-visible');
     if (lastInteraction.current === 'pointer' && !isFocusVisible) return;
     animate(x, -index * frameWidth, { type: 'spring', stiffness: 300, damping: 30 });
  };

  // Framer Motion useTransform requires strictly increasing input arrays. 
  // Since maxDrag is negative, [0, maxDrag] crashes the app. We invert it to [maxDrag, 0].
  const safeMaxDrag = maxDrag < 0 ? maxDrag : -1;
  const spoolRotate = useTransform(x, [safeMaxDrag, 0], [360, 0]);

  const triggerOpen = (id: string, e?: React.MouseEvent | React.KeyboardEvent) => {
    const isKeyboard = e && 'detail' in e && e.detail === 0;
    const isKeyDown = e && e.type === 'keydown';
    
    if (prefersReducedMotion || isKeyboard || isKeyDown) {
      setSelectedId(id);
      return;
    }
    setLiveAnnouncement("Loading project preview...");
    setTransitioningTo(id);
  };
  
  const finishCountdown = () => {
    if (transitioningTo) {
      setSelectedId(transitioningTo);
      setTransitioningTo(null);
      setLiveAnnouncement("");
    }
  };

  const handleSkipCountdown = () => {
    if (transitioningTo) {
      setSelectedId(transitioningTo);
      setTransitioningTo(null);
      setLiveAnnouncement("");
    }
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (transitioningTo) handleSkipCountdown();
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    if (selectedId || transitioningTo) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';

    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedId, transitioningTo]);

  // Focus management when screening room opens
  useEffect(() => {
    if (selectedId && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [selectedId]);

  const selectedProject = PROJECTS.find(p => p.id === selectedId);

  return (
    <section 
      id="projects" 
      onPointerMove={handleSpotlightMove}
      className="min-h-screen w-full flex flex-col justify-center py-16 md:py-24 border-b border-base-700/50 bg-[#0a0c0e] relative overflow-hidden"
    >
      {/* House Lights Down - Spotlight Overlay */}
      {(!isMouseUser || prefersReducedMotion || isTouchDevice) ? (
        <div className="absolute inset-0 z-10 pointer-events-none mix-blend-screen bg-[radial-gradient(circle_800px_at_50%_50%,rgba(212,160,84,0.06),transparent_70%)]" />
      ) : (
        <motion.div 
          className="absolute inset-0 z-10 pointer-events-none mix-blend-screen"
          style={{
            background: spotlightBackground
          }}
        />
      )}

      {/* Persistent Aria-Live Region */}
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="w-full max-w-7xl mx-auto px-6 mb-12 relative z-20 pointer-events-none">
        <FlipReveal direction="up">
          <div className="flex flex-col md:flex-row gap-4 md:items-end border-b border-base-700 pb-4">
            <h2 className="text-4xl md:text-5xl font-serif text-white tracking-tight uppercase">
              Premiere Reel
            </h2>
            <div className="font-mono text-sm text-accent tracking-widest uppercase md:ml-auto flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Featured Works
            </div>
          </div>
        </FlipReveal>
      </div>

      {/* Filmstrip Container */}
      <div className="relative w-full group/reel">
        
        {/* Countdown Overlay spanning entire reel section */}
        {transitioningTo && (
          <CountdownOverlay 
            onShowModal={() => setSelectedId(transitioningTo)}
            onComplete={finishCountdown} 
            onSkip={handleSkipCountdown}
            prefersReducedMotion={prefersReducedMotion || false}
          />
        )}

        {/* Left Arrow */}
        <div className={`absolute left-0 top-0 bottom-0 w-24 md:w-48 bg-gradient-to-r from-[#0a0c0e] to-transparent z-30 pointer-events-none transition-opacity duration-300 ${activeIndex > 0 ? 'opacity-100' : 'opacity-0'}`} />
        <button 
          onClick={() => scrollBy('left')}
          disabled={activeIndex === 0}
          className={`absolute left-4 top-1/2 -translate-y-1/2 z-40 p-3 bg-base-900 border border-base-700 rounded-full text-white hover:text-accent hover:border-accent transition-all ${activeIndex > 0 ? 'opacity-0 group-hover/reel:opacity-100 pointer-events-auto shadow-xl' : 'opacity-0 pointer-events-none'}`}
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Right Arrow */}
        <div className={`absolute right-0 top-0 bottom-0 w-24 md:w-48 bg-gradient-to-l from-[#0a0c0e] to-transparent z-30 pointer-events-none transition-opacity duration-300 ${activeIndex < PROJECTS.length - 1 ? 'opacity-100' : 'opacity-0'}`} />
        <button 
          onClick={() => scrollBy('right')}
          disabled={activeIndex === PROJECTS.length - 1}
          className={`absolute right-4 top-1/2 -translate-y-1/2 z-40 p-3 bg-base-900 border border-base-700 rounded-full text-white hover:text-accent hover:border-accent transition-all ${activeIndex < PROJECTS.length - 1 ? 'opacity-0 group-hover/reel:opacity-100 pointer-events-auto shadow-xl' : 'opacity-0 pointer-events-none'}`}
          aria-label="Scroll right"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        <style>{`
          @keyframes hoverFlicker {
            0%, 100% { opacity: 0; filter: sepia(0); }
            10% { opacity: 0.1; filter: sepia(0.2) brightness(1.1); }
            50% { opacity: 0.05; filter: sepia(0.1); }
            90% { opacity: 0.15; filter: sepia(0.3) brightness(1.2); }
          }
          .frame-flicker:hover .poster-overlay {
            animation: hoverFlicker 0.3s infinite;
          }
        `}</style>

        {/* The Scrollable Track using Unified MotionValue x */}
        <div 
          className="overflow-hidden w-full px-[10vw] md:px-[20vw] py-4 relative z-20 pointer-events-auto"
          onKeyDown={handleKeyDown}
        >
          <motion.div 
            ref={trackRef}
            drag="x"
            dragConstraints={{ left: maxDrag, right: 0 }}
            dragElastic={0.05}
            dragTransition={{ 
              power: 0.2, 
              timeConstant: 200,
              modifyTarget: (target) => { 
                const snap = Math.round(target / -frameWidth) * -frameWidth; 
                return Math.max(maxDrag, Math.min(0, snap)); 
              } 
            }}
            style={{ x, touchAction: 'pan-y' }}
            className="flex gap-8 cursor-grab active:cursor-grabbing w-max"
          >
            {PROJECTS.map((project, index) => (
              <ProjectFrame 
                key={project.id} 
                project={project} 
                index={index} 
                triggerOpen={triggerOpen} 
                handleFocus={handleFocus}
                prefersReducedMotion={prefersReducedMotion || false} 
              />
            ))}
          </motion.div>
        </div>

        {/* Reel Spool Progress Indicator */}
        <div className="flex justify-center mt-6 mb-2 pointer-events-none relative z-20">
          <motion.svg style={{ rotate: spoolRotate }} className="w-6 h-6 text-base-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
            <line x1="12" y1="2" x2="12" y2="9" />
            <line x1="12" y1="15" x2="12" y2="22" />
            <line x1="2" y1="12" x2="9" y2="12" />
            <line x1="15" y1="12" x2="22" y2="12" />
          </motion.svg>
        </div>

      </div>

      {/* Screening Room Modal */}
      <AnimatePresence>
        {selectedId && selectedProject && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-0 md:p-12 pointer-events-auto">
            {/* Dark Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedId(null)}
              className="absolute inset-0 bg-[#0a0c0e] z-0"
            />

            {/* Expanding Modal Container */}
            <motion.div 
              className="relative z-10 w-full h-full md:h-auto md:max-h-full md:rounded-xl bg-base-900 border-none md:border md:border-base-700 overflow-y-auto flex flex-col shadow-2xl"
              style={{ maxWidth: '1200px' }}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`project-title-${selectedProject.id}`}
            >
              <div className="absolute top-6 right-6 z-50 flex items-center gap-4">
                <button 
                  onClick={() => setIsAmbientMuted(!isAmbientMuted)}
                  className="p-2 bg-base-800 border border-base-700 rounded-full text-white hover:text-accent hover:border-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  aria-label={isAmbientMuted ? "Unmute room tone" : "Mute room tone"}
                >
                  {isAmbientMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <button 
                  ref={closeButtonRef}
                  onClick={() => setSelectedId(null)}
                  className="p-2 bg-base-800 border border-base-700 rounded-full text-white hover:text-accent hover:border-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col md:flex-row w-full h-full pt-16 md:pt-0">
                {/* Left Side: Poster Identity */}
                <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-center bg-gradient-to-br from-base-800 to-base-900 border-b md:border-b-0 md:border-r border-base-700">
                  <motion.div className="flex items-center gap-4 border-b border-base-700/50 pb-4 mb-8">
                    <span className="font-mono text-xs uppercase tracking-widest text-accent">
                      {selectedProject.status}
                    </span>
                    <span className="font-mono text-xs text-gray-400">STUB {selectedProject.id.toUpperCase()}</span>
                  </motion.div>
                  
                  <motion.h3 id={`project-title-${selectedProject.id}`} className="font-serif text-5xl md:text-6xl text-white mb-6 leading-tight">
                    {selectedProject.title}
                  </motion.h3>
                  
                  <motion.p className="font-sans text-lg text-gray-400">
                    {selectedProject.tagline}
                  </motion.p>
                </div>

                {/* Right Side: Case Study Details */}
                <motion.div 
                  className="w-full md:w-1/2 p-8 md:p-16 flex flex-col bg-base-900"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.3 }}
                >
                  <div className="flex-grow">
                    <h4 className="font-sans font-bold text-white text-xl mb-4">Synopsis</h4>
                    <p className="font-sans text-base text-gray-300 mb-8 leading-relaxed">
                      {selectedProject.description}
                    </p>

                    <h4 className="font-sans font-bold text-white text-xl mb-4">Director's Cut</h4>
                    <p className="font-sans text-base text-gray-300 mb-8 leading-relaxed">
                      {selectedProject.role}
                    </p>

                    <h4 className="font-sans font-bold text-white text-xl mb-4">Technical Stack</h4>
                    <div className="flex flex-wrap gap-2 mb-8">
                      {selectedProject.stack.map(tech => (
                        <span key={tech} className="text-[11px] font-mono uppercase bg-base-800 border border-base-700 text-gray-300 px-3 py-1.5 rounded-sm">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Links Footer */}
                  <div className="flex flex-wrap gap-6 pt-8 border-t border-base-700 mt-auto">
                    {selectedProject.links.demo && (
                      <a href={selectedProject.links.demo} className="flex items-center gap-2 text-sm font-mono text-white hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded-sm px-1">
                        <ExternalLink className="w-4 h-4" /> Live Demo
                      </a>
                    )}
                    {selectedProject.links.github && (
                      <a href={selectedProject.links.github} className="flex items-center gap-2 text-sm font-mono text-white hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded-sm px-1">
                        <Code2 className="w-4 h-4" /> Source Code
                      </a>
                    )}
                    {selectedProject.links.caseStudy && (
                      <a href={selectedProject.links.caseStudy} className="flex items-center gap-2 text-sm font-mono text-white hover:text-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded-sm px-1">
                        <BookOpen className="w-4 h-4" /> Code Walkthrough Available
                      </a>
                    )}
                  </div>
                </motion.div>
                
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
