import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../src/game/gameConfig.ts';
import { collides } from '../src/game/collision.ts';
import { createWorld, flap, step } from '../src/game/gameLogic.ts';

test('creates a playable world with safe randomized gaps', () => {
  const w = createWorld(390, 760, () => 0.5);
  assert.equal(w.score, 0);
  assert.equal(w.obstacles.length, 2);
  assert.equal(w.gap, 180);
  for (const o of w.obstacles) {
    assert.ok(o.gapY > 0);
    assert.ok(o.gapY + w.gap < w.height - CONFIG.ground);
  }
});

test('flap rises and gravity changes velocity', () => {
  const w = createWorld(390, 760);
  const next = step(flap(w));
  assert.equal(next.velocity, CONFIG.jump + CONFIG.gravity);
  assert.ok(next.y < w.y);
  assert.ok(next.obstacles[0].x < w.obstacles[0].x);
});

test('ceiling, ground and solid columns collide; gaps are safe', () => {
  const obstacle = [{ id: 0, x: 90, gapY: 200, passed: false }];
  assert.equal(collides(100, 220, 760, 180, obstacle), false);
  assert.equal(collides(100, 190, 760, 180, obstacle), true);
  assert.equal(collides(100, 360, 760, 180, obstacle), true);
  assert.equal(collides(100, 0, 760, 180, []), true);
  assert.equal(collides(100, 760 - CONFIG.ground - CONFIG.block, 760, 180, []), true);
});

test('scores once per passed obstacle and stops after death', () => {
  const w = createWorld(390, 760, () => 0.5);
  w.obstacles[0].x = w.x - CONFIG.obstacleWidth + 1;
  const next = step(w);
  assert.equal(next.score, 1);
  assert.equal(step(next).score, 1);
  const dead = step({ ...next, y: 1, velocity: -7 });
  assert.equal(dead.alive, false);
  assert.equal(step(dead), dead);
});

test('difficulty is capped and obstacles recycle', () => {
  const w = createWorld(390, 760, () => 0.5);
  w.score = 1000;
  w.obstacles[0].x = -100;
  const next = step(w, () => 0.5);
  assert.equal(next.obstacles.length, 2);
  assert.equal(next.obstacles[0].x, w.obstacles[1].x - CONFIG.maxSpeed);
  assert.ok(next.nextId > w.nextId);
});

test('opening gaps are centered and successive gaps stay within reach', () => {
  for (const random of [() => 0, () => 1, () => 0.5]) {
    const w = createWorld(390, 760, random);
    assert.ok(Math.abs(w.obstacles[0].gapY - (760 - CONFIG.ground - w.gap) / 2) <= 35);
    assert.ok(Math.abs(w.obstacles[1].gapY - w.obstacles[0].gapY) <= 110);
    w.obstacles[0].x = -100;
    const next = step(w, random);
    assert.ok(Math.abs(next.obstacles[1].gapY - next.obstacles[0].gapY) <= 110);
  }
});

test('50 points remain reachable across phone sizes and random sequences', () => {
  for (const [width, height] of [[320, 520], [390, 760], [430, 900], [768, 1024]]) {
    for (let seed = 1; seed <= 5; seed++) {
      let state = seed;
      const random = () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 4294967296;
      };
      let world = flap(createWorld(width, height, random));
      const milestones = new Set<number>();
      for (let frame = 0; frame < 60000 && world.alive && world.score < 50; frame++) {
        const next = world.obstacles.find(o => o.x + CONFIG.obstacleWidth >= world.x);
        const target = next ? next.gapY + (world.gap - CONFIG.block) / 2 : (height - CONFIG.ground) / 2;
        if (world.y > target + 14 && world.velocity > 0) world = flap(world);
        const previous = world.score;
        world = step(world, random);
        if (world.score > previous && [10, 25, 50].includes(world.score)) milestones.add(world.score);
      }
      assert.equal(world.alive, true, `${width}x${height}, seed ${seed}`);
      assert.equal(world.score, 50);
      assert.deepEqual([...milestones], [10, 25, 50]);
    }
  }
});
