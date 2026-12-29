import { useCallback, useEffect, useRef, useState } from 'react';
import { CONFIG } from '../game/gameConfig';
import { createWorld, flap, step, type World } from '../game/gameLogic';

export type Phase = 'home' | 'playing' | 'paused' | 'over';
export function useGameLoop(width: number, height: number, onScore: () => void, onCrash: (score: number) => void) {
  const [phase, setPhase] = useState<Phase>('home');
  const [world, setWorld] = useState<World | null>(null);
  const current = useRef<World | null>(null);
  const callbacks = useRef({ onScore, onCrash });
  callbacks.current = { onScore, onCrash };

  const start = useCallback(() => {
    if (width < 100 || height < 180) return;
    const fresh = flap(createWorld(width, height));
    current.current = fresh;
    setWorld(fresh);
    setPhase('playing');
  }, [width, height]);
  const jump = useCallback(() => {
    if (current.current) current.current = flap(current.current);
  }, []);
  const home = useCallback(() => { setPhase('home'); current.current = null; setWorld(null); }, []);
  const pause = useCallback(() => setPhase(p => p === 'playing' ? 'paused' : p), []);
  const resume = useCallback(() => setPhase(p => p === 'paused' ? 'playing' : p), []);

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
        if (next.score > previousScore) callbacks.current.onScore();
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

  return { phase, world, start, jump, home, pause, resume };
}
