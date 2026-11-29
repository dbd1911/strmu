import { useMemo } from 'react';
import { AD_CREATIVES } from '../data/ads';
import { useStore } from '../lib/store';

/** Native display ad unit (between rows / in grids). */
export function AdSlot({ seed = 0, compact = false }: { seed?: number; compact?: boolean }) {
  const ad = useMemo(() => AD_CREATIVES[(seed * 3 + 1) % AD_CREATIVES.length], [seed]);
  const { toast } = useStore();
  return (
    <aside
      className={`ad-slot${compact ? ' compact' : ''}`}
      style={{ ['--h1' as string]: ad.hue, ['--h2' as string]: ad.hue2 }}
      aria-label={`Sponsored: ${ad.advertiser}`}
    >
      <span className="ad-label">Sponsored</span>
      <div className="ad-slot-emoji" aria-hidden="true">
        {ad.emoji}
      </div>
      <div className="ad-slot-copy">
        <strong>{ad.advertiser}</strong>
        <span>{ad.headline}</span>
        {!compact && <small>{ad.body}</small>}
      </div>
      <button className="btn btn-light btn-sm" onClick={() => toast(`Demo ad — ${ad.advertiser} landing page would open here`, 'info')}>
        {ad.cta}
      </button>
    </aside>
  );
}
