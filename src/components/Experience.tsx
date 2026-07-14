import { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, useInView } from 'framer-motion';
import { FlipReveal } from './FlipReveal';
import { useIsLowEndDevice } from '../hooks/useIsLowEndDevice';
import { useTicker } from '../contexts/TickerContext';

interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  date: string;
  isHighlight?: boolean; // Represents a "Boundary" or major career highlight
  keyStat: { value: number | string; label: string };
  commentary: string;
  bullets: string[];
  stack: string[];
}

const EXPERIENCES: ExperienceEntry[] = [
  {
    id: "e1",
    role: "Frontend Developer Intern",
    company: "iByteCodeTechnologies",
    date: "May 2025 — Jun 2025",
    isHighlight: true,
    keyStat: { value: "Agile", label: "Sprints" },
    commentary: "iByteCodeTechnologies: Interned as a Frontend Developer, building responsive React UI and integrating REST APIs.",
    bullets: [
      "Worked heavily with React.js to build out responsive interfaces, making sure components were actually reusable.",
      "Tied frontend views to Django REST APIs and got familiar with Agile workflows and version control in a team setting."
    ],
    stack: ["React", "Bootstrap", "REST API", "Git"]
  },
  {
    id: "e2",
    role: "B.E. Computer Science Engineering",
    company: "Sathyabama Institute of Science and Technology",
    date: "Aug 2023 — Present",
    keyStat: { value: "CS", label: "Major" },
    commentary: "Sathyabama Institute: Pursuing my B.E. in Computer Science Engineering in Chennai.",
    bullets: [
      "Currently a student in the B.E. Computer Science Engineering program.",
      "Spending my time outside of class building full-stack projects to solve real problems."
    ],
    stack: ["Computer Science", "Algorithms", "Data Structures"]
  }
];

const ScoreboardStat = ({ value, label }: { value: number | string; label: string }) => {
  const [count, setCount] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (prefersReducedMotion) return;

    if (isInView && typeof value === 'number') {
      const duration = 1500;
      const startTime = performance.now();
      
      const animateCount = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // easeOutQuart
        const easeOut = 1 - Math.pow(1 - progress, 4);
        setCount(Math.floor(easeOut * value));
        
        if (progress < 1) {
          requestAnimationFrame(animateCount);
        }
      };
      requestAnimationFrame(animateCount);
    }
  }, [isInView, value, prefersReducedMotion]);

  return (
    <div ref={ref} className="flex flex-col items-center justify-center bg-base-900 border border-base-700 rounded-sm p-3 min-w-[70px] shadow-inner">
      <span className="font-mono text-xl md:text-2xl text-accent font-bold leading-none mb-1">
        {typeof value === 'number' && !prefersReducedMotion ? count : value}
        {typeof value === 'number' && typeof count === 'number' && value > 0 && count === value && '+'}
      </span>
      <span className="font-mono text-[9px] text-gray-400 uppercase tracking-widest">
        {label}
      </span>
    </div>
  );
};

const TimelineEntry = ({ entry }: { entry: ExperienceEntry }) => {
  const prefersReducedMotion = useReducedMotion();
  const { pushTickerMessage } = useTicker();
  const ref = useRef(null);
  
  // Trigger when the element is solidly in the middle of the viewport
  const isInView = useInView(ref, { margin: "-40% 0px -40% 0px" });

  useEffect(() => {
    if (isInView) {
      pushTickerMessage(entry.commentary);
    }
  }, [isInView, entry.commentary, pushTickerMessage]);

  return (
    <motion.div 
      ref={ref}
      onMouseEnter={() => pushTickerMessage(entry.commentary)}
      className="relative pl-12 md:pl-16 py-8 group"
      initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      {/* Timeline Marker */}
      <div className="absolute left-[-5px] top-10 flex items-center justify-center">
        {entry.isHighlight ? (
          <div className="relative flex items-center justify-center">
            {/* "Boundary" Highlight Marker */}
            <span className="absolute w-6 h-6 rounded-full bg-accent/20 animate-ping" />
            <span className="relative w-3 h-3 rounded-full bg-accent border-2 border-base-900" />
          </div>
        ) : (
          <span className="w-2.5 h-2.5 rounded-full bg-gray-600 border-2 border-base-900 group-hover:bg-gray-400 transition-colors" />
        )}
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between mb-6 gap-6">
        <div>
          <h3 className="font-serif text-2xl text-white">
            {entry.role}
          </h3>
          <div className="font-sans text-lg text-accent mt-1 flex items-center">
            {entry.company}
          </div>
          <div className="font-mono text-sm tracking-widest text-gray-400 uppercase mt-2 md:hidden">
            {entry.date}
          </div>
        </div>
        
        <div className="flex items-center gap-6 shrink-0">
          <div className="hidden md:block font-mono text-sm tracking-widest text-gray-400 uppercase mt-1">
            {entry.date}
          </div>
          <ScoreboardStat value={entry.keyStat.value} label={entry.keyStat.label} />
        </div>
      </div>

      <ul className="space-y-3 mb-6 max-w-3xl">
        {entry.bullets.map((bullet, i) => (
          <li key={i} className="font-sans text-gray-300 leading-relaxed flex items-start">
            <span className="text-accent/50 mr-3 mt-1.5 text-xs">▹</span>
            {bullet}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        {entry.stack.map(tech => (
          <span key={tech} className="text-[11px] font-mono bg-base-800 text-gray-400 px-2 py-1 border border-base-700/50 rounded-sm uppercase">
            {tech}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

export function Experience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isLowEndDevice = useIsLowEndDevice();
  
  // Track scroll progress within this specific section for the timeline line fill
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"]
  });

  // Calculate "runs" (years of experience) based on scroll progress (0 to 8 years)
  const runsCount = useTransform(scrollYProgress, [0, 1], [0, 8]);

  return (
    <section id="experience" className="min-h-screen w-full flex flex-col justify-center items-center px-6 py-16 md:py-24 border-b border-base-700/50 bg-[#0d0f12]">
      <div className="w-full max-w-4xl mx-auto" ref={containerRef}>
        
        <FlipReveal direction="right">
          <div className="flex flex-col md:flex-row gap-4 md:items-end border-b border-base-700 pb-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-serif text-white tracking-tight uppercase">
              The Innings
            </h2>
            <div className="font-mono text-sm text-gray-400 tracking-widest uppercase md:ml-auto flex items-center gap-4">
              Career Timeline
              {/* Animated Scoreboard Readout based on scroll */}
              <div className="flex items-center gap-2 bg-base-900 border border-base-700 px-3 py-2 rounded-sm shadow-inner">
                <span className="text-[10px] text-gray-400">YRS</span>
                <motion.span className="text-accent font-bold font-mono text-lg leading-none">
                  {/* We use a motion value formatting trick to render the number without decimals */}
                  {prefersReducedMotion ? "8" : isLowEndDevice ? "8" : useTransform(runsCount, (latest) => Math.floor(latest))}
                </motion.span>
              </div>
            </div>
          </div>
        </FlipReveal>

        <div className="relative">
          {/* Background Timeline Line (Empty) */}
          <div className="absolute left-0 top-12 bottom-12 w-0.5 bg-base-700/50 rounded-full" />
          
          {/* Foreground Animated Timeline Line (Fill) */}
          <motion.div 
            className="absolute left-0 top-12 bottom-12 w-0.5 bg-accent origin-top rounded-full shadow-[0_0_8px_rgba(212,160,84,0.5)]"
            style={{ scaleY: (prefersReducedMotion || isLowEndDevice) ? 1 : scrollYProgress }}
          />

          <div className="flex flex-col gap-8 relative z-10">
            {EXPERIENCES.map((entry) => (
              <TimelineEntry key={entry.id} entry={entry} />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
