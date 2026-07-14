import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Search, CornerDownLeft, Command } from 'lucide-react';
import Fuse from 'fuse.js';
import { useAudio } from '../contexts/AudioContext';

type ActionCategory = 'Navigation' | 'Projects' | 'Actions';

interface PaletteAction {
  id: string;
  title: string;
  category: ActionCategory;
  perform: () => void;
}

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { toggleMute } = useAudio();
  const prefersReducedMotion = useReducedMotion();

  const inputRef = useRef<HTMLInputElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Debounced query for screen readers
  const [liveQuery, setLiveQuery] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setLiveQuery(query), 200);
    return () => clearTimeout(timer);
  }, [query]);

  // Actions definition
  const actions: PaletteAction[] = useMemo(() => [
    { id: 'nav-bio', title: 'Go to Bio / Profile', category: 'Navigation', perform: () => document.getElementById('bio')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'nav-projects', title: 'Go to Projects', category: 'Navigation', perform: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'nav-exp', title: 'Go to Experience', category: 'Navigation', perform: () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'nav-cert-ai', title: 'Jump to: AI & Machine Learning', category: 'Navigation', perform: () => document.getElementById('track-ai-machine-learning')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { id: 'nav-cert-cloud', title: 'Jump to: Cloud & Infrastructure', category: 'Navigation', perform: () => document.getElementById('track-cloud-infrastructure')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { id: 'nav-cert-eng', title: 'Jump to: Programming & Eng Foundations', category: 'Navigation', perform: () => document.getElementById('track-programming-engineering-foundations')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { id: 'nav-cert-prof', title: 'Jump to: Professional Development', category: 'Navigation', perform: () => document.getElementById('track-professional-development')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) },
    { id: 'nav-skills', title: 'Go to Skills', category: 'Navigation', perform: () => document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'nav-contact', title: 'Go to Contact', category: 'Navigation', perform: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'nav-encore', title: 'Go to Encore', category: 'Navigation', perform: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) },
    { id: 'nav-nets', title: 'Go to The Nets', category: 'Navigation', perform: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) },

    { id: 'proj-p1', title: 'Open Outora', category: 'Projects', perform: () => window.dispatchEvent(new CustomEvent('open-project', { detail: { id: 'p1' } })) },
    { id: 'proj-p2', title: 'Open NaMy Portfolios', category: 'Projects', perform: () => window.dispatchEvent(new CustomEvent('open-project', { detail: { id: 'p2' } })) },
    { id: 'proj-p3', title: 'Open Avaris', category: 'Projects', perform: () => window.dispatchEvent(new CustomEvent('open-project', { detail: { id: 'p3' } })) },

    { id: 'act-resume', title: 'Download Résumé', category: 'Actions', perform: () => window.open('/resume.pdf', '_blank') },
    { id: 'act-email', title: 'Contact / Email me', category: 'Actions', perform: () => window.open('mailto:hello@example.com') },
    { id: 'act-github', title: 'View source / GitHub', category: 'Actions', perform: () => window.open('https://github.com', '_blank') },
    { id: 'act-sound', title: 'Toggle sound / mute', category: 'Actions', perform: () => toggleMute() },
  ], [toggleMute]);

  const fuse = useMemo(() => new Fuse(actions, { keys: ['title', 'category'], threshold: 0.4 }), [actions]);

  const results = useMemo(() => {
    if (!query.trim()) return actions;
    return fuse.search(query).map(result => result.item);
  }, [query, fuse, actions]);

  // Grouping results
  const groupedResults = useMemo(() => {
    const groups: Record<string, PaletteAction[]> = {};
    results.forEach(res => {
      if (!groups[res.category]) groups[res.category] = [];
      groups[res.category].push(res);
    });
    return groups;
  }, [results]);

  // Flattened array to map global index to item
  const flatResults = useMemo(() => {
    const flat: PaletteAction[] = [];
    ['Navigation', 'Projects', 'Actions'].forEach(cat => {
      if (groupedResults[cat]) flat.push(...groupedResults[cat]);
    });
    return flat;
  }, [groupedResults]);

  // Global toggle listener
  useEffect(() => {
    const handleGlobalKeydown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeydown);
    return () => window.removeEventListener('keydown', handleGlobalKeydown);
  }, []);

  // Modal lifecycle side-effects
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 10);
      setQuery('');
      setSelectedIndex(0);
    } else {
      document.body.style.overflow = '';
      triggerBtnRef.current?.focus(); // Return focus to trigger button
    }
  }, [isOpen]);

  // Reset selection on query change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % flatResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + flatResults.length) % flatResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flatResults[selectedIndex]) {
        executeAction(flatResults[selectedIndex]);
      }
    }
  };

  const executeAction = (action: PaletteAction) => {
    setIsOpen(false);
    // Slight delay to allow modal to close smoothly before scroll/action
    setTimeout(() => action.perform(), 150);
  };

  // Keep selected item in view
  useEffect(() => {
    if (listRef.current && flatResults.length > 0) {
      const selectedEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`) as HTMLElement;
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex, flatResults]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('openCommandPalette', handleOpen);
    return () => window.removeEventListener('openCommandPalette', handleOpen);
  }, []);

  return (
    <>
      <button
        ref={triggerBtnRef}
        onClick={() => setIsOpen(true)}
        className="hidden md:flex fixed bottom-16 left-6 z-50 p-3 bg-base-900 border border-base-700 rounded-full text-gray-400 hover:text-accent hover:border-accent transition-colors shadow-lg items-center gap-2 font-mono text-xs tracking-widest uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent outline-offset-4"
        aria-label="Open Command Palette"
      >
        <Command className="w-4 h-4" />
        <span>Cmd K</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[999] flex items-start justify-center pt-[10dvh] sm:pt-[20dvh] px-4 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-[#0a0c0e]/80 backdrop-blur-sm z-0"
            />
            
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command Palette"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.15 }}
              className="relative z-10 w-full max-w-2xl bg-base-900 border border-base-700 rounded-xl shadow-2xl overflow-hidden flex flex-col"
              onKeyDown={handleKeyDown}
            >
              <div className="flex items-center px-4 py-4 border-b border-base-700">
                <Search className="w-5 h-5 text-gray-500 mr-3 shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Type a command or search..."
                  className="flex-1 bg-transparent border-none outline-none text-white font-sans text-lg placeholder:text-gray-600"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-listbox"
                  aria-activedescendant={`palette-item-${flatResults[selectedIndex]?.id}`}
                />
                <div className="flex gap-2">
                  <span className="font-mono text-[10px] text-gray-600 bg-base-800 px-2 py-1 rounded">ESC</span>
                </div>
              </div>

              {/* ARIA Live Region for screen readers */}
              <div aria-live="polite" className="sr-only">
                {flatResults.length} results found for {liveQuery}.
              </div>

              <div 
                ref={listRef}
                className="max-h-[60dvh] sm:max-h-[400px] overflow-y-auto p-2"
                role="listbox"
                id="palette-listbox"
              >
                {flatResults.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 font-sans">
                    No results found for "<span className="text-gray-300">{query}</span>"
                  </div>
                ) : (
                  ['Navigation', 'Projects', 'Actions'].map(cat => {
                    if (!groupedResults[cat] || groupedResults[cat].length === 0) return null;
                    return (
                      <div key={cat} className="mb-4 last:mb-0">
                        <div className="px-3 py-2 text-[10px] font-mono tracking-widest uppercase text-gray-500">
                          {cat}
                        </div>
                        {groupedResults[cat].map(action => {
                          const globalIndex = flatResults.findIndex(a => a.id === action.id);
                          const isSelected = globalIndex === selectedIndex;
                          return (
                            <button
                              key={action.id}
                              id={`palette-item-${action.id}`}
                              data-index={globalIndex}
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => executeAction(action)}
                              onPointerMove={() => setSelectedIndex(globalIndex)}
                              className={`w-full flex items-center justify-between px-3 py-3 rounded-lg text-left transition-colors ${
                                isSelected ? 'bg-accent/10 text-accent' : 'text-gray-300 hover:bg-base-800/50'
                              }`}
                            >
                              <span className="font-sans font-medium text-sm sm:text-base">
                                {action.title}
                              </span>
                              {isSelected && (
                                <CornerDownLeft className="w-4 h-4 opacity-50 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
              </motion.div>
            </div>
          )}
      </AnimatePresence>
    </>
  );
}
