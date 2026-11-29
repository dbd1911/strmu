import { Search as SearchIcon, X } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChannelLogo, CreatorChip, Empty } from '../components/Bits';
import { TitleCard } from '../components/TitleCard';
import { GENRES } from '../data/catalog';
import { CHANNELS } from '../data/channels';
import { useTitle } from '../lib/hooks';
import { search } from '../lib/recommend';
import { useStore } from '../lib/store';

const TRENDING = ['Deep Cover', 'Sintel', 'road trip', 'comedy', 'true crime', 'animation', 'Harbor Lights'];

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const { catalog, creators } = useStore();
  const input = useRef<HTMLInputElement>(null);
  useTitle(q ? `“${q}”` : 'Search');

  useEffect(() => {
    if (window.matchMedia('(max-width: 900px)').matches) input.current?.focus();
  }, []);

  const results = useMemo(() => search(catalog, q), [catalog, q]);
  const ql = q.toLowerCase().trim();
  const creatorHits = ql ? creators.filter((c) => c.name.toLowerCase().includes(ql) || c.handle.includes(ql)) : [];
  const channelHits = ql ? CHANNELS.filter((c) => c.name.toLowerCase().includes(ql) || c.category.toLowerCase().includes(ql)) : [];

  const setQ = (v: string) => setSp(v ? { q: v } : {}, { replace: true });

  return (
    <div className="page container page-pad">
      <div className="search-hero">
        <SearchIcon size={22} />
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search movies, shows, creators, channels" aria-label="Search" />
        {q && (
          <button className="icon-btn ghost sm" onClick={() => setQ('')} aria-label="Clear">
            <X size={18} />
          </button>
        )}
      </div>

      {!q && (
        <>
          <h3 className="section-label">Trending searches</h3>
          <div className="chips wrap">
            {TRENDING.map((t) => (
              <button key={t} className="chip" onClick={() => setQ(t)}>
                {t}
              </button>
            ))}
          </div>
          <h3 className="section-label">Browse by genre</h3>
          <div className="genre-tiles">
            {GENRES.map((g, i) => (
              <Link key={g} to={`/browse?genre=${encodeURIComponent(g)}`} className="genre-tile" style={{ ['--h' as string]: (i * 47) % 360 }}>
                {g}
              </Link>
            ))}
          </div>
        </>
      )}

      {q && (
        <>
          {channelHits.length > 0 && (
            <>
              <h3 className="section-label">Live channels</h3>
              <div className="chips wrap">
                {channelHits.map((c) => (
                  <Link key={c.id} to={`/live?ch=${c.id}`} className="channel-hit">
                    <ChannelLogo ch={c} size="sm" /> <span>Ch {c.number}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
          {creatorHits.length > 0 && (
            <>
              <h3 className="section-label">Creators</h3>
              <div className="creator-grid">
                {creatorHits.map((c) => (
                  <CreatorChip key={c.id} c={c} />
                ))}
              </div>
            </>
          )}
          <h3 className="section-label">
            {results.length} result{results.length === 1 ? '' : 's'} for “{q}”
          </h3>
          {results.length ? (
            <div className="grid grid-poster">
              {results.map((t) => (
                <TitleCard key={t.id} t={t} />
              ))}
            </div>
          ) : (
            <Empty icon={<SearchIcon />} title="No matches" body="Try a different title, genre, actor or creator name." />
          )}
        </>
      )}
    </div>
  );
}
