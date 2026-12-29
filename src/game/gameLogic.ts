import { CONFIG } from './gameConfig.ts';
import { collides, type Obstacle } from './collision.ts';

export type World = {
  width: number; height: number; x: number; y: number; velocity: number;
  gap: number; obstacles: Obstacle[]; score: number; alive: boolean; nextId: number;
};

function makeObstacle(x: number, height: number, gap: number, id: number, random: () => number, previousY?: number, maxShift = 110): Obstacle {
  const usable = height - CONFIG.ground;
  const margin = Math.min(65, Math.max(12, (usable - gap) / 3));
  const min = margin;
  const max = Math.max(min, usable - gap - margin);
  const center = (min + max) / 2;
  const low = Math.max(min, (previousY ?? center) - (previousY === undefined ? 35 : maxShift));
  const high = Math.min(max, (previousY ?? center) + (previousY === undefined ? 35 : maxShift));
  return { id, x, gapY: low + random() * Math.max(0, high - low), passed: false };
}

function gapShift(spacing: number) {
  return Math.min(110, Math.max(55, (spacing - CONFIG.obstacleWidth - CONFIG.block) * 0.48));
}

export function createWorld(width: number, height: number, random = Math.random): World {
  const gap = Math.min(CONFIG.gap, Math.max(70, (height - CONFIG.ground) * 0.48));
  const spacing = Math.max(220, width * 0.78);
  const first = makeObstacle(width + 40, height, gap, 0, random);
  return {
    width, height, x: width * 0.25, y: (height - CONFIG.ground - CONFIG.block) * 0.48,
    velocity: 0, gap, score: 0, alive: true, nextId: 2,
    obstacles: [first, makeObstacle(width + 40 + spacing, height, gap, 1, random, first.gapY, gapShift(spacing))],
  };
}

export function flap(world: World): World {
  return world.alive ? { ...world, velocity: CONFIG.jump } : world;
}

// One fixed 60 Hz simulation step, independent of display refresh rate.
export function step(world: World, random = Math.random): World {
  if (!world.alive) return world;
  const velocity = world.velocity + CONFIG.gravity;
  const y = world.y + velocity;
  const speed = Math.min(CONFIG.maxSpeed, CONFIG.speed + world.score * 0.08);
  const obstacles = world.obstacles.map(o => ({ ...o, x: o.x - speed }));
  const alive = !collides(world.x, y, world.height, world.gap, obstacles);
  let score = world.score;
  if (alive) {
    for (const o of obstacles) {
      if (!o.passed && o.x + CONFIG.obstacleWidth < world.x) { o.passed = true; score++; }
    }
  }
  const remaining = obstacles.filter(o => o.x + CONFIG.obstacleWidth > -10);
  let nextId = world.nextId;
  const spacing = Math.max(220, world.width * 0.78);
  if (remaining.length < 2) {
    const lastX = remaining.length ? Math.max(...remaining.map(o => o.x)) : world.width - spacing;
    const last = remaining.reduce<Obstacle | undefined>((a, b) => !a || b.x > a.x ? b : a, undefined);
    remaining.push(makeObstacle(Math.max(lastX + spacing, world.width + 10), world.height, world.gap, nextId++, random, last?.gapY, gapShift(spacing)));
  }
  return { ...world, y, velocity, obstacles: remaining, score, alive, nextId };
}
