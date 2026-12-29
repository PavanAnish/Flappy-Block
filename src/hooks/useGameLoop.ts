import { useCallback, useEffect, useRef, useState } from 'react';
import { CONFIG } from '../game/gameConfig';
import { createWorld, flap, step, type World } from '../game/gameLogic';

export type Phase = 'home' | 'ready' | 'playing' | 'paused' | 'over';
export function useGameLoop(width: number, height: number, onScore: (score: number) => void, onCrash: (score: number) => void) {
  const [phase, setPhase] = useState<Phase>('home');
  const [world, setWorld] = useState<World | null>(null);
  const [countdown, setCountdown] = useState(3);
  const current = useRef<World | null>(null);
  const phaseRef = useRef<Phase>('home');
  const pausedFrom = useRef<'ready' | 'playing'>('playing');
  phaseRef.current = phase;
  const callbacks = useRef({ onScore, onCrash });
  callbacks.current = { onScore, onCrash };

  const start = useCallback((instant = false) => {
    if (width < 100 || height < 180) return;
    const fresh = createWorld(width, height);
    current.current = instant ? flap(fresh) : fresh;
    setWorld(current.current);
    setCountdown(3);
    setPhase(instant ? 'playing' : 'ready');
  }, [width, height]);
  const jump = useCallback(() => {
    if (current.current) current.current = flap(current.current);
  }, []);
  const home = useCallback(() => { setPhase('home'); current.current = null; setWorld(null); }, []);
  const pause = useCallback(() => {
    if (phaseRef.current === 'ready' || phaseRef.current === 'playing') {
      pausedFrom.current = phaseRef.current;
      setPhase('paused');
    }
  }, []);
  const resume = useCallback(() => setPhase(p => p === 'paused' ? pausedFrom.current : p), []);

  useEffect(() => {
    if (phase !== 'ready') return;
    const timer = setTimeout(() => {
      if (countdown > 1) setCountdown(countdown - 1);
      else {
        if (current.current) current.current = flap(current.current);
        setPhase('playing');
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [phase, countdown]);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0, last = 0, accumulator = 0;
    const tick = (time: number) => {
      if (!last) last = time;
      accumulator += Math.min(100, time - last);
      last = time;
      let next = current.current;
      if (!next) return;
      while (accumulator >= CONFIG.stepMs && next.alive) {
        const previousScore = next.score;
        next = step(next);
        accumulator -= CONFIG.stepMs;
        if (next.score > previousScore) callbacks.current.onScore(next.score);
      }
      current.current = next;
      setWorld(next);
      if (!next.alive) {
        callbacks.current.onCrash(next.score);
        setPhase('over');
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  return { phase, world, countdown, start, jump, home, pause, resume };
}
