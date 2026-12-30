import { useEffect, useRef, useState } from 'react';
import {
  FLOWER_PATH,
  HEART_PATH,
  interpolateShape,
} from './lib/flowerGeometry.js';

const PARTICLES = Array.from({ length: 14 }, (_, index) => {
  const angle = (index / 14) * Math.PI * 2 - Math.PI / 2;
  const distance = 72 + (index % 3) * 9;

  return {
    id: index,
    x: 240 + Math.cos(angle) * distance,
    y: 244 + Math.sin(angle) * distance,
    dx: Math.cos(angle) * (42 + (index % 4) * 13),
    dy: Math.sin(angle) * (46 + (index % 3) * 16) - 12,
    delay: (index % 5) * 35 + 'ms',
    radius: index % 3 === 0 ? 3 : 2,
  };
});

const VEINS = Array.from({ length: 5 }, (_, index) => {
  const angle = (index / 5) * 360 - 90;
  return { id: index, angle };
});

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener?.('change', updatePreference);

    return () => mediaQuery.removeEventListener?.('change', updatePreference);
  }, []);

  return reducedMotion;
}

export default function App() {
  const [phase, setPhase] = useState('heart');
  const [shapePath, setShapePath] = useState(HEART_PATH);
  const reducedMotion = useReducedMotion();
  const animationFrame = useRef(0);
  const pulseTimer = useRef(0);

  useEffect(() => {
    if (phase !== 'pulsing') return undefined;

    if (reducedMotion) {
      setShapePath(FLOWER_PATH);
      setPhase('bloomed');
      return undefined;
    }

    pulseTimer.current = window.setTimeout(() => {
      setPhase('blooming');
    }, 760);

    return () => window.clearTimeout(pulseTimer.current);
  }, [phase, reducedMotion]);

  useEffect(() => {
    if (phase !== 'blooming' && phase !== 'resetting') return undefined;

    const isReverse = phase === 'resetting';
    if (reducedMotion) {
      setShapePath(isReverse ? HEART_PATH : FLOWER_PATH);
      setPhase(isReverse ? 'heart' : 'bloomed');
      return undefined;
    }

    const duration = 1450;
    let startTime;

    const animate = (timestamp) => {
      if (startTime === undefined) startTime = timestamp;

      const progress = Math.min((timestamp - startTime) / duration, 1);
      setShapePath(interpolateShape(isReverse ? 1 - progress : progress));

      if (progress < 1) {
        animationFrame.current = window.requestAnimationFrame(animate);
      } else {
        setShapePath(isReverse ? HEART_PATH : FLOWER_PATH);
        setPhase(isReverse ? 'heart' : 'bloomed');
      }
    };

    animationFrame.current = window.requestAnimationFrame(animate);

    return () => window.cancelAnimationFrame(animationFrame.current);
  }, [phase, reducedMotion]);

  useEffect(
    () => () => {
      window.clearTimeout(pulseTimer.current);
      window.cancelAnimationFrame(animationFrame.current);
    },
    [],
  );

  const handleBloom = () => {
    if (phase === 'heart') {
      setPhase('pulsing');
      return;
    }

    if (phase === 'bloomed') {
      setPhase('resetting');
    }
  };

  const isBloomed = phase === 'bloomed';
  const isTransforming = phase === 'blooming';

  return (
    <main className={'experience experience--' + phase}>
      <div className="atmosphere" aria-hidden="true">
        <span className="atmosphere__glow atmosphere__glow--one" />
        <span className="atmosphere__glow atmosphere__glow--two" />
        <span className="atmosphere__grain" />
      </div>

      <section className="moment" aria-label="Heart to flower experience">
        <div className="moment__intro">
          <span className="moment__eyebrow">A LITTLE MOMENT</span>
          <h1>{isBloomed ? 'Let lovely things grow.' : 'Something lovely awaits.'}</h1>
        </div>

        <button
          className={'bloom-button bloom-button--' + phase}
          type="button"
          onClick={handleBloom}
          disabled={phase === 'pulsing' || isTransforming || phase === 'resetting'}
          aria-label={
            isBloomed
              ? 'Start the heart to flower animation again'
              : 'Tap the heart to make it bloom'
          }
        >
          <svg
            className="bloom-art"
            viewBox="0 0 480 560"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="heartFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f18a88" />
                <stop offset="55%" stopColor="#df646d" />
                <stop offset="100%" stopColor="#be4e61" />
              </linearGradient>
              <linearGradient id="petalFill" x1="0.15" y1="0" x2="0.85" y2="1">
                <stop offset="0%" stopColor="#f7a4a0" />
                <stop offset="48%" stopColor="#ed8589" />
                <stop offset="100%" stopColor="#d86676" />
              </linearGradient>
              <linearGradient id="stemFill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#78906f" />
                <stop offset="100%" stopColor="#9aaa7d" />
              </linearGradient>
              <radialGradient id="flowerCenter" cx="36%" cy="28%" r="75%">
                <stop offset="0%" stopColor="#fff0b6" />
                <stop offset="100%" stopColor="#d99b53" />
              </radialGradient>
            </defs>

            <g className="flower-stem" aria-hidden="true">
              <path
                className="flower-stem__main"
                d="M240 340 C236 388 247 452 240 526"
              />
              <path
                className="flower-stem__leaf flower-stem__leaf--left"
                d="M240 456 C207 419 161 420 151 444 C145 477 194 495 240 456Z"
              />
              <path
                className="flower-stem__leaf flower-stem__leaf--right"
                d="M241 486 C266 446 315 442 330 464 C338 493 285 519 241 486Z"
              />
              <path
                className="flower-stem__leaf-vein flower-stem__leaf-vein--left"
                d="M160 444 C190 449 217 453 237 458"
              />
              <path
                className="flower-stem__leaf-vein flower-stem__leaf-vein--right"
                d="M323 466 C293 475 265 480 243 487"
              />
            </g>

            <g className="flower-head">
              <path className="flower-head__shape" d={shapePath} fill="url(#petalFill)" />
              <g className="flower-head__details" aria-hidden="true">
                {VEINS.map(({ id, angle }) => (
                  <path
                    key={id}
                    className="flower-vein"
                    d="M240 244 C240 218 240 184 240 137"
                    transform={'rotate(' + angle + ' 240 244)'}
                  />
                ))}
                <circle className="flower-center__shadow" cx="240" cy="248" r="30" />
                <circle className="flower-center" cx="240" cy="244" r="25" />
                <circle className="flower-center__highlight" cx="232" cy="235" r="6" />
                {Array.from({ length: 9 }, (_, index) => {
                  const angle = (index / 9) * Math.PI * 2;
                  return (
                    <circle
                      key={index}
                      className="flower-center__seed"
                      cx={240 + Math.cos(angle) * 13}
                      cy={244 + Math.sin(angle) * 13}
                      r="1.7"
                    />
                  );
                })}
              </g>
            </g>

            {phase === 'blooming' && (
              <g className="bloom-particles" aria-hidden="true">
                {PARTICLES.map((particle) => (
                  <circle
                    key={particle.id}
                    cx={particle.x}
                    cy={particle.y}
                    r={particle.radius}
                    style={{
                      '--dx': particle.dx + 'px',
                      '--dy': particle.dy + 'px',
                      animationDelay: particle.delay,
                    }}
                  />
                ))}
              </g>
            )}
          </svg>
        </button>

        <div className="moment__footer" aria-live="polite">
          <span className="moment__instruction">
            {isBloomed ? 'TAP TO WATCH IT BLOOM AGAIN' : 'TAP THE HEART TO BLOOM'}
          </span>
          <span className="moment__ornament" aria-hidden="true">
            <span />
            <i />
            <span />
          </span>
        </div>
      </section>

      <div className="page-note" aria-hidden="true">
        MADE WITH A LITTLE LOVE
      </div>
    </main>
  );
}
