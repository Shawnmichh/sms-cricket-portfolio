import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTicker } from '../contexts/TickerContext';
import { useReducedMotion } from 'framer-motion';

export function TheNets({ onClose }: { onClose?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { pushTickerMessage } = useTicker();
  const prefersReducedMotion = useReducedMotion();
  
  const [gameState, setGameState] = useState<'idle' | 'aiming' | 'bowled' | 'hit' | 'miss' | 'resetting'>('idle');
  const [dimensions, setDimensions] = useState({ w: 800, h: 400 });

  // Physics state
  const physics = useRef({
    ball: { x: 400, y: 350, r: 8, vx: 0, vy: 0 },
    wicket: { x: 400, y: 50, w: 30, h: 40 },
    dragStart: { x: 0, y: 0 },
    dragCurrent: { x: 0, y: 0 },
    resetStart: { x: 0, y: 0 },
    resetTime: 0
  });

  const animationRef = useRef<number>(0);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setDimensions({ w: clientWidth, h: clientHeight });
        // Reset positions
        physics.current.ball.x = clientWidth / 2;
        physics.current.ball.y = clientHeight - 50;
        physics.current.wicket.x = clientWidth / 2 - 15;
        physics.current.wicket.y = 50;
        setGameState('idle');
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dimensions.w, dimensions.h);

    const { ball, wicket, dragStart, dragCurrent } = physics.current;

    // Draw "Pitch"
    ctx.fillStyle = '#1a1d21';
    ctx.fillRect(dimensions.w/2 - 100, 40, 200, dimensions.h - 80);
    
    // Draw Wicket
    ctx.fillStyle = '#d4a054'; // Accent color
    // 3 stumps
    for(let i=0; i<3; i++) {
      ctx.fillRect(wicket.x + (i * 12), wicket.y, 6, wicket.h);
    }
    // bails
    ctx.fillRect(wicket.x, wicket.y - 4, 30, 4);

    // Draw Aim Line (Slingshot)
    if (gameState === 'aiming') {
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      // Inverse direction for slingshot
      const dx = dragStart.x - dragCurrent.x;
      const dy = dragStart.y - dragCurrent.y;
      ctx.lineTo(ball.x + dx, ball.y + dy);
      ctx.strokeStyle = 'rgba(212, 160, 84, 0.5)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw Ball
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#e53e3e'; // Red cricket ball
    ctx.fill();
    ctx.closePath();
    
    // Ball seam
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, -Math.PI/2, Math.PI/2);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  const updatePhysics = () => {
    if (gameState === 'resetting') {
      const now = performance.now();
      const elapsed = now - physics.current.resetTime;
      const duration = 500; // 500ms tween duration
      
      const targetX = dimensions.w / 2;
      const targetY = dimensions.h - 50;
      
      if (elapsed >= duration) {
        physics.current.ball.x = targetX;
        physics.current.ball.y = targetY;
        physics.current.ball.vx = 0;
        physics.current.ball.vy = 0;
        setGameState('idle');
      } else {
        const progress = elapsed / duration;
        // EaseOutQuad
        const ease = 1 - (1 - progress) * (1 - progress);
        physics.current.ball.x = physics.current.resetStart.x + (targetX - physics.current.resetStart.x) * ease;
        physics.current.ball.y = physics.current.resetStart.y + (targetY - physics.current.resetStart.y) * ease;
      }
      return;
    }

    if (gameState !== 'bowled') return;

    const { ball, wicket } = physics.current;

    // Move
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Friction/Gravity (simulating pitch slowdown)
    ball.vx *= 0.98;
    ball.vy *= 0.98;

    // Collision with Wicket (AABB-circle approx)
    if (
      ball.x + ball.r > wicket.x &&
      ball.x - ball.r < wicket.x + wicket.w &&
      ball.y + ball.r > wicket.y &&
      ball.y - ball.r < wicket.y + wicket.h
    ) {
      setGameState('hit');
      pushTickerMessage("Commentary: Clean bowled him!");
      return;
    }

    // Miss out of bounds or stopped
    if (
      ball.x < 0 || ball.x > dimensions.w || 
      ball.y < 0 || ball.y > dimensions.h ||
      (Math.abs(ball.vx) < 0.1 && Math.abs(ball.vy) < 0.1)
    ) {
      pushTickerMessage("Commentary: Missed the off-stump, have another go.");
      
      if (prefersReducedMotion) {
        reset();
      } else {
        setGameState('resetting');
        physics.current.resetStart = { x: ball.x, y: ball.y };
        physics.current.resetTime = performance.now();
      }
      return;
    }
  };

  const loop = () => {
    updatePhysics();
    draw();
    if (gameState === 'bowled' || gameState === 'aiming' || gameState === 'idle' || gameState === 'resetting') {
      animationRef.current = requestAnimationFrame(loop);
    } else {
      // Draw one last time for hit/miss states
      draw();
    }
  };

  useEffect(() => {
    animationRef.current = requestAnimationFrame(loop);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [gameState, dimensions]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (gameState !== 'idle' && gameState !== 'miss') return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Hitbox for ball
    const { ball } = physics.current;
    const dist = Math.hypot(ball.x - x, ball.y - y);
    
    // Explicit 44px min touch target (22px radius) for touch, regular for mouse
    const hitRadius = e.pointerType === 'touch' ? 22 : 12;
    
    if (dist < hitRadius) {
      setGameState('aiming');
      physics.current.dragStart = { x, y };
      physics.current.dragCurrent = { x, y };
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (gameState !== 'aiming') return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    physics.current.dragCurrent = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handlePointerUp = () => {
    if (gameState !== 'aiming') return;
    
    if (prefersReducedMotion) {
      setGameState('hit');
      pushTickerMessage("Commentary: Clean bowled him!");
      return;
    }

    const { dragStart, dragCurrent, ball } = physics.current;
    
    // Calculate velocity (slingshot - pull back to shoot forward)
    const dx = dragStart.x - dragCurrent.x;
    const dy = dragStart.y - dragCurrent.y;
    
    // Scale factor
    ball.vx = dx * 0.15;
    ball.vy = dy * 0.15;
    
    setGameState('bowled');
  };

  const reset = () => {
    physics.current.ball.x = dimensions.w / 2;
    physics.current.ball.y = dimensions.h - 50;
    physics.current.ball.vx = 0;
    physics.current.ball.vy = 0;
    setGameState('idle');
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-base-900 border border-base-700 rounded-lg overflow-hidden relative shadow-2xl">
      <div className="p-4 border-b border-base-700 flex justify-between items-center bg-base-800/50">
        <h4 className="font-mono text-xs uppercase tracking-widest text-white">The Nets</h4>
        {onClose && (
          <button onClick={onClose} className="text-gray-500 hover:text-accent font-mono text-[10px] uppercase">
            [ Close ]
          </button>
        )}
      </div>
      
      <div 
        ref={containerRef}
        className="relative w-full h-[60dvh] min-h-[400px] touch-none cursor-crosshair"
      >
        <canvas
          ref={canvasRef}
          width={dimensions.w}
          height={dimensions.h}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (gameState !== 'idle' && gameState !== 'miss') return;
              
              if (prefersReducedMotion) {
                setGameState('hit');
                pushTickerMessage("Commentary: Clean bowled him!");
                return;
              }

              // Simulate a bowl straight down the middle
              physics.current.ball.vx = 0;
              physics.current.ball.vy = -15; // strong straight shot
              setGameState('bowled');
            }
          }}
          tabIndex={0}
          aria-label="Bowling minigame. Press Enter to bowl."
          className="absolute inset-0 w-full h-full focus:outline-none focus:ring-2 focus:ring-accent"
        />

        {/* Overlay UI */}
        {(gameState === 'idle') && (
          <div className="absolute bottom-6 w-full text-center pointer-events-none transition-opacity duration-300">
            <span className="bg-base-900/80 px-3 py-1 rounded font-mono text-[10px] text-gray-400 uppercase tracking-widest">
              Drag the ball back to bowl
            </span>
          </div>
        )}

        {gameState === 'hit' && (
          <motion.div 
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-base-900/90 flex flex-col items-center justify-center p-8 text-center"
          >
            <h3 className="font-serif text-3xl text-accent mb-4">HOWZAT!</h3>
            <p className="font-sans text-white text-lg max-w-sm mb-8 leading-relaxed">
              "I love playing cricket and love to go on road trips"
            </p>
            <button 
              onClick={reset}
              className="px-6 py-2 border border-base-700 hover:border-accent hover:text-accent text-white font-mono text-xs uppercase tracking-widest transition-colors rounded-sm"
            >
              Bowl Again
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
