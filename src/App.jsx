import { useEffect, useRef, useState } from 'react';
import { ROSE_RINGS, createPetalGeometry, getPetalPlacement } from './lib/roseGeometry.js';

const POLLEN = Array.from({ length: 24 }, (_, i) => ({
  x: 400 + Math.cos(i*2.399)*(96+(i%5)*13), y: 326 + Math.sin(i*2.399)*(92+(i%5)*13),
  dx: Math.cos(i*2.399)*(25+(i%4)*10), dy: Math.sin(i*2.399)*(31+(i%3)*12)-13,
  delay: 5.1+(i%9)*.19, radius: 1+(i%3)*.55,
}));

function Petal({ index, ring }) {
  const layout = ROSE_RINGS[ring];
  const seed = layout.seed + index * 7;
  const placement = getPetalPlacement(ring, index);
  const delay = layout.delay + ((index * 7) % layout.angles.length) * layout.stagger;
  const geometry = createPetalGeometry(
    layout.width * placement.widthScale,
    layout.length * placement.lengthScale,
    seed,
  );

  return (
    <g
      className={`rose-petal rose-petal--${ring}`}
      transform={`translate(400 326) rotate(${placement.angle}) translate(${placement.tangentOffset.toFixed(2)} ${-(layout.radius + placement.radialOffset).toFixed(2)}) rotate(${placement.twist.toFixed(2)}) skewX(${placement.lean.toFixed(2)})`}
    >
      <g
        className="rose-petal__settle"
        style={{
          '--sway': `${placement.sway.toFixed(2)}deg`,
          '--settle-delay': `${placement.settleDelay}s`,
        }}
      >
        <g
          className="rose-petal__motion"
          style={{
            '--delay': `${delay}s`,
            '--duration': `${layout.duration + (index % 3) * 0.14}s`,
            '--twist': `${placement.twist.toFixed(2)}deg`,
            '--twist-reverse': `${(-placement.twist * 0.78).toFixed(2)}deg`,
            '--twist-soft': `${(placement.twist * 0.38).toFixed(2)}deg`,
            '--petal-lean': `${placement.lean.toFixed(2)}deg`,
            '--open-drift': `${(placement.tangentOffset * 0.22).toFixed(2)}px`,
          }}
        >
          <path className="rose-petal__surface" d={geometry.surface} />
          <path className="rose-petal__light" d={geometry.surface} />
          <path className="rose-petal__lower-fold" d={geometry.lowerFold} />
          <path className="rose-petal__texture" d={geometry.surface} />
          <path className="rose-petal__curl" d={geometry.curledLip} />
          <path className="rose-petal__rim" d={geometry.rim} />
          <path className="rose-petal__ridge" d={geometry.centralRidge} />
          <path className="rose-petal__vein" d={geometry.fineVeinLeft} />
          <path className="rose-petal__vein" d={geometry.fineVeinRight} />
          <path className="rose-petal__wrinkle rose-petal__wrinkle--a" d={geometry.wrinkleA} />
          <path className="rose-petal__wrinkle rose-petal__wrinkle--b" d={geometry.wrinkleB} />
        </g>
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
    <g transform="translate(400 326) rotate(9)">
      <g className="rose-centre">
        <ellipse className="rose-centre__occlusion" cx="0" cy="4" rx="39" ry="32" />
        <path className="rose-centre__rear-petal" d="M -29 24 C -51 5 -45 -29 -20 -48 C 2 -64 31 -56 43 -34 C 55 -11 42 15 22 27 C 36 4 28 -18 12 -24 C -8 -31 -26 -15 -23 4 C -21 14 -15 20 -7 24 Z" />
        <path className="rose-centre__left-fold" d="M -6 34 C -30 25 -42 3 -34 -20 C -28 -40 -10 -52 10 -48 C -8 -38 -16 -19 -8 -2 C -2 11 12 18 25 12 C 13 31 3 37 -6 34 Z" />
        <path className="rose-centre__cup" d="M -5 34 C -25 26 -36 6 -31 -14 C -26 -35 -8 -49 12 -46 C 31 -44 43 -26 39 -8 C 36 8 22 20 7 18 C -5 17 -14 8 -12 -3 C -10 -14 3 -21 14 -15 C 22 -10 22 0 16 5 C 31 0 31 -19 19 -29 C 5 -40 -15 -32 -19 -15 C -23 1 -15 17 -5 34 Z" />
        <path className="rose-centre__rolled-edge" d="M -13 -32 C -3 -53 20 -58 36 -42 C 49 -28 44 -7 31 3 C 22 11 10 7 10 -2 C 10 -10 19 -14 24 -8 C 31 -19 21 -32 9 -30 C 1 -29 -6 -23 -8 -16" />
        <path className="rose-centre__inner-shadow" d="M -8 -15 C -2 -29 15 -32 23 -20 C 31 -7 20 6 9 4 C 2 3 -1 -4 4 -9 C 8 -12 13 -10 14 -6" />
        <path className="rose-centre__glint" d="M -24 -28 C -16 -46 3 -53 19 -44" />
        <path className="rose-centre__front-shadow" d="M -31 17 C -13 35 14 36 32 17" />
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
            <g transform="translate(407 319) rotate(-17) scale(.94 1.16) translate(-400 -326)">
              {ROSE_RINGS.outer.angles.map((_, index) => <Petal key={index} index={index} ring="outer" />)}
            </g>
          </g>
          <g className="rose-layer rose-layer--middle" filter="url(#rose-contact-shadow)">
            <g transform="translate(396 330) rotate(8) scale(1.02 1.04) translate(-400 -326)">
              {ROSE_RINGS.middle.angles.map((_, index) => <Petal key={index} index={index} ring="middle" />)}
            </g>
          </g>
          <g className="rose-layer rose-layer--inner" filter="url(#rose-contact-shadow)">
            <g transform="translate(403 323) rotate(-12) scale(.94 1.05) translate(-400 -326)">
              {ROSE_RINGS.inner.angles.map((_, index) => <Petal key={index} index={index} ring="inner" />)}
            </g>
          </g>
          <g className="rose-layer rose-layer--core" filter="url(#rose-contact-shadow)">
            <g transform="translate(398 329) rotate(18) scale(.88 1.04) translate(-400 -326)">
              {ROSE_RINGS.core.angles.map((_, index) => <Petal key={index} index={index} ring="core" />)}
            </g>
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
