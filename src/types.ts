export type Kind = 'movie' | 'series' | 'creator';

export type Motif =
  | 'slash'
  | 'orbit'
  | 'horizon'
  | 'grid'
  | 'eclipse'
  | 'dots'
  | 'bloom'
  | 'topo'
  | 'blobs'
  | 'bars'
  | 'sun'
  | 'wave';

export interface Art {
  h1: number; // primary hue
  h2: number; // secondary hue
  motif: Motif;
  font?: 'display' | 'serif' | 'condensed' | 'round';
  image?: string; // optional real still / uploaded thumbnail (may be idb:key)
}

export interface MediaSource {
  src: string; // http(s) url, .m3u8 for HLS, or idb:<key> for locally uploaded files
  type?: 'mp4' | 'hls';
}

export interface Episode {
  id: string;
  season: number;
  number: number;
  title: string;
  description: string;
  runtime: number; // minutes
  media: MediaSource[];
}

export interface Season {
  number: number;
  episodes: Episode[];
}

export interface CreatorRef {
  id: string;
  name: string;
  handle: string;
  hue: number;
  verified?: boolean;
  bio?: string;
  followers?: number;
  local?: boolean; // created on this device via Studio
}

export interface Title {
  id: string;
  kind: Kind;
  title: string;
  tagline: string;
  description: string;
  year: number;
  rating: string; // TV-G, TV-PG, TV-14, TV-MA, PG-13, R ...
  genres: string[];
  runtime: number; // minutes (movies / creator videos)
  cast?: string[];
  director?: string;
  art: Art;
  media: MediaSource[];
  seasons?: Season[];
  creator?: CreatorRef;
  format?: string; // creator content: Short Film, Vlog, Documentary...
  popularity: number; // 0-100
  addedDaysAgo: number;
  license?: string;
  featured?: boolean;
  local?: boolean;
}

export type SubmissionStatus = 'review' | 'live' | 'rejected';

export interface Submission {
  id: string;
  title: string;
  description: string;
  format: string;
  genres: string[];
  rating: string;
  tags: string[];
  media: MediaSource[];
  art: Art;
  runtime: number;
  status: SubmissionStatus;
  submittedAt: number;
  reviewedAt?: number;
  rejectReason?: string;
  monetize: boolean;
  checks: { label: string; ok: boolean }[];
}

export interface Program {
  titleId: string;
  episodeId?: string;
  label: string; // display name
  sub?: string;
  minutes: number;
}

export interface Channel {
  id: string;
  number: number;
  name: string;
  category: string;
  hue: number;
  description: string;
  programs: Program[];
}
