import { CONFIG } from './gameConfig.ts';

export type Obstacle = { id: number; x: number; gapY: number; passed: boolean };

export function collides(x: number, y: number, height: number, gap: number, obstacles: Obstacle[]) {
  const size = CONFIG.block;
  if (y <= 0 || y + size >= height - CONFIG.ground) return true;
  return obstacles.some(o =>
    x < o.x + CONFIG.obstacleWidth && x + size > o.x &&
    (y < o.gapY || y + size > o.gapY + gap)
  );
}
