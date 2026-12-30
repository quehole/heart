import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROSE_RINGS,
  createPetalGeometry,
  getPetalAngle,
  getPetalPlacement,
} from '../src/lib/roseGeometry.js';

test('rose uses four progressively smaller overlapping whorls', () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(ROSE_RINGS).map(([name, ring]) => [name, ring.angles.length])),
    { outer: 14, middle: 11, inner: 8, core: 5 },
  );
  assert.ok(ROSE_RINGS.outer.width > ROSE_RINGS.middle.width);
  assert.ok(ROSE_RINGS.middle.width > ROSE_RINGS.inner.width);
  assert.ok(ROSE_RINGS.inner.width > ROSE_RINGS.core.width);
  assert.ok(ROSE_RINGS.outer.length > ROSE_RINGS.middle.length);
  assert.ok(ROSE_RINGS.middle.length > ROSE_RINGS.inner.length);
  assert.ok(ROSE_RINGS.inner.length > ROSE_RINGS.core.length);
});

test('each whorl paints rear petals before the front petals', () => {
  for (const [name, ring] of Object.entries(ROSE_RINGS)) {
    const ordered = ring.angles.map((_, index) => getPetalAngle(name, index));
    const depth = ordered.map((angle) => -Math.cos((angle * Math.PI) / 180));
    for (let i = 1; i < depth.length; i += 1) {
      assert.ok(depth[i] >= depth[i - 1] - 1e-10, `${name} whorl is not depth ordered`);
    }
  }
});

test('generated petal surfaces are closed, finite SVG paths', () => {
  for (const ring of Object.values(ROSE_RINGS)) {
    const geometry = createPetalGeometry(ring.width, ring.length, 0);
    for (const path of Object.values(geometry)) {
      assert.match(path, /^M /);
      if (path === geometry.surface || path === geometry.lowerFold) {
        assert.ok(path.endsWith('Z'));
      }
      assert.doesNotMatch(path, /NaN|Infinity|undefined/);
    }
  }
});

test('individual petal variation changes the outline without invalid geometry', () => {
  const base = createPetalGeometry(106, 126, 0);
  const varied = createPetalGeometry(109, 129, 2);
  assert.notEqual(base.surface, varied.surface);
  assert.notEqual(base.rim, varied.rim);
  assert.notEqual(base.lowerFold, varied.lowerFold);
  assert.notEqual(base.curledLip, varied.curledLip);
  assert.doesNotMatch(varied.surface, /NaN|Infinity/);
});

test('unknown petal coordinates are rejected', () => {
  assert.throws(() => getPetalAngle('missing', 0), RangeError);
  assert.throws(() => getPetalAngle('outer', -1), RangeError);
  assert.throws(() => getPetalAngle('outer', 999), RangeError);
});

test('each petal exposes its own curved lip, ridge, veins and wrinkles', () => {
  const geometry = createPetalGeometry(112, 132, 19);
  for (const key of ['curledLip', 'centralRidge', 'fineVeinLeft', 'fineVeinRight', 'wrinkleA', 'wrinkleB']) {
    assert.match(geometry[key], /^M /, `${key} path is missing`);
    assert.doesNotMatch(geometry[key], /NaN|Infinity|undefined/);
  }
});

test('petal spacing is intentionally uneven instead of a perfect radial rosette', () => {
  for (const [name, ring] of Object.entries(ROSE_RINGS)) {
    const angles = [...ring.angles].sort((a, b) => a - b);
    const gaps = angles.map((angle, index) => {
      const next = angles[(index + 1) % angles.length] + (index === angles.length - 1 ? 360 : 0);
      return next - angle;
    });
    const ratio = Math.max(...gaps) / Math.min(...gaps);
    assert.ok(ratio > 1.35, `${name} whorl is too evenly spaced`);
  }
});

test('petals have individual radial drift, width, length and lean', () => {
  for (const [name, ring] of Object.entries(ROSE_RINGS)) {
    const placements = ring.angles.map((_, index) => getPetalPlacement(name, index));
    assert.ok(placements.some((p) => Math.abs(p.radialOffset) > ring.radialJitter * 0.5));
    assert.ok(placements.some((p) => Math.abs(p.tangentOffset) > ring.tangentJitter * 0.5));
    assert.ok(new Set(placements.map((p) => p.widthScale.toFixed(3))).size > 3);
    assert.ok(new Set(placements.map((p) => p.lengthScale.toFixed(3))).size > 3);
    assert.ok(new Set(placements.map((p) => p.twist.toFixed(2))).size > 3);
  }
});

test('petal placements remain finite and within expected bounds', () => {
  for (const [name, ring] of Object.entries(ROSE_RINGS)) {
    for (let index = 0; index < ring.angles.length; index += 1) {
      const placement = getPetalPlacement(name, index);
      for (const value of Object.values(placement)) {
        assert.ok(Number.isFinite(Number(value)), `${name}[${index}] contains a non-finite placement`);
      }
      assert.ok(Math.abs(placement.radialOffset) <= ring.radialJitter);
      assert.ok(Math.abs(placement.tangentOffset) <= ring.tangentJitter + 4.5 * ({ outer: 1, middle: 0.68, inner: 0.42, core: 0.24 }[name]));
      assert.ok(placement.widthScale >= 0.84 && placement.widthScale <= 1.18);
      assert.ok(placement.lengthScale >= 0.82 && placement.lengthScale <= 1.24);
    }
  }
});
test('the outer bloom has a deliberately directional silhouette', () => {
  const placements = ROSE_RINGS.outer.angles.map((_, index) => getPetalPlacement('outer', index));
  const reaches = placements.map((placement) => placement.lengthScale);
  assert.ok(Math.max(...reaches) - Math.min(...reaches) > 0.12);
  assert.ok(reaches.some((reach) => reach > 1.04));
  assert.ok(reaches.some((reach) => reach < 0.94));
});

