import {
  ArrowLeft,
  Gauge,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  TriangleAlert,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type Hls from 'hls.js';
import { AD_CONFIG, type AdCreative } from '../../data/ads';
import { cuePoints, requestAdPod } from '../../lib/ads';
import { fmtClock } from '../../lib/format';
import { resolveSrc } from '../../lib/idb';
import type { MediaSource } from '../../types';
import { AdBreak } from './AdBreak';

export interface NextUp {
  label: string;
  sub?: string;
  onPlay: () => void;
}

interface Props {
  sources: MediaSource[];
  title: string;
  subtitle?: string;
  mode?: 'vod' | 'live';
  startAt?: number;
  /** live: seconds into the current program */
  liveOffset?: () => number;
  liveProgress?: { start: number; end: number };
  liveLabel?: string;
  onProgress?: (t: number, d: number) => void;
  onEnded?: () => void;
  onAdImpression?: (ad: AdCreative) => void;
  onAdCta?: (ad: AdCreative) => void;
  onBack?: () => void;
  nextUp?: NextUp;
  autoPlay?: boolean;
  autoAdvance?: boolean;
  adsEnabled?: boolean;
  compact?: boolean;
  overlay?: ReactNode;
}

interface AdState {
  podId: number;
  pod: AdCreative[];
  i: number;
  left: number;
  paused: boolean;
}

const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
let podCounter = 0;

export function VideoPlayer({
  sources,
  title,
  subtitle,
  mode = 'vod',
  startAt = 0,
  liveOffset,
  liveProgress,
  liveLabel,
  onProgress,
  onEnded,
  onAdImpression,
  onAdCta,
  onBack,
  nextUp,
  autoPlay = true,
  autoAdvance = true,
  adsEnabled = true,
  compact = false,
  overlay,
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const wantPlay = useRef(autoPlay);
  const cuesDone = useRef(new Set<number>());
  const hideTimer = useRef<number>(0);
  const lastTap = useRef<{ t: number; x: number }>({ t: 0, x: 0 });
  const liveWatch = useRef(0);

  const [srcIdx, setSrcIdx] = useState(0);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [buf, setBuf] = useState(0);
  const [muted, setMuted] = useState(false);
  const [vol, setVol] = useState(1);
  const [fs, setFs] = useState(false);
  const [ui, setUi] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);
  const [cues, setCues] = useState<number[]>([]);
  const [ad, setAd] = useState<AdState | null>(null);
  const [endCard, setEndCard] = useState<number | null>(null);
  const [hover, setHover] = useState<{ x: number; t: number } | null>(null);
  const [ripple, setRipple] = useState<{ side: 'l' | 'r'; k: number } | null>(null);
  const [speed, setSpeed] = useState(1);
  const [tick, setTick] = useState(0);

  const isLive = mode === 'live';
  const srcKey = sources.map((s) => s.src).join('|');

  /* ---------------- playback helpers ---------------- */

  const tryPlay = useCallback(() => {
    const v = video.current;
    if (!v) return;
    v.play()
      .then(() => setNeedsTap(false))
      .catch(() => {
        // Autoplay with sound blocked — retry muted, then fall back to tap-to-play.
        v.muted = true;
        setMuted(true);
        v.play()
          .then(() => setNeedsTap(false))
          .catch(() => setNeedsTap(true));
      });
  }, []);

  const startPod = useCallback(
    (size: number) => {
      if (!adsEnabled) return;
      video.current?.pause();
      const pod = requestAdPod(size);
      setAd({ podId: ++podCounter, pod, i: 0, left: pod[0].seconds, paused: false });
    },
    [adsEnabled],
  );

  // pre-roll
  useEffect(() => {
    if (adsEnabled && !isLive) startPod(AD_CONFIG.prerollPodSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- source loading (+ fallbacks) ---------------- */

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let cancelled = false;
    const s = sources[srcIdx];
    if (!s) {
      setFailed(true);
      setWaiting(false);
      return;
    }
    setWaiting(true);
    const next = () => !cancelled && setSrcIdx((i) => i + 1);
    (async () => {
      const url = await resolveSrc(s.src);
      if (cancelled) return;
      if (!url) return next();
      hlsRef.current?.destroy();
      hlsRef.current = null;
      const isHls = s.type === 'hls' || /\.m3u8(\?|$)/.test(url);
      if (isHls && !v.canPlayType('application/vnd.apple.mpegurl')) {
        const { default: HlsCtor } = await import('hls.js');
        if (cancelled) return;
        if (!HlsCtor.isSupported()) return next();
        const hls = new HlsCtor({ capLevelToPlayerSize: true, startLevel: -1 });
        hls.on(HlsCtor.Events.ERROR, (_e, data) => {
          if (data.fatal) next();
        });
        hls.loadSource(url);
        hls.attachMedia(v);
        hlsRef.current = hls;
      } else {
        v.src = url;
        v.load();
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srcKey, srcIdx]);

  useEffect(() => () => hlsRef.current?.destroy(), []);

  /* ---------------- ad timer ---------------- */

  useEffect(() => {
    if (!ad || ad.paused) return;
    const id = window.setInterval(() => setAd((a) => (a ? { ...a, left: a.left - 0.25 } : a)), 250);
    return () => clearInterval(id);
  }, [ad?.podId, ad?.i, ad?.paused]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ad || ad.left > 0) return;
    if (ad.i + 1 < ad.pod.length) setAd({ ...ad, i: ad.i + 1, left: ad.pod[ad.i + 1].seconds });
    else {
      setAd(null);
      if (wantPlay.current) tryPlay();
    }
  }, [ad?.left]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ad) onAdImpression?.(ad.pod[ad.i]);
  }, [ad?.podId, ad?.i]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------- live: ad breaks by watch time + clock ---------------- */

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      if (playing && !ad) {
        liveWatch.current += 1;
        if (liveWatch.current >= AD_CONFIG.liveBreakEvery) {
          liveWatch.current = 0;
          startPod(AD_CONFIG.midrollPodSize);
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [isLive, playing, ad, startPod]);

  /* ---------------- end card countdown ---------------- */

  useEffect(() => {
    if (endCard === null || !nextUp) return;
    if (endCard <= 0) {
      setEndCard(null);
      nextUp.onPlay();
      return;
    }
    const id = setTimeout(() => setEndCard((c) => (c === null ? c : c - 1)), 1000);
    return () => clearTimeout(id);
  }, [endCard, nextUp]);

  /* ---------------- video events ---------------- */

  const onLoaded = () => {
    const v = video.current!;
    setDur(v.duration);
    setFailed(false);
    if (!isLive) {
      const c = adsEnabled ? cuePoints(v.duration) : [];
      setCues(c);
      if (startAt > 5 && startAt < v.duration - 10) {
        v.currentTime = startAt;
        c.filter((x) => x <= startAt).forEach((x) => cuesDone.current.add(x));
      }
    } else if (liveOffset && isFinite(v.duration)) {
      v.currentTime = liveOffset() % v.duration;
    }
    v.playbackRate = speed;
    if (wantPlay.current && !ad) tryPlay();
  };

  const onTime = () => {
    const v = video.current!;
    setTime(v.currentTime);
    if (v.buffered.length) setBuf(v.buffered.end(v.buffered.length - 1));
    if (!isLive && !ad && !v.paused) {
      const pending = cues.filter((c) => !cuesDone.current.has(c) && v.currentTime >= c);
      if (pending.length) {
        pending.forEach((c) => cuesDone.current.add(c));
        startPod(AD_CONFIG.midrollPodSize);
        return;
      }
    }
    onProgress?.(v.currentTime, v.duration);
  };

  const onEnd = () => {
    if (isLive) return;
    setPlaying(false);
    onEnded?.();
    if (nextUp && autoAdvance) setEndCard(10);
  };

  /* ---------------- controls ---------------- */

  const togglePlay = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (ad) {
      setAd((a) => (a ? { ...a, paused: !a.paused } : a));
      return;
    }
    if (v.paused) {
      wantPlay.current = true;
      if (v.ended) v.currentTime = 0;
      tryPlay();
    } else {
      wantPlay.current = false;
      v.pause();
    }
  }, [ad, tryPlay]);

  const seekBy = useCallback(
    (d: number) => {
      const v = video.current;
      if (!v || ad || isLive) return;
      v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + d));
    },
    [ad, isLive],
  );

  const setVolume = (x: number) => {
    const v = video.current;
    if (!v) return;
    v.volume = x;
    v.muted = x === 0;
    setVol(x);
    setMuted(x === 0);
  };

  const toggleMute = useCallback(() => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted && v.volume === 0) v.volume = 0.6;
    setMuted(v.muted);
    setVol(v.volume);
    setNeedsTap(false);
  }, []);

  const toggleFs = useCallback(async () => {
    const el = wrap.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    if (el.requestFullscreen) {
      await el.requestFullscreen().catch(() => {});
      try {
        await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape');
      } catch {
        /* not supported */
      }
    } else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else v?.webkitEnterFullscreen?.();
  }, []);

  const goLive = () => {
    const v = video.current;
    if (v && liveOffset && isFinite(v.duration)) v.currentTime = liveOffset() % v.duration;
    wantPlay.current = true;
    tryPlay();
  };

  useEffect(() => {
    const on = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (k === 'f') toggleFs();
      else if (k === 'm') toggleMute();
      else if (k === 'arrowright' || k === 'l') seekBy(10);
      else if (k === 'arrowleft' || k === 'j') seekBy(-10);
      else return;
      poke();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // auto-hide UI
  const poke = () => {
    setUi(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (!video.current?.paused) setUi(false);
    }, 3000);
  };
  useEffect(() => {
    if (!playing) setUi(true);
    else poke();
    return () => clearTimeout(hideTimer.current);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  const onGesture = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      togglePlay();
      poke();
      return;
    }
    const now = Date.now();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (now - lastTap.current.t < 300 && !isLive && !ad) {
      const side = x < rect.width / 2 ? 'l' : 'r';
      seekBy(side === 'l' ? -10 : 10);
      setRipple({ side, k: now });
      lastTap.current = { t: 0, x };
      return;
    }
    lastTap.current = { t: now, x };
    if (ui && playing) setUi(false);
    else poke();
  };

  const cycleSpeed = () => {
    const nx = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    setSpeed(nx);
    if (video.current) video.current.playbackRate = nx;
  };

  const retry = () => {
    setFailed(false);
    setSrcIdx(0);
  };

  const pct = dur ? (time / dur) * 100 : 0;
  const bufPct = dur ? (buf / dur) * 100 : 0;
  void tick;
  const livePct = liveProgress ? Math.min(100, ((Date.now() - liveProgress.start) / (liveProgress.end - liveProgress.start)) * 100) : 0;
  const VolIcon = muted || vol === 0 ? VolumeX : vol < 0.5 ? Volume1 : Volume2;
  const showUi = ui || !playing || !!ad;

  return (
    <div
      ref={wrap}
      className={`player${compact ? ' compact' : ''}${showUi ? ' ui-on' : ' ui-off'}${fs ? ' is-fs' : ''}${ad ? ' in-ad' : ''}`}
      onMouseMove={poke}
      onMouseLeave={() => playing && setUi(false)}
    >
      <video
        ref={video}
        playsInline
        preload="auto"
        loop={isLive}
        onLoadedMetadata={onLoaded}
        onTimeUpdate={onTime}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onEnded={onEnd}
        onVolumeChange={() => video.current && setMuted(video.current.muted)}
        onError={() => {
          if (!hlsRef.current) setSrcIdx((i) => i + 1);
        }}
      />

      <div className="player-gesture" onPointerUp={onGesture} />

      {ripple && (
        <div key={ripple.k} className={`seek-ripple ${ripple.side}`} onAnimationEnd={() => setRipple(null)}>
          {ripple.side === 'l' ? <RotateCcw size={26} /> : <RotateCw size={26} />}
          <span>10s</span>
        </div>
      )}

      {waiting && !failed && !ad && (
        <div className="player-spinner">
          <Loader2 size={44} />
        </div>
      )}

      {failed && (
        <div className="player-error">
          <TriangleAlert size={36} />
          <h3>This stream is taking a break</h3>
          <p>We couldn’t load the video. Check your connection and try again.</p>
          <button className="btn btn-primary" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {needsTap && !ad && !failed && (
        <button className="player-bigplay" onClick={togglePlay} aria-label="Play">
          <Play size={38} fill="currentColor" />
        </button>
      )}

      {!playing && !needsTap && !waiting && !ad && !failed && endCard === null && (
        <button className="player-bigplay" onClick={togglePlay} aria-label="Play">
          <Play size={38} fill="currentColor" />
        </button>
      )}

      {muted && playing && !ad && (
        <button className="unmute-pill" onClick={toggleMute}>
          <VolumeX size={16} /> Tap to unmute
        </button>
      )}

      {/* Top bar */}
      <div className="player-top">
        {onBack && (
          <button className="icon-btn ghost" onClick={onBack} aria-label="Back">
            <ArrowLeft />
          </button>
        )}
        <div className="player-titles">
          {isLive && (
            <span className="live-badge">
              <span className="live-dot" /> LIVE{liveLabel ? ` · ${liveLabel}` : ''}
            </span>
          )}
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </div>
        {overlay}
      </div>

      {ad && (
        <AdBreak
          pod={ad.pod}
          index={ad.i}
          left={Math.max(0, ad.left)}
          paused={ad.paused}
          onTogglePause={() => setAd((a) => (a ? { ...a, paused: !a.paused } : a))}
          onCta={(x) => {
            setAd((a) => (a ? { ...a, paused: true } : a));
            onAdCta?.(x);
          }}
        />
      )}

      {endCard !== null && nextUp && (
        <div className="endcard">
          <span className="endcard-eyebrow">Up next in {endCard}s</span>
          <strong>{nextUp.label}</strong>
          {nextUp.sub && <span>{nextUp.sub}</span>}
          <div className="endcard-actions">
            <button className="btn btn-primary" onClick={() => (setEndCard(null), nextUp.onPlay())}>
              <Play size={18} fill="currentColor" /> Play now
            </button>
            <button className="btn btn-glass" onClick={() => setEndCard(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Bottom controls */}
      {!ad && (
        <div className="player-bottom" onPointerUp={(e) => e.stopPropagation()}>
          {isLive ? (
            <div className="live-progress">
              <span style={{ width: `${livePct}%` }} />
            </div>
          ) : (
            <div
              className="seek"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
                setHover({ x, t: (x / r.width) * dur });
              }}
              onPointerLeave={() => setHover(null)}
            >
              <div className="seek-rail">
                <span className="seek-buf" style={{ width: `${bufPct}%` }} />
                <span className="seek-fill" style={{ width: `${pct}%` }} />
                {cues.map((c) => (
                  <i key={c} className={`seek-cue${cuesDone.current.has(c) ? ' done' : ''}`} style={{ left: `${(c / dur) * 100}%` }} />
                ))}
                <span className="seek-thumb" style={{ left: `${pct}%` }} />
              </div>
              {hover && dur > 0 && (
                <span className="seek-tip" style={{ left: hover.x }}>
                  {fmtClock(hover.t)}
                </span>
              )}
              <input
                type="range"
                min={0}
                max={dur || 0}
                step={0.1}
                value={time}
                aria-label="Seek"
                onChange={(e) => {
                  const v = video.current;
                  if (v) v.currentTime = Number(e.target.value);
                  setTime(Number(e.target.value));
                }}
              />
            </div>
          )}
          <div className="controls">
            <button className="icon-btn ghost" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
            {!isLive && (
              <>
                <button className="icon-btn ghost hide-xs" onClick={() => seekBy(-10)} aria-label="Back 10 seconds">
                  <RotateCcw size={20} />
                </button>
                <button className="icon-btn ghost hide-xs" onClick={() => seekBy(10)} aria-label="Forward 10 seconds">
                  <RotateCw size={20} />
                </button>
              </>
            )}
            <div className="vol">
              <button className="icon-btn ghost" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
                <VolIcon size={22} />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : vol}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Volume"
                style={{ ['--pct' as string]: `${(muted ? 0 : vol) * 100}%` }}
              />
            </div>
            <span className="time">
              {isLive ? (
                <button className="go-live" onClick={goLive}>
                  <span className="live-dot" /> Go live
                </button>
              ) : (
                <>
                  {fmtClock(time)} <em>/ {fmtClock(dur)}</em>
                </>
              )}
            </span>
            <span className="spacer" />
            {!isLive && (
              <button className="icon-btn ghost speed" onClick={cycleSpeed} aria-label="Playback speed">
                {speed === 1 ? <Gauge size={20} /> : <b>{speed}×</b>}
              </button>
            )}
            {nextUp && !compact && (
              <button className="btn btn-ghost btn-sm hide-xs" onClick={nextUp.onPlay}>
                <SkipForward size={18} /> Next
              </button>
            )}
            <button className="icon-btn ghost" onClick={toggleFs} aria-label={fs ? 'Exit full screen' : 'Full screen'}>
              {fs ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
