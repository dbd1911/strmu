import { BadgeCheck, Check, Play, Plus, RotateCcw, Share2, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArtBackdrop, ArtTitle } from '../components/Art';
import { Avatar, Empty } from '../components/Bits';
import { Row } from '../components/Row';
import { metaLine } from '../components/TitleCard';
import { fmtCompact, fmtRuntime } from '../lib/format';
import { useTitle } from '../lib/hooks';
import { similar } from '../lib/recommend';
import { useStore } from '../lib/store';
import type { Title } from '../types';

export function resumeInfo(t: Title, progress: ReturnType<typeof useStore>['progress']) {
  const p = progress[t.id];
  if (!p || !p.d || p.t < 5 || p.t / p.d > 0.95) return null;
  const ep = p.ep && t.seasons?.flatMap((s) => s.episodes).find((e) => e.id === p.ep);
  return { p, ep, pct: (p.t / p.d) * 100 };
}

export default function TitleDetail() {
  const { id = '' } = useParams();
  const store = useStore();
  const { byId, catalog, inList, toggleList, thumbs, setThumb, progress, following, toggleFollow, toast } = store;
  const t = byId(id);
  const nav = useNavigate();
  const [season, setSeason] = useState(1);
  useTitle(t?.title ?? 'Not found');
  const more = useMemo(() => (t ? similar(t, catalog, 16) : []), [t, catalog]);

  if (!t)
    return (
      <div className="page container page-pad">
        <Empty icon="🎬" title="Title not found" body="It may have been removed or the link is wrong." action={<Link to="/" className="btn btn-primary">Back home</Link>} />
      </div>
    );

  const resume = resumeInfo(t, progress);
  const thumb = thumbs[t.id];
  const seasonData = t.seasons?.find((s) => s.number === season);
  const firstEp = t.seasons?.[0]?.episodes[0];
  const playHref = resume?.ep ? `/watch/${t.id}?ep=${resume.ep.id}` : firstEp ? `/watch/${t.id}?ep=${firstEp.id}` : `/watch/${t.id}`;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${t.title} on STRMU`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast('Link copied to clipboard');
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="page-detail">
      <section className="detail-hero">
        <div className="detail-bg">
          <ArtBackdrop art={t.art} seed={t.id} />
        </div>
        <div className="detail-shade" />
        <div className="container detail-content">
          <div className="detail-poster">
            <ArtBackdrop art={t.art} seed={t.id + 'p'} showImage={!!t.art.image} />
            <ArtTitle art={t.art} title={t.title} size="md" />
          </div>
          <div className="detail-info">
            <div className="hero-eyebrow">
              <span className="pill">{t.kind === 'series' ? 'TV Series' : t.kind === 'creator' ? t.format ?? 'Creator Original' : 'Movie'}</span>
              <span className="pill pill-free">Free with ads</span>
            </div>
            <h1 className={`detail-title font-${t.art.font ?? 'display'}`}>{t.title}</h1>
            {!t.description.startsWith(t.tagline.replace(/\.$/, '')) && <p className="detail-tagline">{t.tagline}</p>}
            <div className="hero-meta">
              <span>{t.year}</span>
              <span className="rating-box">{t.rating}</span>
              <span>{metaLine(t).split(' · ')[0]}</span>
              <span>{t.genres.join(' · ')}</span>
            </div>
            <p className="detail-desc">{t.description}</p>

            {t.creator && (
              <div className="detail-creator">
                <Link to={`/c/${t.creator.handle}`} className="detail-creator-link">
                  <Avatar c={t.creator} size={40} />
                  <div>
                    <strong>
                      {t.creator.name} {t.creator.verified && <BadgeCheck size={14} className="verified" />}
                    </strong>
                    <span>@{t.creator.handle}{t.creator.followers ? ` · ${fmtCompact(t.creator.followers)} followers` : ''}</span>
                  </div>
                </Link>
                {!t.creator.local && (
                  <button className={`btn btn-sm ${following.includes(t.creator.handle) ? 'btn-glass' : 'btn-light'}`} onClick={() => toggleFollow(t.creator!.handle)}>
                    {following.includes(t.creator.handle) ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            )}

            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={() => nav(playHref)}>
                <Play size={20} fill="currentColor" />
                {resume ? (resume.ep ? `Resume S${resume.ep.season} E${resume.ep.number}` : 'Resume') : t.kind === 'series' ? 'Play S1 E1' : 'Watch free'}
              </button>
              {resume && (
                <button
                  className="btn btn-glass btn-lg"
                  onClick={() => {
                    store.clearProgress(t.id);
                    nav(firstEp ? `/watch/${t.id}?ep=${firstEp.id}` : `/watch/${t.id}`);
                  }}
                >
                  <RotateCcw size={18} /> Start over
                </button>
              )}
              <button className="icon-btn lg" onClick={() => toggleList(t.id)} aria-label="My List" title="My List">
                {inList(t.id) ? <Check /> : <Plus />}
              </button>
              <button className={`icon-btn lg${thumb === 'up' ? ' on' : ''}`} onClick={() => setThumb(t.id, thumb === 'up' ? null : 'up')} aria-label="I like this" title="I like this">
                <ThumbsUp size={20} />
              </button>
              <button className={`icon-btn lg${thumb === 'down' ? ' on' : ''}`} onClick={() => setThumb(t.id, thumb === 'down' ? null : 'down')} aria-label="Not for me" title="Not for me">
                <ThumbsDown size={20} />
              </button>
              <button className="icon-btn lg" onClick={share} aria-label="Share" title="Share">
                <Share2 size={20} />
              </button>
            </div>
            {resume && (
              <div className="resume-bar">
                <span style={{ width: `${resume.pct}%` }} />
              </div>
            )}

            <dl className="credits">
              {t.director && (
                <>
                  <dt>Director</dt>
                  <dd>{t.director}</dd>
                </>
              )}
              {t.cast && (
                <>
                  <dt>{t.kind === 'series' ? 'Starring' : 'Cast'}</dt>
                  <dd>{t.cast.join(', ')}</dd>
                </>
              )}
              {t.license && (
                <>
                  <dt>License</dt>
                  <dd>{t.license}</dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </section>

      {t.seasons && (
        <section className="container episodes">
          <header className="row-head">
            <h2>Episodes</h2>
            {t.seasons.length > 1 && (
              <div className="tabs small">
                {t.seasons.map((s) => (
                  <button key={s.number} className={season === s.number ? 'active' : ''} onClick={() => setSeason(s.number)}>
                    Season {s.number}
                  </button>
                ))}
              </div>
            )}
          </header>
          <ol className="ep-list">
            {seasonData?.episodes.map((e) => {
              const cur = progress[t.id]?.ep === e.id ? progress[t.id] : null;
              return (
                <li key={e.id}>
                  <Link to={`/watch/${t.id}?ep=${e.id}`} className="ep">
                    <div className="ep-thumb">
                      <ArtBackdrop art={{ ...t.art, h1: (t.art.h1 + e.number * 14) % 360 }} seed={e.id} showImage={false} />
                      <span className="ep-play">
                        <Play size={20} fill="currentColor" />
                      </span>
                      {cur && cur.d > 0 && (
                        <div className="card-progress">
                          <span style={{ width: `${(cur.t / cur.d) * 100}%` }} />
                        </div>
                      )}
                    </div>
                    <div className="ep-body">
                      <div className="ep-head">
                        <strong>
                          {e.number}. {e.title}
                        </strong>
                        <span className="muted">{fmtRuntime(e.runtime)}</span>
                      </div>
                      <p>{e.description}</p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <div className="rows">
        <Row title="More like this" items={more} />
      </div>
    </div>
  );
}
