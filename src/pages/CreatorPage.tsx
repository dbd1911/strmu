import { BadgeCheck, Share2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ArtBackdrop } from '../components/Art';
import { Avatar, Empty } from '../components/Bits';
import { TitleCard } from '../components/TitleCard';
import { fmtCompact } from '../lib/format';
import { useTitle } from '../lib/hooks';
import { useStore } from '../lib/store';

export default function CreatorPage() {
  const { handle = '' } = useParams();
  const { creators, catalog, following, toggleFollow, toast } = useStore();
  const c = creators.find((x) => x.handle === handle);
  useTitle(c ? c.name : 'Creator');

  if (!c)
    return (
      <div className="page container page-pad">
        <Empty icon="🎥" title="Creator not found" body="This channel doesn’t exist or hasn’t published yet." action={<Link to="/browse/creators" className="btn btn-primary">Browse creators</Link>} />
      </div>
    );

  const items = catalog.filter((t) => t.creator?.handle === c.handle);
  const f = following.includes(c.handle);
  const total = items.reduce((a, t) => a + t.runtime, 0);

  return (
    <div className="page-creator">
      <div className="creator-banner">
        <ArtBackdrop art={{ h1: c.hue, h2: (c.hue + 60) % 360, motif: 'wave' }} seed={c.handle} />
        <div className="detail-shade" />
      </div>
      <div className="container creator-head">
        <Avatar c={c} size={112} />
        <div className="creator-id">
          <h1>
            {c.name} {c.verified && <BadgeCheck size={24} className="verified" />}
          </h1>
          <p className="muted">
            @{c.handle} · {fmtCompact((c.followers ?? 0) + (f ? 1 : 0))} followers · {items.length} video{items.length === 1 ? '' : 's'} · {total} min of content
          </p>
          {c.bio && <p className="creator-bio">{c.bio}</p>}
        </div>
        <div className="creator-actions">
          {c.local ? (
            <Link to="/studio" className="btn btn-primary">
              Manage in Studio
            </Link>
          ) : (
            <button className={`btn ${f ? 'btn-glass' : 'btn-primary'}`} onClick={() => toggleFollow(c.handle)}>
              {f ? 'Following' : 'Follow'}
            </button>
          )}
          <button
            className="icon-btn"
            aria-label="Share"
            onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => toast('Channel link copied'))}
          >
            <Share2 size={18} />
          </button>
        </div>
      </div>
      <div className="container page-pad-sm">
        <h3 className="section-label">Videos</h3>
        {items.length ? (
          <div className="grid grid-landscape">
            {items.map((t) => (
              <TitleCard key={t.id} t={t} variant="landscape" />
            ))}
          </div>
        ) : (
          <Empty icon="📼" title="No public videos yet" body={c.local ? 'Approved submissions from your Studio will appear here.' : 'Check back soon.'} />
        )}
      </div>
    </div>
  );
}
