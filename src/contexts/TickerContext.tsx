import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface TickerContextType {
  pushTickerMessage: (message: string) => void;
  clearTicker: () => void;
  currentMessage: string | null;
}

const TickerContext = createContext<TickerContextType | undefined>(undefined);

export function TickerProvider({ children }: { children: ReactNode }) {
  const [currentMessage, setCurrentMessage] = useState<string | null>(null);

  const pushTickerMessage = useCallback((message: string) => {
    setCurrentMessage(message);
    
    // Auto-clear message after it has time to scroll across (or a fixed duration)
    // For a real production app, you might maintain a queue, but a simple replace is fine for this portfolio.
    // The LiveTicker component can handle the animation timing, but we'll let it stay until replaced or explicitly cleared.
  }, []);

  const clearTicker = useCallback(() => {
    setCurrentMessage(null);
  }, []);

  return (
    <TickerContext.Provider value={{ pushTickerMessage, clearTicker, currentMessage }}>
      {children}
    </TickerContext.Provider>
  );
}

export function useTicker() {
  const context = useContext(TickerContext);
  if (context === undefined) {
    throw new Error('useTicker must be used within a TickerProvider');
  }
  return context;
}
