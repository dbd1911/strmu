import { useEffect, useId, useMemo, useState } from 'react';
import type { Art as ArtT } from '../types';
import { resolveSrc } from '../lib/idb';

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function useResolvedImage(src?: string) {
  const [url, setUrl] = useState<string | undefined>(src && !src.startsWith('idb:') ? src : undefined);
  useEffect(() => {
    let alive = true;
    if (!src) {
      setUrl(undefined);
      return;
    }
    resolveSrc(src).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [src]);
  return url;
}

/** Procedural cover art: a layered SVG composition derived from the title's hues + genre motif. */
export function ArtBackdrop({ art, seed, showImage = true }: { art: ArtT; seed: string; showImage?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const img = useResolvedImage(showImage ? art.image : undefined);
  const [imgOk, setImgOk] = useState(true);
  const { h1, h2, motif } = art;
  const r = useMemo(() => rng(seed), [seed]);

  const shapes = useMemo(() => {
    const c1 = `hsl(${h1} 95% 62%)`;
    const c2 = `hsl(${h2} 90% 58%)`;
    const els: React.ReactNode[] = [];
    switch (motif) {
      case 'slash':
        for (let i = 0; i < 7; i++) {
          const x = -100 + i * 80 + r() * 40;
          els.push(<polygon key={i} points={`${x},420 ${x + 40 + r() * 30},420 ${x + 260},-20 ${x + 220},-20`} fill={i % 2 ? c1 : c2} opacity={0.12 + r() * 0.35} />);
        }
        break;
      case 'orbit': {
        const cx = 260 + r() * 60;
        const cy = 120 + r() * 60;
        for (let i = 0; i < 6; i++)
          els.push(<ellipse key={i} cx={cx} cy={cy} rx={60 + i * 42} ry={22 + i * 15} fill="none" stroke={c2} strokeOpacity={0.5 - i * 0.07} strokeWidth={1.4} transform={`rotate(-18 ${cx} ${cy})`} />);
        els.push(<circle key="p" cx={cx} cy={cy} r={52} fill={`url(#pl${uid})`} />);
        for (let i = 0; i < 40; i++) els.push(<circle key={'s' + i} cx={r() * 400} cy={r() * 400} r={r() * 1.4 + 0.3} fill="#fff" opacity={r() * 0.8} />);
        break;
      }
      case 'horizon':
        els.push(<circle key="sun" cx={200 + (r() - 0.5) * 120} cy={250} r={110} fill={c1} opacity={0.75} />);
        els.push(<path key="h1" d="M0 270 Q 100 230 200 262 T 400 250 V400 H0Z" fill={`hsl(${h2} 60% 14%)`} />);
        els.push(<path key="h2" d="M0 310 Q 120 280 230 305 T 400 295 V400 H0Z" fill={`hsl(${h2} 55% 8%)`} />);
        break;
      case 'grid':
        for (let i = 0; i <= 16; i++) els.push(<line key={'v' + i} x1={200} y1={170} x2={-400 + i * 75} y2={420} stroke={c1} strokeOpacity={0.35} strokeWidth={1} />);
        for (let i = 0; i < 9; i++) {
          const y = 175 + Math.pow(i / 8, 2) * 245;
          els.push(<line key={'h' + i} x1={0} y1={y} x2={400} y2={y} stroke={c1} strokeOpacity={0.15 + i * 0.04} />);
        }
        els.push(<rect key="hz" x={0} y={160} width={400} height={14} fill={c2} opacity={0.5} />);
        break;
      case 'eclipse': {
        const cx = 200 + (r() - 0.5) * 140;
        const cy = 150 + r() * 60;
        els.push(<circle key="g" cx={cx} cy={cy} r={120} fill={`url(#gl${uid})`} />);
        els.push(<circle key="m" cx={cx + 8} cy={cy - 4} r={78} fill={`hsl(${h2} 50% 5%)`} />);
        break;
      }
      case 'dots':
        for (let y = 0; y < 12; y++)
          for (let x = 0; x < 12; x++) {
            const d = Math.hypot(x - 8, y - 4);
            els.push(<circle key={`${x}-${y}`} cx={x * 36 + 12} cy={y * 36 + 12} r={Math.max(0, 13 - d * 1.5)} fill={(x + y) % 3 ? c1 : c2} opacity={0.8} />);
          }
        break;
      case 'bloom': {
        const cx = 270 + r() * 40;
        const cy = 130 + r() * 50;
        for (let i = 0; i < 10; i++)
          els.push(<ellipse key={i} cx={cx} cy={cy - 60} rx={26} ry={70} fill={i % 2 ? c1 : c2} opacity={0.35} transform={`rotate(${i * 36} ${cx} ${cy})`} />);
        els.push(<circle key="c" cx={cx} cy={cy} r={20} fill={`hsl(${h1} 100% 85%)`} opacity={0.9} />);
        break;
      }
      case 'topo': {
        const cx = 120 + r() * 160;
        const cy = 120 + r() * 160;
        for (let i = 1; i < 14; i++) {
          const rr = i * 24;
          const wob = 10 + r() * 16;
          els.push(
            <path
              key={i}
              d={`M ${cx - rr} ${cy} C ${cx - rr} ${cy - rr - wob}, ${cx + rr + wob} ${cy - rr}, ${cx + rr} ${cy} S ${cx - rr + wob} ${cy + rr + wob}, ${cx - rr} ${cy}`}
              fill="none"
              stroke={i % 3 ? c1 : c2}
              strokeOpacity={0.45}
              strokeWidth={1.3}
            />,
          );
        }
        break;
      }
      case 'blobs':
        for (let i = 0; i < 4; i++)
          els.push(<circle key={i} cx={r() * 400} cy={r() * 400} r={70 + r() * 90} fill={`url(#b${i % 2}${uid})`} />);
        break;
      case 'bars':
        for (let i = 0; i < 9; i++) els.push(<rect key={i} x={i * 48 + 10} y={0} width={14} height={400} fill="#000" opacity={0.45} />);
        els.push(<ellipse key="spot" cx={200 + (r() - 0.5) * 120} cy={130} rx={140} ry={160} fill={`url(#gl${uid})`} opacity={0.9} />);
        break;
      case 'sun':
        els.push(<circle key="sun" cx={200} cy={190} r={120} fill={`url(#sun${uid})`} />);
        for (let i = 0; i < 6; i++) els.push(<rect key={i} x={0} y={210 + i * 18} width={400} height={4 + i * 1.5} fill={`hsl(${h2} 60% 10%)`} />);
        els.push(<path key="m" d="M0 330 L70 260 L120 300 L190 230 L260 310 L320 270 L400 320 V400 H0Z" fill={`hsl(${h2} 50% 7%)`} />);
        break;
      case 'wave':
      default:
        for (let i = 0; i < 8; i++) {
          const y = 120 + i * 34;
          const a = 18 + r() * 24;
          els.push(<path key={i} d={`M -20 ${y} C 80 ${y - a}, 140 ${y + a}, 220 ${y} S 360 ${y - a}, 420 ${y}`} fill="none" stroke={i % 2 ? c1 : c2} strokeWidth={2 + (i % 3)} strokeOpacity={0.55 - i * 0.04} />);
        }
    }
    return els;
  }, [motif, h1, h2, r, uid]);

  return (
    <div className="art">
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${h1} 65% 24%)`} />
            <stop offset="1" stopColor={`hsl(${h2} 70% 9%)`} />
          </linearGradient>
          <radialGradient id={`gl${uid}`}>
            <stop offset="0" stopColor={`hsl(${h1} 100% 70%)`} stopOpacity="1" />
            <stop offset="0.6" stopColor={`hsl(${h1} 95% 55%)`} stopOpacity="0.35" />
            <stop offset="1" stopColor={`hsl(${h1} 95% 50%)`} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`pl${uid}`} cx="0.35" cy="0.35">
            <stop offset="0" stopColor={`hsl(${h1} 90% 75%)`} />
            <stop offset="1" stopColor={`hsl(${h2} 80% 25%)`} />
          </radialGradient>
          <linearGradient id={`sun${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`hsl(${h1 + 20} 100% 70%)`} />
            <stop offset="1" stopColor={`hsl(${h1} 95% 50%)`} />
          </linearGradient>
          <radialGradient id={`b0${uid}`}>
            <stop offset="0" stopColor={`hsl(${h1} 95% 65%)`} stopOpacity="0.85" />
            <stop offset="1" stopColor={`hsl(${h1} 95% 65%)`} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`b1${uid}`}>
            <stop offset="0" stopColor={`hsl(${h2} 95% 62%)`} stopOpacity="0.85" />
            <stop offset="1" stopColor={`hsl(${h2} 95% 62%)`} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="400" fill={`url(#bg${uid})`} />
        <circle cx="320" cy="60" r="220" fill={`url(#gl${uid})`} opacity="0.35" />
        {shapes}
      </svg>
      {img && imgOk && <img src={img} alt="" loading="lazy" onError={() => setImgOk(false)} />}
      <div className="art-grain" />
    </div>
  );
}

export function ArtTitle({ art, title, size = 'md' }: { art: ArtT; title: string; size?: 'sm' | 'md' | 'lg' }) {
  return <div className={`art-title font-${art.font ?? 'display'} size-${size}`}>{title}</div>;
}
