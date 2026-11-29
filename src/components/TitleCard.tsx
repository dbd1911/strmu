import { Check, Play, Plus, BadgeCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { Title } from '../types';
import { useStore } from '../lib/store';
import { fmtRuntime } from '../lib/format';
import { ArtBackdrop, ArtTitle } from './Art';

export type CardVariant = 'poster' | 'landscape';

export function metaLine(t: Title) {
  const parts: string[] = [];
  if (t.kind === 'series') parts.push(`${t.seasons?.length ?? 1} Season${(t.seasons?.length ?? 1) > 1 ? 's' : ''}`);
  else parts.push(fmtRuntime(t.runtime));
  parts.push(t.rating);
  parts.push(t.genres[0]);
  return parts.join(' · ');
}

export function TitleCard({ t, variant = 'poster', rank }: { t: Title; variant?: CardVariant; rank?: number }) {
  const { inList, toggleList, progress } = useStore();
  const nav = useNavigate();
  const p = progress[t.id];
  const pct = p && p.d ? Math.min(100, (p.t / p.d) * 100) : 0;
  const listed = inList(t.id);

  return (
    <div className={`card card-${variant}${rank ? ' card-ranked' : ''}`}>
      {rank && <span className="rank">{rank}</span>}
      <Link to={`/title/${t.id}`} className="card-media" aria-label={t.title}>
        <ArtBackdrop art={t.art} seed={t.id} />
        <div className="card-shade" />
        <ArtTitle art={t.art} title={t.title} size={variant === 'poster' ? 'sm' : 'md'} />
        <div className="card-badges">
          {t.kind === 'creator' && <span className="badge badge-creator">Creator</span>}
          {t.addedDaysAgo <= 3 && <span className="badge badge-new">New</span>}
          {t.license && <span className="badge">Open Movie</span>}
        </div>
        {pct > 0 && (
          <div className="card-progress">
            <span style={{ width: `${pct}%` }} />
          </div>
        )}
      </Link>
      <div className="card-hover">
        <div className="card-actions">
          <button
            className="icon-btn solid"
            aria-label={`Play ${t.title}`}
            onClick={() => nav(`/watch/${t.id}`)}
          >
            <Play size={16} fill="currentColor" />
          </button>
          <button className="icon-btn" aria-label={listed ? 'Remove from My List' : 'Add to My List'} onClick={() => toggleList(t.id)}>
            {listed ? <Check size={16} /> : <Plus size={16} />}
          </button>
        </div>
        <div className="card-meta">{metaLine(t)}</div>
      </div>
      <div className="card-caption">
        <Link to={`/title/${t.id}`} className="card-name">
          {t.title}
        </Link>
        {t.creator ? (
          <Link to={`/c/${t.creator.handle}`} className="card-sub">
            {t.creator.name} {t.creator.verified && <BadgeCheck size={13} className="verified" />}
          </Link>
        ) : (
          <span className="card-sub">{metaLine(t)}</span>
        )}
      </div>
    </div>
  );
}
