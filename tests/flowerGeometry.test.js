import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLOWER_PATH,
  FLOWER_POINTS,
  HEART_PATH,
  HEART_POINTS,
  interpolateShape,
} from '../src/lib/flowerGeometry.js';

test('heart and flower use matching point counts for a continuous morph', () => {
  assert.equal(HEART_POINTS.length, 120);
  assert.equal(FLOWER_POINTS.length, HEART_POINTS.length);
});

test('generated outlines are closed SVG paths', () => {
  assert.match(HEART_PATH, /^M /);
  assert.match(FLOWER_PATH, /^M /);
  assert.ok(HEART_PATH.endsWith(' Z'));
  assert.ok(FLOWER_PATH.endsWith(' Z'));
});

test('morph endpoints preserve the original heart and final flower geometry', () => {
  assert.equal(interpolateShape(0), HEART_PATH);
  assert.equal(interpolateShape(1), FLOWER_PATH);
});

test('intermediate progress produces a distinct, finite outline', () => {
  const halfway = interpolateShape(0.5);
  assert.notEqual(halfway, HEART_PATH);
  assert.notEqual(halfway, FLOWER_PATH);
  assert.doesNotMatch(halfway, /NaN|Infinity/);
});

test('progress is clamped to the valid range', () => {
  assert.equal(interpolateShape(-1), HEART_PATH);
  assert.equal(interpolateShape(2), FLOWER_PATH);
});

test('the first flower point stays aligned with the heart top cleft', () => {
  assert.ok(Math.abs(FLOWER_POINTS[0].x - 240) < 0.001);
  assert.ok(FLOWER_POINTS[0].y < 130);
});
