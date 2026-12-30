const ROSE_RINGS = {
  outer: { radius: 38, width: 106, length: 126, angles: [-96,-72,-48,-24,0,24,48,72,96,120,144,168,192,216,240], twist: 19, delay: 4.05, stagger: .072, duration: 2.45 },
  middle: { radius: 27, width: 91, length: 111, angles: [-108,-78,-48,-18,12,42,72,102,132,162,192,222], twist: 31, delay: 3.25, stagger: .084, duration: 2.1 },
  inner: { radius: 15, width: 71, length: 88, angles: [-112,-72,-32,8,48,88,128,168,208], twist: 43, delay: 2.55, stagger: .096, duration: 1.8 },
  core: { radius: 5, width: 49, length: 64, angles: [-106,-46,14,74,134,194], twist: 56, delay: 2.08, stagger: .11, duration: 1.55 },
};

export function createPetalGeometry(width, length, variation) {
  const n = (v) => Number(v.toFixed(2));
  const base = length * .17;
  const left = width * (.83 + variation * .012);
  const right = width * (.79 - variation * .009);
  const crown = length * (1 + variation * .012);
  const notch = length * (.83 + variation * .008);
  const surface = [
    `M 0 ${n(base)}`,
    `C ${n(-width*.28)} ${n(base-5)} ${n(-left*.78)} ${n(-length*.23)} ${n(-left)} ${n(-length*.5)}`,
    `C ${n(-width*1.04)} ${n(-length*.77)} ${n(-width*.72)} ${n(-crown)} ${n(-width*.37)} ${n(-crown*.98)}`,
    `C ${n(-width*.12)} ${n(-crown*1.02)} ${n(width*.04)} ${n(-notch)} ${n(width*.25)} ${n(-length*.78)}`,
    `C ${n(width*.43)} ${n(-crown*1.03)} ${n(width*.76)} ${n(-length*.98)} ${n(right)} ${n(-length*.73)}`,
    `C ${n(width*1.01)} ${n(-length*.43)} ${n(width*.69)} ${n(-length*.14)} ${n(width*.39)} ${n(base*.22)}`,
    `C ${n(width*.2)} ${n(base+11)} ${n(width*.07)} ${n(base+14)} 0 ${n(base)} Z`,
  ].join(' ');
  const shade = `M ${n(-left)} ${n(-length*.5)} C ${n(-width*.55)} ${n(-length*.1)} ${n(-width*.18)} ${n(base+4)} 0 ${n(base)} C ${n(width*.2)} ${n(base+9)} ${n(width*.39)} ${n(base*.22)} ${n(right)} ${n(-length*.73)} C ${n(width*.7)} ${n(-length*.19)} ${n(width*.31)} ${n(base+21)} ${n(-width*.05)} ${n(base+19)} C ${n(-width*.4)} ${n(base+12)} ${n(-width*.76)} ${n(-length*.13)} ${n(-left)} ${n(-length*.5)} Z`;
  const rim = `M ${n(-width*.37)} ${n(-crown*.98)} C ${n(-width*.12)} ${n(-crown*1.02)} ${n(width*.04)} ${n(-notch)} ${n(width*.25)} ${n(-length*.78)} C ${n(width*.43)} ${n(-crown*1.03)} ${n(width*.76)} ${n(-length*.98)} ${n(right)} ${n(-length*.73)}`;
  const ridge = `M ${n(-width*.04)} ${n(base*.55)} C ${n(-width*.14)} ${n(-length*.12)} ${n(-width*.04)} ${n(-length*.53)} ${n(width*.17)} ${n(-length*.79)}`;
  const wrinkleA = `M ${n(-width*.34)} ${n(-length*.38)} C ${n(-width*.2)} ${n(-length*.24)} ${n(-width*.12)} ${n(-length*.08)} ${n(-width*.04)} ${n(base*.12)}`;
  const wrinkleB = `M ${n(width*.36)} ${n(-length*.43)} C ${n(width*.24)} ${n(-length*.23)} ${n(width*.16)} ${n(-length*.05)} ${n(width*.08)} ${n(base*.24)}`;
  return { surface, shade, rim, ridge, wrinkleA, wrinkleB };
}

export function getPetalAngle(ring, index) {
  const layout = ROSE_RINGS[ring];
  if (!layout || !Number.isInteger(index) || index < 0 || index >= layout.angles.length) {
    throw new RangeError(`Unknown rose petal: ${ring}[${index}]`);
  }
  return [...layout.angles].sort(
    (a, b) => Math.sin((a * Math.PI) / 180) - Math.sin((b * Math.PI) / 180),
  )[index];
}

export { ROSE_RINGS };
