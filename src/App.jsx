import { useEffect, useRef, useState } from 'react';

const ROSE_RINGS = {
  outer: {
    radius: 39,
    angles: [-92, -58, -24, 10, 44, 78, 112, 146, 180, 214, 248, 282, 316],
    swirl: 24,
    delay: 3.82,
    stagger: 0.085,
  },
  mid: {
    radius: 25,
    angles: [-112, -66, -20, 26, 72, 118, 164, 210, 256],
    swirl: 35,
    delay: 3.02,
    stagger: 0.105,
  },
  inner: {
    radius: 10,
    angles: [-94, -22, 50, 122, 194, 266],
    swirl: 47,
    delay: 2.24,
    stagger: 0.13,
  },
};

const PETAL_PATHS = {
  outer: 'M 0 36 C -21 26 -54 4 -70 -27 C -91 -67 -69 -103 -37 -112 C -8 -120 19 -96 24 -68 C 32 -95 58 -102 75 -80 C 98 -48 76 -7 43 22 C 25 37 8 42 0 36 Z',
  mid: 'M 0 29 C -17 20 -43 3 -54 -22 C -69 -52 -49 -84 -24 -90 C -2 -96 15 -79 18 -57 C 25 -81 46 -84 59 -65 C 76 -39 57 -6 34 17 C 20 30 7 32 0 29 Z',
  inner: 'M 0 21 C -13 12 -27 -4 -31 -23 C -36 -47 -16 -66 5 -62 C 22 -58 24 -42 19 -29 C 31 -43 46 -36 46 -19 C 46 2 23 22 0 21 Z',
};
const PETAL_SHADE_PATHS = {
  outer: 'M -70 -27 C -49 5 -22 29 0 36 C 20 44 43 22 43 22 C 29 48 -1 53 -24 35 C -51 17 -69 -4 -76 -25 Z',
  mid: 'M -54 -22 C -37 4 -15 24 0 29 C 15 34 34 17 34 17 C 20 38 -4 40 -20 25 C -39 10 -53 -7 -59 -20 Z',
  inner: 'M -31 -23 C -19 -2 -7 15 0 21 C 12 27 23 10 23 10 C 13 30 -8 34 -20 16 C -29 3 -34 -10 -36 -22 Z',
};
const PETAL_RIM_PATHS = {
  outer: 'M -37 -109 C -8 -120 19 -96 24 -68 C 32 -95 58 -102 75 -80',
  mid: 'M -24 -88 C -2 -96 15 -79 18 -57 C 25 -81 46 -84 59 -65',
  inner: 'M -16 -60 C 5 -65 22 -52 19 -29 C 31 -43 46 -36 46 -19',
};
const PETAL_FOLD_PATH = 'M -26 -54 C -8 -31 12 -33 26 -57';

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
  const depthOrderedAngles = [...layout.angles].sort(
    (a, b) => Math.cos((b * Math.PI) / 180) - Math.cos((a * Math.PI) / 180),
  );
  const variation = 1 + (((index * 7) % 5) - 2) * 0.026;
  const radius = layout.radius + ((index % 3) - 1) * 2.5;
  const angle = depthOrderedAngles[index];
  const delay = layout.delay + (index % 5) * layout.stagger;
  const twist = layout.swirl + (((index * 3) % 5) - 2) * 5;

  return (
    <g
      className={`rose-petal rose-petal--${ring}`}
      transform={`translate(400 326) rotate(${angle}) translate(0 ${-radius}) rotate(${twist}) scale(${variation})`}
    >
      <g className="rose-petal__motion" style={{ '--delay': `${delay}s`, '--twist': `${twist}deg`, '--twist-reverse': `${-twist}deg`, '--twist-soft': `${twist * 0.7}deg` }}>
        <path className="rose-petal__surface" d={PETAL_PATHS[ring]} />
        <path className="rose-petal__shade" d={PETAL_SHADE_PATHS[ring]} />
        <path className="rose-petal__rim" d={PETAL_RIM_PATHS[ring]} />
        <path className="rose-petal__fold" d={PETAL_FOLD_PATH} />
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
        <path
          className="rose-centre__outer"
          d="M -4 31 C -27 18 -40 -6 -29 -29 C -17 -53 12 -62 33 -45 C 54 -28 51 4 30 20 C 14 32 -8 26 -15 12 C -22 -2 -12 -20 4 -21 C 19 -22 27 -8 21 3 C 17 -10 3 -12 -4 -4 C -11 4 -5 15 3 17 C 15 21 29 9 30 -5 C 31 -24 14 -39 -3 -35 C -22 -31 -29 -9 -18 9 C -14 17 -9 24 -4 31 Z"
        />
        <path
          className="rose-centre__curl"
          d="M -3 -34 C 7 -51 27 -47 35 -32 C 43 -17 35 -1 22 5 C 14 8 6 4 6 -3 C 6 -10 14 -13 19 -8 C 25 -19 12 -30 1 -24 Z"
        />
        <path className="rose-centre__glint" d="M -22 -29 C -12 -47 9 -51 23 -39" />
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
    timer.current = window.setTimeout(() => setPhase('bloomed'), 7600);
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
              <stop offset="0" stopColor="#ff9b91" />
              <stop offset=".2" stopColor="#ed394d" />
              <stop offset=".56" stopColor="#c20d32" />
              <stop offset=".84" stopColor="#850820" />
              <stop offset="1" stopColor="#570519" />
            </linearGradient>
            <linearGradient id="rose-mid-gradient" x1=".12" y1="0" x2=".9" y2="1">
              <stop offset="0" stopColor="#ffaaa0" />
              <stop offset=".24" stopColor="#fa4c56" />
              <stop offset=".62" stopColor="#d20c35" />
              <stop offset="1" stopColor="#71051e" />
            </linearGradient>
            <linearGradient id="rose-inner-gradient" x1=".12" y1="0" x2=".85" y2="1">
              <stop offset="0" stopColor="#ff8a83" />
              <stop offset=".3" stopColor="#eb253f" />
              <stop offset=".72" stopColor="#a9062c" />
              <stop offset="1" stopColor="#4c061d" />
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

          <g className="rose-layer rose-layer--outer" filter="url(#rose-soft-shadow)">
            {ROSE_RINGS.outer.angles.map((_, index) => <Petal key={index} index={index} ring="outer" />)}
          </g>
          <g className="rose-layer rose-layer--mid">
            {ROSE_RINGS.mid.angles.map((_, index) => <Petal key={index} index={index} ring="mid" />)}
          </g>
          <g className="rose-layer rose-layer--inner">
            {ROSE_RINGS.inner.angles.map((_, index) => <Petal key={index} index={index} ring="inner" />)}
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
