import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BASE_CATALOG, CREATORS } from '../data/catalog';
import type { CreatorRef, Submission, Title } from '../types';

export interface Progress {
  t: number; // seconds watched
  d: number; // duration
  at: number; // updated timestamp
  ep?: string; // episode id
}

export interface CreatorChannel extends CreatorRef {
  createdAt: number;
  payoutEmail?: string;
}

interface Persisted {
  myList: string[];
  progress: Record<string, Progress>;
  channel: CreatorChannel | null;
  submissions: Submission[];
  following: string[];
  thumbs: Record<string, 'up' | 'down'>;
  views: Record<string, number>;
  adImpressions: Record<string, number>; // per title id
  totalAds: number;
  autoplay: boolean;
  intro: boolean;
}

const DEFAULTS: Persisted = {
  myList: [],
  progress: {},
  channel: null,
  submissions: [],
  following: [],
  thumbs: {},
  views: {},
  adImpressions: {},
  totalAds: 0,
  autoplay: true,
  intro: true,
};

const KEY = 'strmu:v1';

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

interface Toast {
  id: number;
  text: string;
  tone?: 'ok' | 'info' | 'warn';
}

interface StoreValue extends Persisted {
  catalog: Title[];
  creators: CreatorRef[];
  byId: (id: string) => Title | undefined;
  toggleList: (id: string) => void;
  inList: (id: string) => boolean;
  saveProgress: (id: string, p: Omit<Progress, 'at'>) => void;
  clearProgress: (id: string) => void;
  setChannel: (c: CreatorChannel | null) => void;
  addSubmission: (s: Submission) => void;
  updateSubmission: (id: string, patch: Partial<Submission>) => void;
  removeSubmission: (id: string) => void;
  toggleFollow: (handle: string) => void;
  setThumb: (id: string, v: 'up' | 'down' | null) => void;
  addView: (id: string) => void;
  addAdImpression: (id: string) => void;
  setAutoplay: (v: boolean) => void;
  setIntro: (v: boolean) => void;
  toasts: Toast[];
  toast: (text: string, tone?: Toast['tone']) => void;
  resetAll: () => void;
}

const Ctx = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<Persisted>(load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* storage full / private mode */
    }
  }, [s]);

  const patch = useCallback((fn: (p: Persisted) => Partial<Persisted>) => setS((p) => ({ ...p, ...fn(p) })), []);

  const localCreator = s.channel;

  const catalog = useMemo<Title[]>(() => {
    const local: Title[] = localCreator
      ? s.submissions
          .filter((x) => x.status === 'live')
          .map((x) => ({
            id: x.id,
            kind: 'creator',
            title: x.title,
            tagline: x.description.split(/[.!?]/)[0] + '.',
            description: x.description,
            year: new Date(x.submittedAt).getFullYear(),
            rating: x.rating,
            genres: x.genres,
            runtime: x.runtime,
            creator: localCreator,
            format: x.format,
            art: x.art,
            media: x.media,
            popularity: 80,
            addedDaysAgo: Math.floor((Date.now() - (x.reviewedAt ?? x.submittedAt)) / 86400000),
            local: true,
          }))
      : [];
    return [...local, ...BASE_CATALOG];
  }, [s.submissions, localCreator]);

  const index = useMemo(() => new Map(catalog.map((t) => [t.id, t])), [catalog]);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const value: StoreValue = {
    ...s,
    catalog,
    creators: localCreator ? [localCreator, ...CREATORS] : CREATORS,
    byId: (id) => index.get(id),
    inList: (id) => s.myList.includes(id),
    toggleList: (id) => {
      const has = s.myList.includes(id);
      patch((p) => ({ myList: has ? p.myList.filter((x) => x !== id) : [id, ...p.myList] }));
      toast(has ? 'Removed from My List' : 'Added to My List', has ? 'info' : 'ok');
    },
    saveProgress: (id, p) => patch((x) => ({ progress: { ...x.progress, [id]: { ...p, at: Date.now() } } })),
    clearProgress: (id) =>
      patch((x) => {
        const n = { ...x.progress };
        delete n[id];
        return { progress: n };
      }),
    setChannel: (c) => patch(() => ({ channel: c })),
    addSubmission: (sub) => patch((p) => ({ submissions: [sub, ...p.submissions] })),
    updateSubmission: (id, u) => patch((p) => ({ submissions: p.submissions.map((x) => (x.id === id ? { ...x, ...u } : x)) })),
    removeSubmission: (id) => patch((p) => ({ submissions: p.submissions.filter((x) => x.id !== id) })),
    toggleFollow: (h) => {
      const has = s.following.includes(h);
      patch((p) => ({ following: has ? p.following.filter((x) => x !== h) : [...p.following, h] }));
      toast(has ? `Unfollowed @${h}` : `Following @${h}`, has ? 'info' : 'ok');
    },
    setThumb: (id, v) =>
      patch((p) => {
        const n = { ...p.thumbs };
        if (v) n[id] = v;
        else delete n[id];
        return { thumbs: n };
      }),
    addView: (id) => patch((p) => ({ views: { ...p.views, [id]: (p.views[id] ?? 0) + 1 } })),
    addAdImpression: (id) =>
      patch((p) => ({ adImpressions: { ...p.adImpressions, [id]: (p.adImpressions[id] ?? 0) + 1 }, totalAds: p.totalAds + 1 })),
    setAutoplay: (v) => patch(() => ({ autoplay: v })),
    setIntro: (v) => patch(() => ({ intro: v })),
    toasts,
    toast,
    resetAll: () => {
      setS(DEFAULTS);
      toast('All local data cleared', 'info');
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}
