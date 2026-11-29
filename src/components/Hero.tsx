import { Check, Info, Play, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Title } from '../types';
import { useStore } from '../lib/store';
import { ArtBackdrop, ArtTitle } from './Art';
import { metaLine } from './TitleCard';

export function Hero({ items }: { items: Title[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const { inList, toggleList } = useStore();
  const nav = useNavigate();

  useEffect(() => {
    if (paused || items.length < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % items.length), 8000);
    return () => clearTimeout(t);
  }, [i, paused, items.length]);

  if (!items.length) return null;
  const t = items[i];

  return (
    <section className="hero" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {items.map((x, idx) => (
        <div key={x.id} className={`hero-bg${idx === i ? ' active' : ''}`} aria-hidden={idx !== i}>
          <ArtBackdrop art={x.art} seed={x.id} />
        </div>
      ))}
      <div className="hero-shade" />
      <div className="hero-content container" key={t.id}>
        <div className="hero-eyebrow">
          {t.kind === 'creator' ? (
            <span className="pill pill-creator">Creator Spotlight</span>
          ) : t.license ? (
            <span className="pill">Open Movie Collection</span>
          ) : (
            <span className="pill">{t.kind === 'series' ? 'Hit Series' : 'Featured Movie'}</span>
          )}
          <span className="pill pill-free">Free · No subscription</span>
        </div>
        <ArtTitle art={t.art} title={t.title} size="lg" />
        <div className="hero-meta">
          <span>{t.year}</span>
          <span className="rating-box">{t.rating}</span>
          <span>{metaLine(t).split(' · ')[0]}</span>
          <span>{t.genres.join(' · ')}</span>
        </div>
        <p className="hero-desc">{t.description}</p>
        <div className="hero-actions">
          <button className="btn btn-primary btn-lg" onClick={() => nav(`/watch/${t.id}`)}>
            <Play size={20} fill="currentColor" /> Watch free
          </button>
          <Link to={`/title/${t.id}`} className="btn btn-glass btn-lg">
            <Info size={20} /> More info
          </Link>
          <button className="icon-btn lg" aria-label="My List" onClick={() => toggleList(t.id)}>
            {inList(t.id) ? <Check /> : <Plus />}
          </button>
        </div>
      </div>
      <div className="hero-dots container">
        {items.map((x, idx) => (
          <button key={x.id} className={idx === i ? 'active' : ''} onClick={() => setI(idx)} aria-label={`Show ${x.title}`}>
            {idx === i && !paused && <span />}
          </button>
        ))}
      </div>
    </section>
  );
}
