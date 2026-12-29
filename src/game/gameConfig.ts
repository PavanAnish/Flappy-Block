export const CONFIG = {
  block: 34,
  obstacleWidth: 65,
  gap: 180,
  gravity: 0.45,
  jump: -7,
  speed: 3,
  maxSpeed: 5.5,
  ground: 42,
  stepMs: 1000 / 60,
} as const;

export const COLORS = {
  sky: '#86C9F5',
  block: '#FFD34E',
  green: '#38B66A',
  ink: '#173C62',
  ground: '#D5B477',
  cream: '#FFF8E4',
} as const;
