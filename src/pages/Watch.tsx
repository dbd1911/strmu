import { Check, Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Empty } from '../components/Bits';
import { VideoPlayer, type NextUp } from '../components/player/VideoPlayer';
import { Row } from '../components/Row';
import { metaLine } from '../components/TitleCard';
import { useTitle } from '../lib/hooks';
import { similar } from '../lib/recommend';
import { useStore } from '../lib/store';

export default function Watch() {
  const { id = '' } = useParams();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { byId, catalog, saveProgress, progress, addView, addAdImpression, inList, toggleList, toast, autoplay } = useStore();
  const t = byId(id);

  const episodes = useMemo(() => t?.seasons?.flatMap((s) => s.episodes) ?? [], [t]);
  const epId = sp.get('ep') ?? (episodes.length ? (progress[id]?.ep ?? episodes[0].id) : undefined);
  const ep = episodes.find((e) => e.id === epId);
  const epIndex = ep ? episodes.indexOf(ep) : -1;
  const more = useMemo(() => (t ? similar(t, catalog, 14) : []), [t, catalog]);
  useTitle(t ? (ep ? `${t.title} · S${ep.season}E${ep.number}` : t.title) : 'Watch');

  const resumeAt = useMemo(() => {
    const p = progress[id];
    if (!p) return 0;
    if (ep && p.ep !== ep.id) return 0;
    return p.t / p.d > 0.95 ? 0 : p.t;
    // only on mount / media change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ep?.id]);

  useEffect(() => {
    if (t) addView(t.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t?.id, ep?.id]);

  const lastSave = useRef(0);
  const onProgress = useCallback(
    (time: number, d: number) => {
      if (!t || !isFinite(d)) return;
      const now = Date.now();
      if (now - lastSave.current < 4000) return;
      lastSave.current = now;
      saveProgress(t.id, { t: time, d, ep: ep?.id });
    },
    [t, ep?.id, saveProgress],
  );

  if (!t)
    return (
      <div className="page container page-pad">
        <Empty icon="📺" title="Nothing to play" body="We couldn’t find that title." action={<Link to="/" className="btn btn-primary">Back home</Link>} />
      </div>
    );

  const media = ep ? ep.media : t.media;
  const nextEp = epIndex >= 0 ? episodes[epIndex + 1] : undefined;
  const rec = more[0];
  const nextUp: NextUp | undefined = nextEp
    ? { label: `S${nextEp.season} E${nextEp.number} · ${nextEp.title}`, sub: t.title, onPlay: () => nav(`/watch/${t.id}?ep=${nextEp.id}`, { replace: true }) }
    : rec
      ? { label: rec.title, sub: metaLine(rec), onPlay: () => nav(`/watch/${rec.id}`, { replace: true }) }
      : undefined;

  return (
    <div className="page-watch">
      <div className="watch-stage">
        <VideoPlayer
          key={t.id + (ep?.id ?? '')}
          sources={media}
          title={t.title}
          subtitle={ep ? `S${ep.season} E${ep.number} · ${ep.title}` : t.creator ? `by ${t.creator.name}` : metaLine(t)}
          startAt={resumeAt}
          onProgress={onProgress}
          onEnded={() => saveProgress(t.id, { t: 0, d: 1, ep: ep?.id })}
          onAdImpression={() => addAdImpression(t.id)}
          onAdCta={(ad) => toast(`Demo ad — ${ad.advertiser} would open in a new tab`, 'info')}
          onBack={() => (window.history.length > 1 ? nav(-1) : nav(`/title/${t.id}`))}
          nextUp={nextUp}
          autoAdvance={autoplay}
        />
      </div>

      <div className="container watch-info">
        <div>
          <h1>{t.title}</h1>
          {ep && (
            <h2 className="muted">
              Season {ep.season}, Episode {ep.number}: {ep.title}
            </h2>
          )}
          <div className="hero-meta">
            <span>{t.year}</span>
            <span className="rating-box">{t.rating}</span>
            <span>{t.genres.join(' · ')}</span>
            {t.creator && (
              <Link to={`/c/${t.creator.handle}`} className="link">
                by {t.creator.name}
              </Link>
            )}
          </div>
          <p className="detail-desc">{ep?.description ?? t.description}</p>
        </div>
        <div className="watch-actions">
          <button className="btn btn-glass" onClick={() => toggleList(t.id)}>
            {inList(t.id) ? <Check size={18} /> : <Plus size={18} />} My List
          </button>
          <Link to={`/title/${t.id}`} className="btn btn-ghost">
            Details
          </Link>
        </div>
      </div>

      {episodes.length > 0 && (
        <Row title="Episodes">
          {episodes.map((e) => (
            <Link key={e.id} to={`/watch/${t.id}?ep=${e.id}`} replace className={`ep-chip${e.id === ep?.id ? ' active' : ''}`}>
              <small>
                S{e.season} · E{e.number}
              </small>
              <strong>{e.title}</strong>
              <span className="muted">{e.runtime}m</span>
            </Link>
          ))}
        </Row>
      )}

      <div className="rows">
        <Row title="Up next for you" items={more} />
      </div>
    </div>
  );
}
