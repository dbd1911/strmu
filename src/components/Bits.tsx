import { BadgeCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Channel, CreatorRef } from '../types';
import { fmtCompact } from '../lib/format';
import { useStore } from '../lib/store';

export function Avatar({ c, size = 44 }: { c: Pick<CreatorRef, 'name' | 'hue'>; size?: number }) {
  const initials = c.name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, hsl(${c.hue} 85% 60%), hsl(${(c.hue + 50) % 360} 80% 42%))`,
      }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function ChannelLogo({ ch, size = 'md' }: { ch: Channel; size?: 'sm' | 'md' | 'lg' }) {
  const words = ch.name.replace('STRMU ', '').split(' ');
  return (
    <span className={`ch-logo ch-${size}`} style={{ ['--h' as string]: ch.hue }}>
      <b>{words[0]}</b>
      {words[1] && <small>{words.slice(1).join(' ')}</small>}
    </span>
  );
}

export function CreatorChip({ c }: { c: CreatorRef }) {
  const { following, toggleFollow } = useStore();
  const f = following.includes(c.handle);
  return (
    <div className="creator-chip">
      <Link to={`/c/${c.handle}`} className="creator-chip-link">
        <Avatar c={c} size={72} />
        <strong>
          {c.name} {c.verified && <BadgeCheck size={14} className="verified" />}
        </strong>
        <span>@{c.handle}</span>
        {c.followers !== undefined && <small>{fmtCompact(c.followers + (f ? 1 : 0))} followers</small>}
      </Link>
      {!c.local && (
        <button className={`btn btn-sm ${f ? 'btn-glass' : 'btn-light'}`} onClick={() => toggleFollow(c.handle)}>
          {f ? 'Following' : 'Follow'}
        </button>
      )}
    </div>
  );
}

export function Empty({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}
