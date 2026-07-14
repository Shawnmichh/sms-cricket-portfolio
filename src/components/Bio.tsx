import { useRef, useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, useMotionValue, useMotionValueEvent, MotionValue } from 'framer-motion';
import { ScoreboardText } from './ScoreboardText';
import { FlipReveal } from './FlipReveal';
import { useAudio } from '../contexts/AudioContext';
import { useIsLowEndDevice } from '../hooks/useIsLowEndDevice';

const TRACKS = [
  {
    id: 'track-01',
    number: '01',
    title: 'Origin',
    duration: '2:15',
    text: "I'm Shawn, a computer science student at Sathyabama Institute in Chennai who'd rather build something real than just talk about it."
  },
  {
    id: 'track-02',
    number: '02',
    title: 'Craft',
    duration: '4:20',
    text: "I spent time as a frontend intern at iByteCodeTechnologies, but the bulk of what you see here comes from personal reps: writing React, shipping Django APIs, and wiring up hardware. My projects are built to solve actual problems, whether that's an AI trip planner that checks the weather before routing you, a portfolio tracker that exports clean Excel sheets, or ESP32 boards hunting for food allergens. I try to write code that's straightforward, works consistently, and doesn't get in the user's way."
  },
  {
    id: 'track-03',
    number: '03',
    title: 'Off the Clock',
    duration: '3:05',
    text: "Off-screen, I'm usually at the nets batting or a few frets deep into something on the guitar. Both of those have taught me more about engineering than you'd expect. Batting forces you to stay calm under pressure and time your execution perfectly. The guitar trains you to recognize patterns and adapt."
  }
];

const PULL_QUOTE = "I approach software the exact same way: stay grounded, find the pattern, and execute.";

const KaraokeWord = ({ children, progress, range, prefersReducedMotion }: { children: string, progress: MotionValue<number>, range: [number, number], prefersReducedMotion: boolean }) => {
  const color = useTransform(progress, range, ['rgba(255, 255, 255, 0.4)', '#d4a054']);
  
  if (prefersReducedMotion) return <span>{children}</span>;
  
  return (
    <motion.span style={{ color }}>
      {children}
    </motion.span>
  );
};

const KaraokeBlock = ({ text, progress, start, end, prefersReducedMotion, className = "" }: { text: string, progress: MotionValue<number>, start: number, end: number, prefersReducedMotion: boolean, className?: string }) => {
  const isLowEndDevice = useIsLowEndDevice();

  if (prefersReducedMotion) {
    return (
      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className={className}>
        <span className="text-white/70">{text}</span>
      </motion.div>
    );
  }

  if (isLowEndDevice) {
    return (
      <div className={className}>
        <span className="text-white/70">{text}</span>
      </div>
    );
  }

  const words = text.split(/(\s+)/);
  const wordTokens = words.filter(w => w.trim() !== '');
  const step = (end - start) / Math.max(wordTokens.length, 1);
  let tokenIndex = 0;

  return (
    <div className={className}>
      {words.map((w, i) => {
        if (w.trim() === '') return <span key={i}>{w}</span>;
        const wordStart = start + step * tokenIndex;
        const wordEnd = start + step * (tokenIndex + 1);
        tokenIndex++;
        return <KaraokeWord key={i} progress={progress} range={[wordStart, wordEnd]} prefersReducedMotion={prefersReducedMotion}>{w}</KaraokeWord>;
      })}
    </div>
  );
};

const TiltContainer = ({ children }: { children: React.ReactNode }) => {
  const prefersReducedMotion = useReducedMotion();
  const [isTouch, setIsTouch] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-1, 1], [3, -3]);
  const rotateY = useTransform(x, [-1, 1], [-3, 3]);

  const isLowEndDevice = useIsLowEndDevice();

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReducedMotion || isLowEndDevice || isTouch || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    x.set(nx);
    y.set(ny);
  };
  
  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const freezeTilt = prefersReducedMotion || isLowEndDevice || isTouch;

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ 
        rotateX: freezeTilt ? 0 : rotateX, 
        rotateY: freezeTilt ? 0 : rotateY, 
        perspective: 1200 
      }}
      className="transition-transform duration-200 ease-out h-full"
    >
      {children}
    </motion.div>
  );
};

export function Bio() {
  const prefersReducedMotion = useReducedMotion();
  const tracklistRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const { playNote } = useAudio();
  
  const stats = [
    { value: "B.E.", label: "Computer Science" },
    { value: "React", label: "Frontend Dev" },
    { value: "Python", label: "Backend Dev" },
    { value: "6-string", label: "Fretboard Logic" }
  ];

  // Sync scroll for karaoke and needle
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 75%", "end 25%"]
  });

  const [activeTrack, setActiveTrack] = useState('track-01');
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest < 0.4) setActiveTrack('track-01');
    else if (latest < 0.7) setActiveTrack('track-02');
    else setActiveTrack('track-03');
  });

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const isLowEndDevice = useIsLowEndDevice();

  useEffect(() => {
    if (prefersReducedMotion || isLowEndDevice || window.matchMedia('(hover: none)').matches) return;
    const el = tracklistRef.current;
    if (!el) return;

    let rafId: number;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const targetX = e.clientX - rect.left;
      const targetY = e.clientY - rect.top;
      
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          el.style.setProperty('--spotlight-x', `${targetX}px`);
          el.style.setProperty('--spotlight-y', `${targetY}px`);
          rafId = 0;
        });
      }
    };

    el.addEventListener('mousemove', handleMouseMove);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, isLowEndDevice]);

  return (
    <section ref={sectionRef} id="bio" className="min-h-screen w-full flex flex-col justify-center items-center px-6 py-16 md:py-24 border-b border-base-700/50 relative overflow-hidden bg-[#0d0f12]">
      <div className="w-full max-w-6xl mx-auto">
        <FlipReveal direction="up" immediate={true}>
          <div className="flex flex-col md:flex-row gap-4 md:items-end border-b border-base-700 pb-4 mb-12">
            <h2 className="text-4xl md:text-5xl font-serif text-white tracking-tight uppercase">
              Player Profile
            </h2>
            <div className="font-mono text-sm text-accent tracking-widest uppercase md:ml-auto">
              No. 01 / Shawn Michael Seaman
            </div>
          </div>
        </FlipReveal>

        {/* The Scorecard Panel (Preserved) */}
        <FlipReveal delay={0.2} direction="up" immediate={true}>
          <div className="bg-[#0a0c0e] border border-base-700 rounded-lg p-8 md:p-12 shadow-2xl relative mb-16 md:mb-24">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-lg pointer-events-none opacity-20" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 relative z-10">
              {stats.map((stat, i) => (
                <div key={i} className="flex flex-col text-center">
                  <div className="text-[clamp(1.5rem,4vw,3rem)] md:text-[clamp(2rem,3vw,3rem)] font-mono text-accent mb-3 tracking-tighter whitespace-nowrap">
                    <ScoreboardText text={stat.value} delay={0.4 + (i * 0.2)} />
                  </div>
                  <div className="text-xs font-sans text-gray-500 uppercase tracking-widest border-t border-base-700/50 pt-3">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FlipReveal>

        {/* Editorial "Liner Notes" Section */}
        <FlipReveal delay={0.4} direction="up" immediate={true}>
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 relative w-full items-start">
            
            {/* Left Col: Sidebar Navigation & Anchor */}
            <div className="w-full lg:w-4/12 shrink-0 lg:sticky lg:top-32 flex flex-col gap-12">
              <div>
                <div className="font-mono text-xs text-accent uppercase tracking-widest mb-6">
                  Liner Notes
                </div>
                <blockquote className="text-3xl font-serif text-white leading-tight">
                  <KaraokeBlock 
                    text={PULL_QUOTE} 
                    progress={scrollYProgress} 
                    start={0} 
                    end={0.2} 
                    prefersReducedMotion={prefersReducedMotion || false} 
                  />
                </blockquote>
              </div>
              
              <nav aria-label="Tracklist Navigation" className="flex flex-col gap-2">
                <div className="font-mono text-[10px] md:text-xs text-gray-500 uppercase tracking-widest border-b border-base-700/50 pb-4 mb-2">
                  3 TRACKS &middot; 2023–PRESENT
                </div>
                {TRACKS.map(t => (
                  <button 
                    key={t.id}
                    onClick={() => scrollTo(t.id)}
                    onMouseEnter={() => playNote('C4', '16n')}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') scrollTo(t.id) }}
                    aria-current={activeTrack === t.id ? 'step' : undefined}
                    className={`group flex items-center justify-between text-left p-3 rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${activeTrack === t.id ? 'bg-base-900 border border-base-700 shadow-[0_0_15px_rgba(212,160,84,0.1)]' : 'hover:bg-base-900/50 border border-transparent'}`}
                  >
                    <span className={`font-mono text-sm tracking-widest uppercase transition-colors ${activeTrack === t.id ? 'text-accent' : 'text-gray-400 group-hover:text-accent/70'}`}>
                      <span className="opacity-50 mr-2">{t.number}.</span>
                      {t.title}
                    </span>
                    <span className={`text-xs font-mono transition-colors ${activeTrack === t.id ? 'text-accent/50' : 'text-gray-600'}`}>
                      {t.duration}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            {/* Right Col: Vinyl Sleeve Container with Tracks */}
            <div className="w-full lg:w-8/12">
              <TiltContainer>
                <div 
                  ref={tracklistRef}
                  className="bg-[#0a0c0e] border border-base-700/80 rounded-md shadow-2xl p-6 md:p-12 relative overflow-hidden h-full"
                >
                  {/* Subtle Vinyl Inner Sleeve Texture */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
                  
                  {/* Needle / Reel Progress */}
                  <div className="absolute left-6 md:left-10 top-12 bottom-12 w-[1px] bg-base-800 pointer-events-none">
                    <motion.div 
                      className="absolute left-1/2 -translate-x-1/2 w-1.5 h-16 bg-accent rounded-full opacity-60 shadow-[0_0_8px_rgba(212,160,84,0.4)]"
                      style={{ top: useTransform(scrollYProgress, [0, 1], ["0%", "100%"]), y: "-50%" }}
                    />
                  </div>
                  
                  {/* CSS Spotlight Hover */}
                  <style>{`
                    @media (hover: hover) and (pointer: fine) {
                      .spotlight-overlay {
                        background: radial-gradient(circle 350px at var(--spotlight-x, -1000px) var(--spotlight-y, -1000px), rgba(212, 160, 84, 0.15) 0%, rgba(212, 160, 84, 0.05) 40%, transparent 100%);
                        mix-blend-mode: screen;
                      }
                    }
                  `}</style>
                  {!prefersReducedMotion && !isLowEndDevice && (
                    <div className="spotlight-overlay absolute -inset-8 pointer-events-none z-10 hidden md:block rounded-3xl transition-opacity duration-500 opacity-0 hover:opacity-100" />
                  )}

                  {/* Tracks Content */}
                  <div className="flex flex-col gap-16 relative z-0 pl-10 md:pl-16 pt-4 pb-4">
                    
                    <div id="track-01" className="scroll-mt-32">
                      <h3 className="font-mono text-xs tracking-widest uppercase mb-4 text-gray-500">
                        <span className="text-accent/60 mr-3">01.</span> Origin
                      </h3>
                      <KaraokeBlock 
                        text={TRACKS[0].text} 
                        progress={scrollYProgress} 
                        start={0.2} end={0.4} 
                        prefersReducedMotion={prefersReducedMotion || false} 
                        className="font-sans leading-relaxed text-lg"
                      />
                    </div>

                    <div id="track-02" className="scroll-mt-32">
                      <h3 className="font-mono text-xs tracking-widest uppercase mb-4 text-gray-500">
                        <span className="text-accent/60 mr-3">02.</span> Craft
                      </h3>
                      <KaraokeBlock 
                        text={TRACKS[1].text} 
                        progress={scrollYProgress} 
                        start={0.4} end={0.7} 
                        prefersReducedMotion={prefersReducedMotion || false}
                        className="font-sans leading-relaxed text-lg"
                      />
                    </div>

                    <div id="track-03" className="scroll-mt-32">
                      <h3 className="font-mono text-xs tracking-widest uppercase mb-4 text-gray-500">
                        <span className="text-accent/60 mr-3">03.</span> Off the Clock
                      </h3>
                      <KaraokeBlock 
                        text={TRACKS[2].text} 
                        progress={scrollYProgress} 
                        start={0.7} end={1.0} 
                        prefersReducedMotion={prefersReducedMotion || false}
                        className="font-sans leading-relaxed text-lg"
                      />
                    </div>

                  </div>
                </div>
              </TiltContainer>
            </div>
          </div>
        </FlipReveal>
      </div>
    </section>
  );
}
