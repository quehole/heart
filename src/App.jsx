import { useEffect, useRef, useState } from 'react';

const OUTER_PETALS = Array.from({ length: 12 }, (_, i) => i);
const MID_PETALS = Array.from({ length: 10 }, (_, i) => i);
const INNER_PETALS = Array.from({ length: 8 }, (_, i) => i);
const POLLEN = Array.from({ length: 34 }, (_, i) => ({
  x: 400 + Math.cos(i * 2.399) * (105 + (i % 5) * 13),
  y: 326 + Math.sin(i * 2.399) * (105 + (i % 5) * 13),
  dx: Math.cos(i * 2.399) * (35 + (i % 4) * 12),
  dy: Math.sin(i * 2.399) * (42 + (i % 3) * 15) - 18,
  delay: 2.1 + (i % 11) * 0.13,
  radius: 1.2 + (i % 3) * 0.65,
}));

function Petal({ index, count, ring, className }) {
  const angle = (index / count) * 360 + (ring === 'mid' ? 18 : ring === 'inner' ? 22 : 0);
  const delay = ring === 'outer'
    ? 1.05 + (index % 4) * 0.105
    : ring === 'mid'
      ? 2.0 + (index % 5) * 0.09
      : 2.78 + (index % 4) * 0.075;

  return (
    <g className={`petal ${className}`} transform={`translate(400 326) rotate(${angle})`}>
      <path
        className="petal__shape"
        d="M 0 12 C -34 -28 -104 -105 -83 -185 C -69 -237 -21 -260 0 -276 C 21 -260 69 -237 83 -185 C 104 -105 34 -28 0 12 Z"
        style={{ '--delay': `${delay}s` }}
      />
      <path
        className="petal__inner-light"
        d="M 0 -8 C -22 -58 -55 -132 -43 -192 C -35 -222 -13 -244 0 -253 C 13 -244 35 -222 43 -192 C 55 -132 22 -58 0 -8 Z"
        style={{ '--delay': `${delay}s` }}
      />
      <path
        className="petal__vein"
        d="M 0 0 C -4 -74 8 -160 0 -249"
        style={{ '--delay': `${delay}s` }}
      />
      <path className="petal__vein petal__vein--side" d="M 0 -96 C -18 -127 -35 -151 -48 -165" />
      <path className="petal__vein petal__vein--side" d="M 0 -96 C 18 -127 35 -151 48 -165" />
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
    timer.current = window.setTimeout(() => setPhase('bloomed'), 6900);
  };

  const isBlooming = phase === 'blooming' || phase === 'bloomed';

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
        <svg className="botanical" viewBox="0 0 800 900" role="img" aria-label="A heart opening into a flower">
          <defs>
            <linearGradient id="heart-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffaaa9" />
              <stop offset=".48" stopColor="#e86e83" />
              <stop offset="1" stopColor="#a93e62" />
            </linearGradient>
            <linearGradient id="petal-outer" x1=".12" y1="0" x2=".88" y2="1">
              <stop offset="0" stopColor="#fff0e9" />
              <stop offset=".24" stopColor="#ffc1c1" />
              <stop offset=".68" stopColor="#e9819a" />
              <stop offset="1" stopColor="#b94f78" />
            </linearGradient>
            <linearGradient id="petal-mid" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff5e9" />
              <stop offset=".35" stopColor="#f7a5b0" />
              <stop offset="1" stopColor="#c9577d" />
            </linearGradient>
            <linearGradient id="petal-inner" x1="0" y1="0" x2=".8" y2="1">
              <stop offset="0" stopColor="#fff4df" />
              <stop offset=".5" stopColor="#f6b2a8" />
              <stop offset="1" stopColor="#d66d83" />
            </linearGradient>
            <linearGradient id="stem-gradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#526e55" />
              <stop offset=".5" stopColor="#91a879" />
              <stop offset="1" stopColor="#49694f" />
            </linearGradient>
            <radialGradient id="center-gradient" cx=".34" cy=".26" r=".8">
              <stop offset="0" stopColor="#fff5c9" />
              <stop offset=".42" stopColor="#f8ce7c" />
              <stop offset="1" stopColor="#c77c3f" />
            </radialGradient>
            <radialGradient id="halo-gradient">
              <stop offset="0" stopColor="#fff0d8" stopOpacity=".82" />
              <stop offset=".48" stopColor="#f4b7b1" stopOpacity=".22" />
              <stop offset="1" stopColor="#f4b7b1" stopOpacity="0" />
            </radialGradient>
            <filter id="petal-shadow" x="-60%" y="-60%" width="220%" height="240%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="blur" />
              <feOffset dy="9" result="offset" />
              <feColorMatrix in="offset" type="matrix" values="0 0 0 0 .36 0 0 0 0 .12 0 0 0 0 .22 0 0 0 .24 0" />
              <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="soft-glow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="15" />
            </filter>
          </defs>

          <ellipse className="bloom-halo" cx="400" cy="330" rx="285" ry="270" fill="url(#halo-gradient)" />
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

          <g className="flower flower--outer" filter="url(#petal-shadow)">
            {OUTER_PETALS.map((index) => <Petal key={index} index={index} count={OUTER_PETALS.length} ring="outer" className="petal--outer" />)}
          </g>
          <g className="flower flower--mid">
            {MID_PETALS.map((index) => <Petal key={index} index={index} count={MID_PETALS.length} ring="mid" className="petal--mid" />)}
          </g>
          <g className="flower flower--inner">
            {INNER_PETALS.map((index) => <Petal key={index} index={index} count={INNER_PETALS.length} ring="inner" className="petal--inner" />)}
          </g>

          <g className="heart-bud">
            <Heart />
          </g>

          <g transform="translate(400 326)">
            <g className="flower-core">
            <circle className="core-shadow" cy="7" r="67" />
            <circle className="core-base" r="61" fill="url(#center-gradient)" />
            <circle className="core-rim" r="54" />
            {Array.from({ length: 52 }, (_, i) => {
              const angle = i * 2.399;
              const radius = 12 + (i % 7) * 5.2;
              return <circle key={i} className="seed" cx={Math.cos(angle) * radius} cy={Math.sin(angle) * radius} r={i % 4 === 0 ? 3.1 : 2.1} />;
            })}
            {Array.from({ length: 18 }, (_, i) => {
              const angle = (i / 18) * Math.PI * 2;
              const x = Math.cos(angle) * 46;
              const y = Math.sin(angle) * 46;
              return (
                <g key={i} className="stamen" style={{ '--stamen-delay': `${3.25 + (i % 9) * .07}s` }}>
                  <path d={`M 0 0 Q ${x * .45} ${y * .45 - 13} ${x} ${y}`} />
                  <circle cx={x} cy={y} r="5.2" />
                </g>
              );
            })}
            <circle className="core-glint" cx="-19" cy="-23" r="10" />
            </g>
          </g>

          <g className="pollen" aria-hidden="true">
            {POLLEN.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={p.radius} style={{ '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--delay': `${p.delay}s` }} />
            ))}
          </g>
          <g className="fireflies" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <circle key={i} cx={400 + Math.cos(i * 2.4) * (180 + (i % 4) * 30)} cy={326 + Math.sin(i * 2.4) * (160 + (i % 3) * 24)} r={i % 3 === 0 ? 3 : 1.8} style={{ '--float-delay': `${i * -.37}s` }} />
            ))}
          </g>
        </svg>
      </button>
      <div className="signature">From Faria</div>
    </main>
  );
}
