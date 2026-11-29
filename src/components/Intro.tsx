import { useCallback, useEffect, useRef, useState } from 'react';

const DURATION = 2900; // ms — full sequence incl. exit
const SKIP_EXIT = 380; // ms — fast exit when skipped

/**
 * STRMU brand intro ("sting").
 *
 * 1. Signal glow ignites in the dark
 * 2. Logo tile scales up while the "U" is drawn as a single stroke
 * 3. Play triangle punches in; light streaks + orbit ring radiate ("Universal")
 * 4. Wordmark letters rise in, tagline fades up
 * 5. Camera dives through the play button into the library
 *
 * Click / tap / any key skips. Honors prefers-reduced-motion.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [skipping, setSkipping] = useState(false);
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onDone();
  }, [onDone]);

  const skip = useCallback(() => {
    if (done.current || skipping) return;
    setSkipping(true);
    setTimeout(finish, SKIP_EXIT);
  }, [finish, skipping]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(finish, reduced ? 900 : DURATION);
    const onKey = () => skip();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [finish, skip]);

  const letters = ['S', 'T', 'R', 'M', 'U'];

  return (
    <div className={`intro${skipping ? ' intro-skip' : ''}`} onPointerDown={skip} aria-hidden="true">
      <div className="intro-glow" />
      <div className="intro-streaks">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ ['--i' as string]: i }} />
        ))}
      </div>
      <div className="intro-stage">
        <div className="intro-ring" />
        <div className="intro-ring r2" />
        <div className="intro-lockup">
          <svg className="intro-mark" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="intro-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#FF3D6E" />
                <stop offset="0.55" stopColor="#FF6A2B" />
                <stop offset="1" stopColor="#FFB627" />
              </linearGradient>
              <linearGradient id="intro-shine" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="intro-clip">
                <rect width="64" height="64" rx="16" />
              </clipPath>
            </defs>
            <rect className="intro-tile" width="64" height="64" rx="16" fill="url(#intro-g)" />
            <g clipPath="url(#intro-clip)">
              <rect className="intro-shine" x="-40" y="-10" width="30" height="84" fill="url(#intro-shine)" transform="skewX(-18)" />
            </g>
            <path className="intro-u" d="M18 16 v20 a14 14 0 0 0 28 0 v-20" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" pathLength={100} />
            <path className="intro-play" d="M28 27 L40 34.5 L28 42 Z" fill="#fff" />
          </svg>
          <div className="intro-below">
            <div className="intro-word">
              {letters.map((l, i) => (
                <span key={i} className={i === 4 ? 'grad' : ''} style={{ ['--i' as string]: i }}>
                  {l}
                </span>
              ))}
            </div>
            <div className="intro-tag">Stream Universal</div>
          </div>
        </div>
      </div>
      <div className="intro-flash" />
    </div>
  );
}
