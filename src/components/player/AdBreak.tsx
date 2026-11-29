import { ExternalLink, Pause, Play } from 'lucide-react';
import type { AdCreative } from '../../data/ads';
import { fmtClock } from '../../lib/format';

interface Props {
  pod: AdCreative[];
  index: number;
  left: number;
  paused: boolean;
  onTogglePause: () => void;
  onCta: (ad: AdCreative) => void;
}

export function AdBreak({ pod, index, left, paused, onTogglePause, onCta }: Props) {
  const ad = pod[index];
  const elapsed = ad.seconds - left;
  const pct = Math.min(100, (elapsed / ad.seconds) * 100);
  const remainingPod = left + pod.slice(index + 1).reduce((a, x) => a + x.seconds, 0);

  return (
    <div
      className={`adbreak style-${ad.style}${paused ? ' is-paused' : ''}`}
      style={{ ['--h1' as string]: ad.hue, ['--h2' as string]: ad.hue2 }}
      key={ad.id + index}
    >
      <div className="adbreak-scene" aria-hidden="true">
        <span className="orb o1" />
        <span className="orb o2" />
        <span className="orb o3" />
        <span className="adbreak-emoji">{ad.emoji}</span>
      </div>
      <div className="adbreak-top">
        <span className="ad-chip">
          Ad {index + 1} of {pod.length} · {fmtClock(Math.ceil(left))}
        </span>
        <span className="adbreak-note">Ads keep STRMU free · Resumes in {fmtClock(Math.ceil(remainingPod))}</span>
      </div>
      <div className="adbreak-copy">
        <div className="adbreak-brand">{ad.advertiser}</div>
        <h3>{ad.headline}</h3>
        <p>{ad.body}</p>
        <button className="btn btn-light" onClick={() => onCta(ad)}>
          {ad.cta} <ExternalLink size={16} />
        </button>
      </div>
      <div className="adbreak-bottom">
        <button className="icon-btn ghost" onClick={onTogglePause} aria-label={paused ? 'Resume ad' : 'Pause ad'}>
          {paused ? <Play size={18} fill="currentColor" /> : <Pause size={18} fill="currentColor" />}
        </button>
        <div className="adbreak-bar">
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
