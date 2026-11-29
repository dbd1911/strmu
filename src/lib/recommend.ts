import type { Title } from '../types';

export function similar(t: Title, catalog: Title[], n = 12): Title[] {
  return catalog
    .filter((x) => x.id !== t.id)
    .map((x) => {
      const overlap = x.genres.filter((g) => t.genres.includes(g)).length;
      const score = overlap * 30 + x.popularity * 0.4 + (x.kind === t.kind ? 6 : 0) + (x.creator && x.creator.id === t.creator?.id ? 25 : 0);
      return { x, score };
    })
    .filter((s) => s.score > 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((s) => s.x);
}

export function byGenre(catalog: Title[], genre: string | string[], n = 20) {
  const gs = Array.isArray(genre) ? genre : [genre];
  return catalog
    .filter((t) => t.genres.some((g) => gs.includes(g)))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, n);
}

export function search(catalog: Title[], q: string): Title[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return catalog
    .map((t) => {
      const hay = [t.title, t.description, t.genres.join(' '), t.cast?.join(' '), t.director, t.creator?.name, t.creator?.handle, t.format, t.kind === 'series' ? 'tv show series' : t.kind === 'creator' ? 'creator original' : 'movie film']
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (!hay.includes(term)) return { t, score: 0 };
        if (t.title.toLowerCase().includes(term)) score += 10;
        if (t.title.toLowerCase().startsWith(term)) score += 8;
        score += 2;
      }
      return { t, score: score + t.popularity / 50 };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.t);
}

/** Interleave creator content into studio lists so they play side by side. */
export function interleave(a: Title[], b: Title[], every = 3): Title[] {
  const out: Title[] = [];
  let j = 0;
  a.forEach((x, i) => {
    out.push(x);
    if ((i + 1) % every === 0 && j < b.length) out.push(b[j++]);
  });
  while (j < b.length) out.push(b[j++]);
  return out;
}
