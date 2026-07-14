import { useState } from 'react';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Bio } from './components/Bio';
import { Skills } from './components/Skills';
import { Projects } from './components/Projects';
import { Experience } from './components/Experience';
import { HonoursBoard } from './components/HonoursBoard';
import { Contact } from './components/Contact';
import { ColdOpen } from './components/ColdOpen';
import { EncoreEasterEgg } from './components/EncoreEasterEgg';
import { CommandPalette } from './components/CommandPalette';

// Shared Infrastructure
import { AudioProvider, AudioToggle } from './contexts/AudioContext';
import { TickerProvider } from './contexts/TickerContext';
import { SectionProvider } from './contexts/SectionContext';
import { CustomCursor } from './components/CustomCursor';
import { LiveTicker } from './components/LiveTicker';
import { LiveDiagnostics } from './components/LiveDiagnostics';

function App() {
  const [isColdOpenComplete, setIsColdOpenComplete] = useState(
    () => sessionStorage.getItem('hasSeenColdOpen') === 'true'
  );

  return (
    <AudioProvider>
      <TickerProvider>
        <SectionProvider>
            <div className="relative w-full bg-base-800 text-gray-300 selection:bg-accent/30 selection:text-white">
            {/* Global CSS Noise Overlay - handled in index.css via .bg-noise utility */}
            <div className="bg-noise" />

            {/* Global Shared Infrastructure */}
            <CustomCursor />
            <AudioToggle />
            <CommandPalette />
            <LiveDiagnostics />
            
            {!isColdOpenComplete && (
              <ColdOpen onComplete={() => setIsColdOpenComplete(true)} />
            )}

            {isColdOpenComplete && (
              <>
                <Navigation />

                <main className="w-full flex flex-col items-center">
                  <Hero />
                  <Bio />
                  <Projects />
                  <Experience />
                  <HonoursBoard />
                  <Skills />
                </main>
                <Contact />

                <LiveTicker />
              </>
            )}
            </div>
            <EncoreEasterEgg />
        </SectionProvider>
      </TickerProvider>
    </AudioProvider>
  );
}

export default App;
