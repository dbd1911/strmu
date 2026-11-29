import type { Channel, Program, Title } from '../types';
import { BASE_CATALOG } from './catalog';

const byId = Object.fromEntries(BASE_CATALOG.map((t) => [t.id, t]));

function prog(t: Title): Program[] {
  if (t.kind === 'series' && t.seasons) {
    return t.seasons.flatMap((s) =>
      s.episodes.map((e) => ({
        titleId: t.id,
        episodeId: e.id,
        label: t.title,
        sub: `S${e.season} E${e.number} · ${e.title}`,
        minutes: roundSlot(e.runtime),
      })),
    );
  }
  return [{ titleId: t.id, label: t.title, sub: t.kind === 'creator' ? `by ${t.creator?.name}` : `${t.year} · ${t.genres.join(', ')}`, minutes: roundSlot(t.runtime) }];
}

/** Round to broadcast-friendly blocks (programs incl. ad time fill 15/30 min slots). */
function roundSlot(min: number) {
  if (min <= 15) return 15;
  return Math.ceil((min + 6) / 30) * 30;
}

function fromIds(ids: string[]): Program[] {
  return ids.flatMap((id) => (byId[id] ? prog(byId[id]) : []));
}

function fromFilter(fn: (t: Title) => boolean): Program[] {
  return BASE_CATALOG.filter(fn).flatMap(prog);
}

export const CHANNELS: Channel[] = [
  {
    id: 'strmu-premiere',
    number: 101,
    name: 'STRMU Premiere',
    category: 'Featured',
    hue: 14,
    description: 'The biggest movies on STRMU, back to back.',
    programs: fromFilter((t) => t.kind === 'movie' && t.popularity >= 85),
  },
  {
    id: 'creators-live',
    number: 102,
    name: 'Creators Live',
    category: 'Featured',
    hue: 300,
    description: 'Non-stop picks from independent STRMU creators.',
    programs: fromFilter((t) => t.kind === 'creator'),
  },
  {
    id: 'action-hub',
    number: 201,
    name: 'Action Hub',
    category: 'Movies',
    hue: 0,
    description: 'Explosions, chases and heroes 24/7.',
    programs: fromFilter((t) => t.kind === 'movie' && t.genres.includes('Action')),
  },
  {
    id: 'sci-fi-signal',
    number: 202,
    name: 'Sci-Fi Signal',
    category: 'Movies',
    hue: 200,
    description: 'Visions of the future, transmitted live.',
    programs: fromFilter((t) => t.genres.includes('Sci-Fi') && t.kind !== 'creator'),
  },
  {
    id: 'fright-night',
    number: 203,
    name: 'Fright Night',
    category: 'Movies',
    hue: 280,
    description: 'Horror and suspense. Lights off recommended.',
    programs: fromFilter((t) => t.genres.includes('Horror') || (t.genres.includes('Thriller') && t.kind === 'movie')),
  },
  {
    id: 'laugh-track',
    number: 301,
    name: 'Laugh Track',
    category: 'Entertainment',
    hue: 48,
    description: 'Comedies, sitcoms and sketches all day.',
    programs: fromFilter((t) => t.genres.includes('Comedy')),
  },
  {
    id: 'the-dropouts-247',
    number: 302,
    name: 'The Dropouts 24/7',
    category: 'Entertainment',
    hue: 320,
    description: 'Every episode of The Dropouts, on a loop.',
    programs: fromIds(['the-dropouts']),
  },
  {
    id: 'true-crime-tonight',
    number: 401,
    name: 'True Crime Tonight',
    category: 'Crime',
    hue: 220,
    description: 'Cold cases, detectives and the hunt for the truth.',
    programs: fromFilter((t) => t.genres.includes('Crime')),
  },
  {
    id: 'harbor-lights-channel',
    number: 402,
    name: 'Harbor Lights',
    category: 'Drama',
    hue: 205,
    description: 'Binge the hit drama, live.',
    programs: fromIds(['harbor-lights']),
  },
  {
    id: 'kids-zone',
    number: 501,
    name: 'Kids Zone',
    category: 'Kids & Family',
    hue: 160,
    description: 'Safe, fun animation for the whole family.',
    programs: fromFilter((t) => t.genres.some((g) => ['Animation', 'Kids', 'Family'].includes(g)) && ['TV-Y', 'TV-Y7', 'TV-G', 'PG'].includes(t.rating)),
  },
  {
    id: 'docs-247',
    number: 601,
    name: 'Docs 24/7',
    category: 'Documentary',
    hue: 100,
    description: 'Real stories, all day long.',
    programs: fromFilter((t) => t.genres.includes('Documentary')),
  },
  {
    id: 'food-travel',
    number: 602,
    name: 'Food & Travel',
    category: 'Lifestyle',
    hue: 30,
    description: 'Eat your way around the world.',
    programs: fromFilter((t) => t.genres.includes('Food') || t.genres.includes('Travel') || t.genres.includes('Reality')),
  },
];

export const CHANNEL_CATEGORIES = ['All', ...Array.from(new Set(CHANNELS.map((c) => c.category)))];
