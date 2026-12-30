export const ROSE_RINGS = {
  outer: {
    radius: 39,
    width: 116,
    length: 137,
    angles: [-98, -75, -49, -25, 2, 27, 51, 78, 101, 127, 151, 176, 202, 226, 251],
    twist: 12,
    delay: 4.02,
    stagger: 0.078,
    duration: 2.55,
    seed: 13,
  },
  middle: {
    radius: 27,
    width: 96,
    length: 116,
    angles: [-111, -81, -55, -28, 4, 32, 62, 91, 119, 149, 179, 211],
    twist: 27,
    delay: 3.16,
    stagger: 0.09,
    duration: 2.2,
    seed: 29,
  },
  inner: {
    radius: 14,
    width: 74,
    length: 94,
    angles: [-119, -77, -37, 4, 43, 82, 123, 164, 207],
    twist: 43,
    delay: 2.48,
    stagger: 0.102,
    duration: 1.82,
    seed: 47,
  },
  core: {
    radius: 5,
    width: 53,
    length: 70,
    angles: [-116, -52, 15, 78, 145, 211],
    twist: 58,
    delay: 1.92,
    stagger: 0.12,
    duration: 1.55,
    seed: 71,
  },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (value) => Number(value.toFixed(2));

function noise(seed, salt = 0) {
  const value = Math.sin((seed + 1) * 127.1 + salt * 311.7) * 43758.5453123;
  return (value - Math.floor(value)) * 2 - 1;
}

/**
 * Builds a one-piece cupped rose petal with an uneven, lightly ruffled rim.
 * Geometry is deterministic so the same petal remains stable between renders.
 */
export function createPetalGeometry(width, length, seed = 0) {
  if (!Number.isFinite(width) || !Number.isFinite(length) || width <= 0 || length <= 0) {
    throw new RangeError('Petal width and length must be positive finite numbers.');
  }

  const n = round;
  const left = clamp(0.79 + noise(seed, 1) * 0.045, 0.72, 0.86);
  const right = clamp(0.77 + noise(seed, 2) * 0.05, 0.69, 0.85);
  const shoulder = clamp(0.34 + noise(seed, 3) * 0.055, 0.27, 0.41);
  const crownLift = noise(seed, 4) * length * 0.045;
  const notch = clamp(0.045 + noise(seed, 5) * 0.035, 0.012, 0.08);
  const base = length * (0.16 + noise(seed, 6) * 0.018);
  const leftCurl = noise(seed, 7) * width * 0.055;
  const rightCurl = noise(seed, 8) * width * 0.06;
  const asymmetry = noise(seed, 9) * width * 0.06;

  const surface = [
    `M 0 ${n(base)}`,
    `C ${n(-width * 0.2)} ${n(base * 0.72)} ${n(-width * 0.57)} ${n(-length * 0.02)} ${n(-width * left)} ${n(-length * 0.28)}`,
    `C ${n(-width * 0.99 + leftCurl)} ${n(-length * 0.52)} ${n(-width * 0.94)} ${n(-length * 0.82)} ${n(-width * shoulder)} ${n(-length * 0.94 + crownLift)}`,
    `C ${n(-width * 0.48)} ${n(-length * 1.045)} ${n(-width * 0.2)} ${n(-length * 0.99)} ${n(-width * 0.085)} ${n(-length * (0.86 + notch))}`,
    `C ${n(-width * 0.015)} ${n(-length * 0.79)} ${n(width * 0.015)} ${n(-length * 0.82)} ${n(width * (0.09 + notch))} ${n(-length * 0.91)}`,
    `C ${n(width * 0.27)} ${n(-length * 1.035 + crownLift * 0.35)} ${n(width * 0.55 + asymmetry)} ${n(-length * 0.98)} ${n(width * right)} ${n(-length * 0.74)}`,
    `C ${n(width * 0.94 + rightCurl)} ${n(-length * 0.48)} ${n(width * 0.76)} ${n(-length * 0.16)} ${n(width * 0.4)} ${n(base * 0.18)}`,
    `C ${n(width * 0.2)} ${n(base + length * 0.08)} ${n(width * 0.055)} ${n(base + length * 0.09)} 0 ${n(base)} Z`,
  ].join(' ');

  const lowerFold = [
    `M ${n(-width * left)} ${n(-length * 0.28)}`,
    `C ${n(-width * 0.61)} ${n(-length * 0.04)} ${n(-width * 0.26)} ${n(base * 0.92)} 0 ${n(base)}`,
    `C ${n(width * 0.28)} ${n(base + length * 0.075)} ${n(width * 0.54)} ${n(-length * 0.035)} ${n(width * right)} ${n(-length * 0.74)}`,
    `C ${n(width * 0.68)} ${n(-length * 0.2)} ${n(width * 0.32)} ${n(base + length * 0.15)} ${n(-width * 0.04)} ${n(base + length * 0.14)}`,
    `C ${n(-width * 0.39)} ${n(base + length * 0.105)} ${n(-width * 0.72)} ${n(-length * 0.02)} ${n(-width * left)} ${n(-length * 0.28)} Z`,
  ].join(' ');

  const curledLip = [
    `M ${n(-width * 0.64)} ${n(-length * 0.67)}`,
    `C ${n(-width * 0.52)} ${n(-length * 0.92)} ${n(-width * 0.24)} ${n(-length * 1.005)} ${n(-width * 0.075)} ${n(-length * 0.86)}`,
    `C ${n(width * 0.04)} ${n(-length * 0.77)} ${n(width * 0.07)} ${n(-length * 0.7)} ${n(width * 0.19)} ${n(-length * 0.72)}`,
    `C ${n(width * 0.36)} ${n(-length * 0.98)} ${n(width * 0.63)} ${n(-length * 0.96)} ${n(width * 0.73)} ${n(-length * 0.74)}`,
  ].join(' ');

  const rim = [
    `M ${n(-width * shoulder)} ${n(-length * 0.94 + crownLift)}`,
    `C ${n(-width * 0.48)} ${n(-length * 1.045)} ${n(-width * 0.2)} ${n(-length * 0.99)} ${n(-width * 0.085)} ${n(-length * (0.86 + notch))}`,
    `C ${n(width * 0.015)} ${n(-length * 0.82)} ${n(width * 0.09)} ${n(-length * 0.91)} ${n(width * 0.27)} ${n(-length * 1.035 + crownLift * 0.35)}`,
    `C ${n(width * 0.55 + asymmetry)} ${n(-length * 0.98)} ${n(width * right)} ${n(-length * 0.74)} ${n(width * 0.73)} ${n(-length * 0.48)}`,
  ].join(' ');

  const centralRidge = [
    `M ${n(width * noise(seed, 10) * 0.025)} ${n(base * 0.75)}`,
    `C ${n(-width * 0.13)} ${n(-length * 0.16)} ${n(width * 0.02)} ${n(-length * 0.52)} ${n(width * 0.12)} ${n(-length * 0.78)}`,
  ].join(' ');

  const fineVeinLeft = [
    `M ${n(-width * 0.04)} ${n(-length * 0.23)}`,
    `C ${n(-width * 0.18)} ${n(-length * 0.4)} ${n(-width * 0.34)} ${n(-length * 0.5)} ${n(-width * 0.48)} ${n(-length * 0.58)}`,
  ].join(' ');
  const fineVeinRight = [
    `M ${n(width * 0.03)} ${n(-length * 0.3)}`,
    `C ${n(width * 0.2)} ${n(-length * 0.42)} ${n(width * 0.36)} ${n(-length * 0.49)} ${n(width * 0.53)} ${n(-length * 0.56)}`,
  ].join(' ');

  const wrinkleA = `M ${n(-width * 0.48)} ${n(-length * 0.34)} C ${n(-width * 0.32)} ${n(-length * 0.2)} ${n(-width * 0.22)} ${n(-length * 0.08)} ${n(-width * 0.08)} ${n(base * 0.4)}`;
  const wrinkleB = `M ${n(width * 0.45)} ${n(-length * 0.41)} C ${n(width * 0.28)} ${n(-length * 0.2)} ${n(width * 0.2)} ${n(-length * 0.08)} ${n(width * 0.08)} ${n(base * 0.52)}`;

  return {
    surface,
    lowerFold,
    curledLip,
    rim,
    centralRidge,
    fineVeinLeft,
    fineVeinRight,
    wrinkleA,
    wrinkleB,
  };
}

export function getPetalAngle(ring, index) {
  const layout = ROSE_RINGS[ring];
  if (!layout || !Number.isInteger(index) || index < 0 || index >= layout.angles.length) {
    throw new RangeError(`Unknown rose petal: ${ring}[${index}]`);
  }

  return [...layout.angles].sort(
    (a, b) => Math.cos((b * Math.PI) / 180) - Math.cos((a * Math.PI) / 180),
  )[index];
}
