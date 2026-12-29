import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCK_COLORS, DEFAULT_COLOR, getBlockColor, isBlockColorId } from '../src/theme/blockColors.ts';

test('block color presets have unique IDs and complete palettes', () => {
  assert.equal(BLOCK_COLORS.length, 8);
  assert.equal(new Set(BLOCK_COLORS.map(c => c.id)).size, BLOCK_COLORS.length);
  for (const color of BLOCK_COLORS) {
    assert.ok(isBlockColorId(color.id));
    assert.equal(getBlockColor(color.id), color);
    for (const hex of [color.body, color.edge, color.shine, color.trail]) {
      assert.match(hex, /^#[0-9A-F]{6}$/i);
    }
  }
});

test('invalid saved color preferences fall back to sunshine', () => {
  assert.equal(isBlockColorId(null), false);
  assert.equal(isBlockColorId('unknown'), false);
  assert.equal(getBlockColor(DEFAULT_COLOR).id, 'sunshine');
});
