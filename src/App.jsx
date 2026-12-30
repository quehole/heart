import { useEffect, useRef, useState } from 'react';

const ROSE_RINGS = {
  outer: { radius: 38, width: 106, length: 126, angles: [-96,-72,-48,-24,0,24,48,72,96,120,144,168,192,216,240], twist: 19, delay: 4.05, stagger: .072, duration: 2.45 },
  middle: { radius: 27, width: 91, length: 111, angles: [-108,-78,-48,-18,12,42,72,102,132,162,192,222], twist: 31, delay: 3.25, stagger: .084, duration: 2.1 },
  inner: { radius: 15, width: 71, length: 88, angles: [-112,-72,-32,8,48,88,128,168,208], twist: 43, delay: 2.55, stagger: .096, duration: 1.8 },
  core: { radius: 5, width: 49, length: 64, angles: [-106,-46,14,74,134,194], twist: 56, delay: 2.08, stagger: .11, duration: 1.55 },
};

function petalGeometry(width, length, variation) {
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

const POLLEN = Array.from({ length: 24 }, (_, i) => ({
  x: 400 + Math.cos(i*2.399)*(96+(i%5)*13), y: 326 + Math.sin(i*2.399)*(92+(i%5)*13),
  dx: Math.cos(i*2.399)*(25+(i%4)*10), dy: Math.sin(i*2.399)*(31+(i%3)*12)-13,
  delay: 5.1+(i%9)*.19, radius: 1+(i%3)*.55,
}));

const POLLEN = Array.from({ length: 30 }, (_, i) => ({
  x: 400 + Math.cos(i * 2.399) * (92 + (i % 5) * 12),
  y: 326 + Math.sin(i * 2.399) * (88 + (i % 5) * 12),
  dx: Math.cos(i * 2.399) * (30 + (i % 4) * 11),
  dy: Math.sin(i * 2.399) * (36 + (i % 3) * 13) - 15,
  delay: 4.6 + (i % 9) * 0.16,
  radius: 1.1 + (i % 3) * 0.6,
}));

function Petal({ index, ring }) {
  const layout = ROSE_RINGS[ring];
  const angle = [...layout.angles].sort((a,b) => Math.sin(a*Math.PI/180)-Math.sin(b*Math.PI/180))[index];
  const widthVariation = 1 + ((((index*7)%7)-3)*.035);
  const lengthVariation = 1 + ((((index*5)%5)-2)*.026);
  const radialVariation = ((index*3)%5-2)*1.65;
  const twist = layout.twist + (((index*3)%7)-3)*3.2;
  const delay = layout.delay + ((index*7)%layout.angles.length)*layout.stagger;
  const sway = (((index*11)%7)-3)*.085;
  const geo = petalGeometry(layout.width*widthVariation,layout.length*lengthVariation,(index%5)-2);
  return (
    <g className={`rose-petal rose-petal--${ring}`} transform={`translate(400 326) rotate(${angle}) translate(0 ${-(layout.radius+radialVariation)}) rotate(${twist})`}>
      <g className="rose-petal__motion" style={{
        '--delay': `${delay}s`, '--duration': `${layout.duration+(index%3)*.12}s`,
        '--twist': `${twist}deg`, '--twist-reverse': `${-twist*.72}deg`,
        '--twist-soft': `${twist*.32}deg`, '--sway': `${sway}deg`,
      }}>
        <path className="rose-petal__surface" d={geo.surface} />
        <path className="rose-petal__light" d={geo.surface} />
        <path className="rose-petal__shade" d={geo.shade} />
        <path className="rose-petal__texture" d={geo.surface} />
        <path className="rose-petal__rim" d={geo.rim} />
        <path className="rose-petal__ridge" d={geo.ridge} />
        <path className="rose-petal__wrinkle rose-petal__wrinkle--a" d={geo.wrinkleA} />
        <path className="rose-petal__wrinkle rose-petal__wrinkle--b" d={geo.wrinkleB} />
      </g>
    </g>
  );
}

function Heart() {
  return (
    <g transform="translate(400 326)">
      <g className="heart">
        <path d="M 0 106 C -28 83 -157 -3 -157 -105 C -157 -190 -47 -211 0 -128 C 47 -211 157 -190 157 -105 C 157 -3 28 83 0 106 Z" fill="url(#heart-gradient)" />
        <path d="M -104 -127 C -94 -169 -48 -176 -24 -154" fill="none" stroke="#fff1e8" strokeWidth="9" strokeLinecap="round" opacity=".52" />
        <path d="M 0 88 C -44 48 -129 -18 -129 -103" fill="none" stroke="#a94361" strokeWidth="3" opacity=".22" />
      </g>
    </g>
  );
}

function RoseCentre() {
  return (
    <g transform="translate(400 326)">
      <g className="rose-centre">
        <ellipse className="rose-centre__occlusion" cx="0" cy="4" rx="36" ry="31" />
        <path className="rose-centre__back-fold" d="M -30 17 C -48 -7 -30 -42 -4 -50 C 21 -58 45 -41 47 -17 C 50 8 27 30 5 26 C 26 15 30 -3 18 -15 C 4 -30 -18 -19 -17 -1 C -16 7 -10 13 -3 14 C -16 25 -25 24 -30 17 Z" />
        <path className="rose-centre__cup" d="M -5 34 C -28 22 -40 -2 -29 -24 C -19 -46 8 -56 29 -42 C 49 -29 52 -1 34 17 C 19 31 -4 28 -14 12 C -22 -2 -13 -19 2 -22 C 17 -25 28 -12 24 1 C 21 13 8 18 -1 11 C -9 5 -8 -5 0 -9 C 7 -13 15 -7 13 0 C 27 -6 26 -25 12 -32 C -5 -40 -25 -28 -24 -10 C -23 5 -14 18 -5 34 Z" />
        <path className="rose-centre__curl" d="M -4 -27 C 8 -43 28 -38 35 -24 C 42 -10 32 5 20 8 C 11 10 5 3 9 -4 C 12 -10 21 -9 22 -3 C 29 -15 17 -26 5 -20" />
        <path className="rose-centre__glint" d="M -19 -30 C -10 -46 10 -48 24 -36" />
        <path className="rose-centre__front-shadow" d="M -28 17 C -12 32 14 33 30 16" />
      </g>
    </g>
  );
}

export default function App() {
  const [phase, setPhase] = useState('resting');
  const timer = useRef(null);
  const reducedMotion = useRef(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion.current = media.matches;
    const update = () => { reducedMotion.current = media.matches; };
    media.addEventListener?.('change', update);
    return () => {
      media.removeEventListener?.('change', update);
      window.clearTimeout(timer.current);
    };
  }, []);

  const bloom = () => {
    if (phase !== 'resting') return;
    if (reducedMotion.current) {
      setPhase('bloomed');
      return;
    }
    setPhase('blooming');
    timer.current = window.setTimeout(() => setPhase('bloomed'), 8900);
  };

  return (
    <main className={`scene scene--${phase}`}>
      <div className="ambient ambient--one" aria-hidden="true" />
      <div className="ambient ambient--two" aria-hidden="true" />
      <div className="ambient-grain" aria-hidden="true" />
      <button
        className="artwork"
        type="button"
        onClick={bloom}
        disabled={phase !== 'resting'}
        aria-label="Open the heart"
      >
        <svg className="botanical" viewBox="0 0 800 900" role="img" aria-label="A heart opening into a red rose">
          <defs>
            <linearGradient id="heart-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffaaa9" />
              <stop offset=".48" stopColor="#e86e83" />
              <stop offset="1" stopColor="#a93e62" />
            </linearGradient>
            <linearGradient id="rose-outer-gradient" x1=".08" y1="0" x2=".86" y2="1">
              <stop offset="0" stopColor="#ff7468" />
              <stop offset=".18" stopColor="#e83a4c" />
              <stop offset=".48" stopColor="#b70c30" />
              <stop offset=".78" stopColor="#72051f" />
              <stop offset="1" stopColor="#3e0316" />
            </linearGradient>
            <linearGradient id="rose-mid-gradient" x1=".12" y1="0" x2=".9" y2="1">
              <stop offset="0" stopColor="#ff897c" />
              <stop offset=".22" stopColor="#e83b4d" />
              <stop offset=".62" stopColor="#af082d" />
              <stop offset="1" stopColor="#4c041b" />
            </linearGradient>
            <linearGradient id="rose-inner-gradient" x1=".12" y1="0" x2=".85" y2="1">
              <stop offset="0" stopColor="#ff9a8b" />
              <stop offset=".28" stopColor="#d91a40" />
              <stop offset=".68" stopColor="#8c0628" />
              <stop offset="1" stopColor="#390316" />
            </linearGradient>
            <linearGradient id="rose-edge-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd0c5" stopOpacity=".9" />
              <stop offset=".45" stopColor="#ff9a91" stopOpacity=".48" />
              <stop offset="1" stopColor="#ffb0a5" stopOpacity=".06" />
            </linearGradient>
            <linearGradient id="rose-fold-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#77051e" stopOpacity=".05" />
              <stop offset="1" stopColor="#430316" stopOpacity=".7" />
            </linearGradient>
            <linearGradient id="stem-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#526e55" />
              <stop offset=".5" stopColor="#91a879" />
              <stop offset="1" stopColor="#49694f" />
            </linearGradient>
            <linearGradient id="bud-gradient" x1=".15" y1="0" x2=".88" y2="1">
              <stop offset="0" stopColor="#ff766e" />
              <stop offset=".44" stopColor="#c90d32" />
              <stop offset="1" stopColor="#60051d" />
            </linearGradient>
            <linearGradient id="rose-backlit-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffb0a2" stopOpacity=".52" /><stop offset=".34" stopColor="#f14b57" stopOpacity=".14" /><stop offset="1" stopColor="#5b061d" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="rose-surface-light" cx=".34" cy=".16" r=".92">
              <stop offset="0" stopColor="#ffb3a5" stopOpacity=".52" /><stop offset=".3" stopColor="#ff6c68" stopOpacity=".17" /><stop offset=".72" stopColor="#f52a49" stopOpacity="0" /><stop offset="1" stopColor="#390317" stopOpacity=".2" />
            </radialGradient>
            <linearGradient id="rose-surface-shadow" x1="0" y1="0" x2=".2" y2="1">
              <stop offset="0" stopColor="#5a041d" stopOpacity="0" /><stop offset=".58" stopColor="#61051e" stopOpacity=".08" /><stop offset="1" stopColor="#24000e" stopOpacity=".52" />
            </linearGradient>
            <linearGradient id="rose-core-gradient" x1=".12" y1="0" x2=".88" y2="1">
              <stop offset="0" stopColor="#f34a4f" /><stop offset=".28" stopColor="#bb1033" /><stop offset=".68" stopColor="#72051f" /><stop offset="1" stopColor="#310312" />
            </linearGradient>
            <linearGradient id="rose-core-fold-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff9a8b" stopOpacity=".78" /><stop offset=".42" stopColor="#a50a2c" stopOpacity=".35" /><stop offset="1" stopColor="#28010f" stopOpacity=".82" />
            </linearGradient>
            <filter id="rose-grain-filter"><feTurbulence type="fractalNoise" baseFrequency=".035 .17" numOctaves="2" seed="13" /><feColorMatrix type="saturate" values="0" /></filter>
            <pattern id="rose-fiber" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#fff" filter="url(#rose-grain-filter)" opacity=".2" /></pattern>
            <filter id="rose-contact-shadow" x="-35%" y="-38%" width="170%" height="180%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="5.2" result="blur" /><feOffset in="blur" dy="6" result="offset" />
              <feComponentTransfer in="offset" result="soft-shadow"><feFuncA type="linear" slope=".42" /></feComponentTransfer>
              <feMerge><feMergeNode in="soft-shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="rose-core-shadow" x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="blur" /><feOffset dy="5" in="blur" result="offset" />
              <feComponentTransfer in="offset"><feFuncA type="linear" slope=".55" /></feComponentTransfer>
              <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="halo-gradient">
              <stop offset="0" stopColor="#ffb4a9" stopOpacity=".48" />
              <stop offset=".55" stopColor="#e95b63" stopOpacity=".13" />
              <stop offset="1" stopColor="#e95b63" stopOpacity="0" />
            </radialGradient>
            <filter id="rose-soft-shadow" x="-45%" y="-45%" width="190%" height="200%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
              <feOffset dy="6" result="offset" />
              <feColorMatrix in="offset" type="matrix" values="0 0 0 0 .22 0 0 0 0 .015 0 0 0 0 .055 0 0 0 .36 0" result="shadow" />
              <feMerge><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="rose-glow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>

          <ellipse className="bloom-halo" cx="400" cy="330" rx="245" ry="225" fill="url(#halo-gradient)" />
          <g className="stem">
            <path className="stem__line" d="M 400 350 C 394 480 422 626 400 824" />
            <path className="stem__shine" d="M 397 382 C 394 500 412 620 396 798" />
            <g className="leaf leaf--left">
              <path d="M 404 624 C 329 545 235 548 214 601 C 225 671 330 687 404 624 Z" />
              <path className="leaf__vein" d="M 228 602 C 292 609 351 617 400 627" />
              <path className="leaf__branch" d="M 294 612 L 278 581 M 335 620 L 326 589" />
            </g>
            <g className="leaf leaf--right">
              <path d="M 400 718 C 466 637 567 639 589 690 C 576 758 474 780 400 718 Z" />
              <path className="leaf__vein" d="M 578 690 C 516 702 454 710 404 720" />
              <path className="leaf__branch" d="M 512 703 L 530 673 M 469 713 L 480 681" />
            </g>
            <path className="sepal" d="M 400 350 C 355 319 333 292 337 266 C 371 280 392 306 400 350 C 408 306 429 280 463 266 C 467 292 445 319 400 350Z" />
          </g>

          <g className="rose-layer rose-layer--outer" filter="url(#rose-contact-shadow)">
            {ROSE_RINGS.outer.angles.map((_, index) => <Petal key={index} index={index} ring="outer" />)}
          </g>
          <g className="rose-layer rose-layer--middle" filter="url(#rose-contact-shadow)">
            {ROSE_RINGS.middle.angles.map((_, index) => <Petal key={index} index={index} ring="middle" />)}
          </g>
          <g className="rose-layer rose-layer--inner" filter="url(#rose-contact-shadow)">
            {ROSE_RINGS.inner.angles.map((_, index) => <Petal key={index} index={index} ring="inner" />)}
          </g>
          <g className="rose-layer rose-layer--core" filter="url(#rose-contact-shadow)">
            {ROSE_RINGS.core.angles.map((_, index) => <Petal key={index} index={index} ring="core" />)}
          </g>

          <g className="heart-bud"><Heart /></g>

          <g transform="translate(400 326)"><g className="closed-rosebud">
            <path className="closed-rosebud__shape" d="M 0 46 C -35 27 -46 -8 -27 -43 C -15 -66 8 -77 0 -99 C 34 -77 55 -40 45 -5 C 39 21 19 40 0 46 Z" />
            <path className="closed-rosebud__fold" d="M -20 -18 C -15 -48 12 -61 29 -37 C 42 -18 28 8 9 12 C 24 -4 13 -24 -3 -22 C -12 -21 -19 -11 -20 -18 Z" />
            <path className="closed-rosebud__shine" d="M -15 -46 C -7 -64 12 -70 23 -57" />
            <path className="closed-rosebud__sepal" d="M -25 27 C -15 17 -8 21 0 46 C 8 21 15 17 25 27 C 18 43 7 52 0 54 C -7 52 -18 43 -25 27 Z" />
          </g></g>

          <RoseCentre />

          <g className="pollen" aria-hidden="true">
            {POLLEN.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.radius} style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--delay': `${p.delay}s` }} />
            ))}
          </g>
          <g className="fireflies" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <circle key={i} cx={400 + Math.cos(i * 2.4) * (170 + (i % 4) * 24)} cy={326 + Math.sin(i * 2.4) * (150 + (i % 3) * 22)} r={i % 3 === 0 ? 2.8 : 1.7} style={{ '--float-delay': `${i * -.41}s` }} />
            ))}
          </g>
        </svg>
      </button>
      <div className="signature">From Faria</div>
    </main>
  );
}
