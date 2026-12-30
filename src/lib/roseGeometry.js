export const ROSE_RINGS = {
  outer: {
    radius: 39,
    width: 118,
    length: 142,
    angles: [-158, -135, -111, -88, -62, -38, -12, 14, 36, 61, 83, 109, 132, 158],
    twist: 9,
    radialJitter: 8.5,
    tangentJitter: 12,
    widthVariance: 0.14,
    lengthVariance: 0.15,
    delay: 4.02,
    stagger: 0.078,
    duration: 2.55,
    seed: 13,
  },
  middle: {
    radius: 27,
    width: 98,
    length: 120,
    angles: [-160, -135, -101, -67, -31, 1, 29, 61, 94, 128, 161],
    twist: 25,
    radialJitter: 5.8,
    tangentJitter: 8,
    widthVariance: 0.12,
    lengthVariance: 0.13,
    delay: 3.16,
    stagger: 0.09,
    duration: 2.2,
    seed: 29,
  },
  inner: {
    radius: 15,
    width: 76,
    length: 97,
    angles: [-160, -125, -70, -32, 16, 52, 104, 148],
    twist: 42,
    radialJitter: 3.8,
    tangentJitter: 5,
    widthVariance: 0.09,
    lengthVariance: 0.1,
    delay: 2.48,
    stagger: 0.102,
    duration: 1.82,
    seed: 47,
  },
  core: {
    radius: 5,
    width: 56,
    length: 72,
    angles: [-158, -110, -25, 35, 130],
    twist: 56,
    radialJitter: 2,
    tangentJitter: 2.5,
    widthVariance: 0.07,
    lengthVariance: 0.08,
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

export function getPetalAngle(ring, index) {
  const layout = ROSE_RINGS[ring];
  if (!layout || !Number.isInteger(index) || index < 0 || index >= layout.angles.length) {
    throw new RangeError(`Unknown rose petal: ${ring}[${index}]`);
  }

  return [...layout.angles].sort(
    (a, b) => Math.cos((b * Math.PI) / 180) - Math.cos((a * Math.PI) / 180),
  )[index];
}

function angularDistance(angle, centre) {
  return ((angle - centre + 540) % 360) - 180;
}

function angularLobe(angle, centre, spread) {
  const distance = angularDistance(angle, centre);
  return Math.exp(-0.5 * (distance / spread) ** 2);
}

/**
 * A restrained growth bias gives the outer edge a little natural variation
 * without pulling the whole bloom into a visibly lopsided shape.
 */
function silhouetteBias(angle) {
  return (
    0.13 * angularLobe(angle, 43, 38) +
    0.055 * angularLobe(angle, 137, 46) -
    0.095 * angularLobe(angle, -104, 40) -
    0.045 * angularLobe(angle, -7, 34)
  );
}

/**
 * Keeps each petal individual while preserving a full, balanced bloom.
 * Most variation stays in the petal itself, with only small placement offsets.
 */
export function getPetalPlacement(ring, index) {
  const layout = ROSE_RINGS[ring];
  if (!layout || !Number.isInteger(index) || index < 0 || index >= layout.angles.length) {
    throw new RangeError(`Unknown rose petal: ${ring}[${index}]`);
  }

  const seed = layout.seed + index * 7;
  const baseAngle = getPetalAngle(ring, index);
  const bias = silhouetteBias(baseAngle);
  const influence = { outer: 1, middle: 0.68, inner: 0.42, core: 0.24 }[ring];

  return {
    angle: baseAngle + noise(seed, 23) * (ring === 'outer' ? 4.8 : 3.6) + bias * 1.8,
    radialOffset: noise(seed, 11) * layout.radialJitter + bias * layout.radius * 0.1,
    tangentOffset: noise(seed, 12) * layout.tangentJitter + bias * 4.5 * influence,
    twist: layout.twist + noise(seed, 13) * (ring === 'outer' ? 12 : 8) + bias * 4,
    widthScale: clamp(
      1 + noise(seed, 14) * layout.widthVariance + bias * influence * 0.055,
      0.84,
      1.18,
    ),
    lengthScale: clamp(
      1 + noise(seed, 15) * layout.lengthVariance + bias * influence * 0.28,
      0.82,
      1.24,
    ),
    lean: noise(seed, 16) * (ring === 'outer' ? 6 : 4) + bias * 5,
    sway: noise(seed, 17) * 0.16,
    settleDelay: (Math.abs(noise(seed, 18)) * 4.2).toFixed(2),
  };
}

/**
 * Creates a cupped petal with an asymmetric, ruffled rim and a rolled edge.
 * The outline is deterministic, but every seed produces a subtly different profile.
 */
export function createPetalGeometry(width, length, seed = 0) {
  if (!Number.isFinite(width) || !Number.isFinite(length) || width <= 0 || length <= 0) {
    throw new RangeError('Petal width and length must be positive finite numbers.');
  }

  const n = round;
  const left = clamp(0.79 + noise(seed, 1) * 0.07, 0.68, 0.88);
  const right = clamp(0.76 + noise(seed, 2) * 0.08, 0.66, 0.86);
  const shoulder = clamp(0.34 + noise(seed, 3) * 0.08, 0.25, 0.43);
  const crownLift = noise(seed, 4) * length * 0.065;
  const notch = clamp(0.05 + noise(seed, 5) * 0.04, 0.008, 0.09);
  const base = length * (0.16 + noise(seed, 6) * 0.022);
  const leftCurl = noise(seed, 7) * width * 0.075;
  const rightCurl = noise(seed, 8) * width * 0.085;
  const edgeWave = noise(seed, 9) * length * 0.045;
  const asymmetry = noise(seed, 10) * width * 0.09;
  const cup = 1 + noise(seed, 11) * 0.08;

  const surface = [
    `M 0 ${n(base)}`,
    `C ${n(-width * 0.2)} ${n(base * 0.72)} ${n(-width * 0.57)} ${n(-length * 0.02)} ${n(-width * left)} ${n(-length * 0.28)}`,
    `C ${n(-width * 0.99 + leftCurl)} ${n(-length * 0.52)} ${n(-width * 0.94)} ${n(-length * 0.72 + edgeWave)} ${n(-width * 0.79)} ${n(-length * 0.84)}`,
    `C ${n(-width * 0.72)} ${n(-length * 0.99)} ${n(-width * 0.57)} ${n(-length * 1.035 + crownLift)} ${n(-width * shoulder)} ${n(-length * 0.94 + crownLift)}`,
    `C ${n(-width * 0.45)} ${n(-length * 1.025 + edgeWave)} ${n(-width * 0.27)} ${n(-length * 1.075)} ${n(-width * 0.12)} ${n(-length * (0.91 + notch))}`,
    `C ${n(-width * 0.035)} ${n(-length * 0.82)} ${n(width * 0.025)} ${n(-length * 0.84)} ${n(width * (0.11 + notch))} ${n(-length * 0.93)}`,
    `C ${n(width * 0.29)} ${n(-length * 1.065 + crownLift * 0.42)} ${n(width * 0.55 + asymmetry)} ${n(-length * 1.01)} ${n(width * right)} ${n(-length * 0.75)}`,
    `C ${n(width * 0.95 + rightCurl)} ${n(-length * 0.48)} ${n(width * 0.76)} ${n(-length * 0.16)} ${n(width * 0.4)} ${n(base * 0.18)}`,
    `C ${n(width * 0.2)} ${n(base + length * 0.08 * cup)} ${n(width * 0.055)} ${n(base + length * 0.09)} 0 ${n(base)} Z`,
  ].join(' ');

  const lowerFold = [
    `M ${n(-width * left)} ${n(-length * 0.28)}`,
    `C ${n(-width * 0.61)} ${n(-length * 0.04)} ${n(-width * 0.26)} ${n(base * 0.92)} 0 ${n(base)}`,
    `C ${n(width * 0.28)} ${n(base + length * 0.075)} ${n(width * 0.54)} ${n(-length * 0.035)} ${n(width * right)} ${n(-length * 0.75)}`,
    `C ${n(width * 0.68)} ${n(-length * 0.2)} ${n(width * 0.32)} ${n(base + length * 0.15)} ${n(-width * 0.04)} ${n(base + length * 0.14)}`,
    `C ${n(-width * 0.39)} ${n(base + length * 0.105)} ${n(-width * 0.72)} ${n(-length * 0.02)} ${n(-width * left)} ${n(-length * 0.28)} Z`,
  ].join(' ');

  const curledLip = [
    `M ${n(-width * (0.63 + noise(seed, 19) * 0.035))} ${n(-length * 0.65)}`,
    `C ${n(-width * 0.53)} ${n(-length * 0.92)} ${n(-width * 0.24)} ${n(-length * 1.02)} ${n(-width * (0.075 + notch * 0.2))} ${n(-length * 0.86)}`,
    `C ${n(width * 0.04)} ${n(-length * 0.76)} ${n(width * 0.09)} ${n(-length * 0.69)} ${n(width * 0.2)} ${n(-length * 0.72)}`,
    `C ${n(width * 0.37)} ${n(-length * 0.98)} ${n(width * (0.62 + noise(seed, 20) * 0.04))} ${n(-length * 0.97)} ${n(width * 0.73)} ${n(-length * 0.75)}`,
  ].join(' ');

  const rim = [
    `M ${n(-width * shoulder)} ${n(-length * 0.94 + crownLift)}`,
    `C ${n(-width * 0.45)} ${n(-length * 1.025 + edgeWave)} ${n(-width * 0.27)} ${n(-length * 1.075)} ${n(-width * 0.12)} ${n(-length * (0.91 + notch))}`,
    `C ${n(-width * 0.035)} ${n(-length * 0.82)} ${n(width * 0.025)} ${n(-length * 0.84)} ${n(width * (0.11 + notch))} ${n(-length * 0.93)}`,
    `C ${n(width * 0.29)} ${n(-length * 1.065 + crownLift * 0.42)} ${n(width * 0.55 + asymmetry)} ${n(-length * 1.01)} ${n(width * right)} ${n(-length * 0.75)}`,
  ].join(' ');

  const centralRidge = [
    `M ${n(width * noise(seed, 21) * 0.035)} ${n(base * 0.75)}`,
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
