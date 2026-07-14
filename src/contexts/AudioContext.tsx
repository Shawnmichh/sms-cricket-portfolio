import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react';
import * as Tone from 'tone';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';

const MASTER_VOLUME = 10; // dB boost for the instruments

interface AudioContextType {
  playNote: (note: string, duration?: string) => void;
  isMuted: boolean;
  toggleMute: () => void;
  prefersReducedInteraction: boolean;
  getMeterValue: () => number;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [isMuted, setIsMuted] = useState(true); // Default muted per requirements
  const [prefersReducedInteraction, setPrefersReducedInteraction] = useState(false);
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const meterRef = useRef<Tone.Meter | null>(null);
  
  // OS level reduced motion check acts as a hint for reduced interaction as well
  const osReducedMotion = useReducedMotion();

  useEffect(() => {
    if (osReducedMotion) {
      setPrefersReducedInteraction(true);
    }
  }, [osReducedMotion]);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      meterRef.current?.dispose();
    };
  }, []);

  const toggleMute = async () => {
    if (isMuted) {
      // Must await Tone.start() on user interaction to enable AudioContext
      await Tone.start();
      
      // Lazy init synth if not already created
      if (!synthRef.current) {
        // Create FX nodes
        const gainNode = new Tone.Gain(Tone.dbToGain(MASTER_VOLUME));
        
        // Add EQ to boost the presence range (1kHz - 4kHz) where human hearing is most sensitive
        const eq = new Tone.EQ3({
          low: 0,
          mid: 4, // +4dB boost in the mid range
          high: 2,
          lowFrequency: 1000,
          highFrequency: 4000
        });

        const compressor = new Tone.Compressor({
          threshold: -24,
          ratio: 4,
          attack: 0.003,
          release: 0.25
        });

        const limiter = new Tone.Limiter(-1); // -1dB limit to prevent clipping

        meterRef.current = new Tone.Meter();

        // Chain: Gain -> EQ -> Compressor -> Limiter -> Destination
        // Also connect gain to Meter for reactive visuals
        gainNode.chain(eq, compressor, limiter, Tone.Destination);
        gainNode.connect(meterRef.current);

        synthRef.current = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'fattriangle', count: 3, spread: 20 },
          envelope: {
            attack: 0.05,
            decay: 0.1,
            sustain: 0.3,
            release: 1
          }
        }).connect(gainNode);
      }

      Tone.getDestination().volume.rampTo(0, 0.1); // Master volume set to 0dB (unity) when unmuted
      setIsMuted(false);
    } else {
      Tone.getDestination().volume.rampTo(-Infinity, 0.1);
      setIsMuted(true);
    }
  };

  const playNote = (note: string, duration: string = '8n') => {
    if (isMuted || prefersReducedInteraction || !synthRef.current) return;
    
    try {
      // Only play if AudioContext is running
      if (Tone.context.state === 'running') {
        // Pass Tone.now() for time and 1.0 for velocity to ensure confident, loud strikes
        synthRef.current.triggerAttackRelease(note, duration, Tone.now(), 1.0);
      }
    } catch (err) {
      // Safely ignore synth errors if context isn't ready
      console.warn("AudioContext not ready to play note.");
    }
  };

  const getMeterValue = () => {
    if (isMuted || !meterRef.current) return -Infinity;
    const val = meterRef.current.getValue();
    return typeof val === 'number' ? val : val[0];
  };

  return (
    <AudioContext.Provider value={{ playNote, isMuted, toggleMute, prefersReducedInteraction, getMeterValue }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
}

// Floating global mute toggle component
export function AudioToggle() {
  const { isMuted, toggleMute } = useAudio();
  const prefersReducedMotion = useReducedMotion();
  const [showTooltip, setShowTooltip] = useState(false);
  const hasUnmutedThisSession = useRef(false);
  const hoverRef = useRef(false);

  useEffect(() => {
    if (!isMuted) {
      hasUnmutedThisSession.current = true;
      setShowTooltip(false);
    }
  }, [isMuted]);

  useEffect(() => {
    // Only run auto-prompt on initial mount if muted
    let timer1: number;
    let timer2: number;

    if (isMuted && !hasUnmutedThisSession.current) {
      timer1 = setTimeout(() => {
        if (!hoverRef.current && !hasUnmutedThisSession.current) {
          setShowTooltip(true);
        }
      }, 4000);

      timer2 = setTimeout(() => {
        setShowTooltip(false);
      }, 9000); // 4s wait + 5s show
    }

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []); // Run once on mount

  const handleMouseEnter = () => {
    hoverRef.current = true;
    if (isMuted && !hasUnmutedThisSession.current) {
      setShowTooltip(true);
    }
  };

  const handleMouseLeave = () => {
    hoverRef.current = false;
    setShowTooltip(false);
  };

  return (
    <div 
      className="fixed bottom-16 right-6 z-50 flex items-center gap-4"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 10 }}
            transition={{ duration: 0.3 }}
            className="bg-base-900 text-gray-300 text-xs font-mono px-4 py-2 rounded-full border border-base-700 shadow-lg whitespace-nowrap"
          >
            Turn on sound for the full performance.
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={toggleMute}
        className="p-3 bg-base-900 border border-base-700 rounded-full text-gray-400 hover:text-accent hover:border-accent transition-colors shadow-lg outline-none focus-visible:outline-accent"
        aria-label={isMuted ? "Unmute audio" : "Mute audio"}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </motion.button>
    </div>
  );
}
