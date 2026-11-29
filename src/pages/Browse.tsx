import { SlidersHorizontal } from 'lucide-react';
import { Fragment, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { TitleCard } from '../components/TitleCard';
import { GENRES } from '../data/catalog';
import { useTitle } from '../lib/hooks';
import { useStore } from '../lib/store';

const TYPES = [
  { key: '', label: 'All' },
  { key: 'movies', label: 'Movies' },
  { key: 'series', label: 'TV Shows' },
  { key: 'creators', label: 'Creators' },
];

const SORTS = [
  { key: 'popular', label: 'Most popular' },
  { key: 'new', label: 'Newest' },
  { key: 'az', label: 'A–Z' },
  { key: 'year', label: 'Release year' },
];

export default function Browse() {
  const { type = '' } = useParams();
  const [sp, setSp] = useSearchParams();
  const genre = sp.get('genre') ?? '';
  const sort = sp.get('sort') ?? 'popular';
  const { catalog } = useStore();

  const label = TYPES.find((t) => t.key === type)?.label ?? 'All';
  useTitle(genre ? `${genre} ${label === 'All' ? '' : label}` : label === 'All' ? 'Browse' : label);

  const items = useMemo(() => {
    let list = catalog.filter((t) =>
      type === 'movies' ? t.kind === 'movie' : type === 'series' ? t.kind === 'series' : type === 'creators' ? t.kind === 'creator' : true,
    );
    if (genre) list = list.filter((t) => t.genres.includes(genre));
    const s = [...list];
    if (sort === 'new') s.sort((a, b) => a.addedDaysAgo - b.addedDaysAgo);
    else if (sort === 'az') s.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'year') s.sort((a, b) => b.year - a.year);
    else s.sort((a, b) => b.popularity - a.popularity);
    return s;
  }, [catalog, type, genre, sort]);

  const availableGenres = useMemo(() => {
    const base = catalog.filter((t) =>
      type === 'movies' ? t.kind === 'movie' : type === 'series' ? t.kind === 'series' : type === 'creators' ? t.kind === 'creator' : true,
    );
    return GENRES.filter((g) => base.some((t) => t.genres.includes(g)));
  }, [catalog, type]);

  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };

  return (
    <div className="page container page-pad">
      <header className="page-head">
        <div>
          <span className="eyebrow">Browse · Always free</span>
          <h1>
            {genre ? `${genre} ` : ''}
            {label === 'All' ? (genre ? '' : 'Everything on STRMU') : label}
          </h1>
          <p className="muted">
            {items.length} title{items.length === 1 ? '' : 's'}
            {type === 'creators' && ' from independent creators'}
          </p>
        </div>
        <label className="select">
          <SlidersHorizontal size={16} />
          <select value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort by">
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="tabs" role="tablist">
        {TYPES.map((t) => (
          <Link key={t.key} to={`/browse${t.key ? '/' + t.key : ''}${sp.toString() ? '?' + sp.toString() : ''}`} className={type === t.key ? 'active' : ''} role="tab" aria-selected={type === t.key}>
            {t.label}
          </Link>
        ))}
      </div>

      <div className="chips scroll-x">
        <button className={`chip${!genre ? ' active' : ''}`} onClick={() => set('genre', '')}>
          All genres
        </button>
        {availableGenres.map((g) => (
          <button key={g} className={`chip${genre === g ? ' active' : ''}`} onClick={() => set('genre', genre === g ? '' : g)}>
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-poster">
        {items.map((t, i) => (
          <Fragment key={t.id}>
            <TitleCard t={t} />
            {(i + 1) % 18 === 0 && (
              <div className="grid-span">
                <AdSlot seed={i} />
              </div>
            )}
          </Fragment>
        ))}
      </div>
      {!items.length && <p className="muted center pad-xl">Nothing here yet — try another genre.</p>}
    </div>
  );
}
