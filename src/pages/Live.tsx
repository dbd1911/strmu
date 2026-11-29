import { Bell, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChannelLogo } from '../components/Bits';
import { VideoPlayer } from '../components/player/VideoPlayer';
import { CHANNELS, CHANNEL_CATEGORIES } from '../data/channels';
import { fmtTime } from '../lib/format';
import { useNow, useTitle } from '../lib/hooks';
import { nowPlaying, slotsBetween, type Slot } from '../lib/schedule';
import { useStore } from '../lib/store';
import type { Channel } from '../types';

const HALF = 30 * 60_000;
const WINDOW = 3 * 60 * 60_000; // 3h guide window

export default function Live() {
  useTitle('Live TV');
  const [sp, setSp] = useSearchParams();
  const [cat, setCat] = useState('All');
  const now = useNow(15_000);
  const { byId, addAdImpression, toast } = useStore();
  const chId = sp.get('ch') ?? CHANNELS[0].id;
  const ch = CHANNELS.find((c) => c.id === chId) ?? CHANNELS[0];
  const { now: slot, next } = nowPlaying(ch, now);
  const title = slot ? byId(slot.program.titleId) : undefined;
  const ep = slot?.program.episodeId ? title?.seasons?.flatMap((s) => s.episodes).find((e) => e.id === slot.program.episodeId) : undefined;
  const media = ep?.media ?? title?.media ?? [];
  const guideRef = useRef<HTMLDivElement>(null);

  // re-render exactly when the current program ends so the player tunes to the next one
  const [, force] = useState(0);
  useEffect(() => {
    if (!slot) return;
    const ms = slot.end - Date.now() + 200;
    const id = setTimeout(() => force((x) => x + 1), Math.max(1000, ms));
    return () => clearTimeout(id);
  }, [slot?.start, slot?.end]); // eslint-disable-line react-hooks/exhaustive-deps

  const windowStart = Math.floor(now / HALF) * HALF;
  const windowEnd = windowStart + WINDOW;
  const marks = Array.from({ length: WINDOW / HALF }, (_, i) => windowStart + i * HALF);
  const nowPct = ((now - windowStart) / WINDOW) * 100;

  const channels = useMemo(() => (cat === 'All' ? CHANNELS : CHANNELS.filter((c) => c.category === cat)), [cat]);

  const tune = (c: Channel) => {
    setSp({ ch: c.id }, { replace: true });
    if (window.matchMedia('(max-width: 900px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const step = (d: number) => {
    const i = CHANNELS.indexOf(ch);
    tune(CHANNELS[(i + d + CHANNELS.length) % CHANNELS.length]);
  };

  const onSlot = (c: Channel, s: Slot) => {
    if (s.start <= now && s.end > now) tune(c);
    else toast(`Reminder set: ${s.program.label} at ${fmtTime(new Date(s.start))} on ${c.name}`, 'ok');
  };

  return (
    <div className="page-live">
      <section className="live-top">
        <div className="live-player">
          {slot && media.length > 0 ? (
            <VideoPlayer
              key={ch.id + slot.start}
              sources={media}
              mode="live"
              title={slot.program.label}
              subtitle={slot.program.sub}
              liveLabel={`Ch ${ch.number}`}
              liveOffset={() => (Date.now() - slot.start) / 1000}
              liveProgress={{ start: slot.start, end: slot.end }}
              onAdImpression={() => addAdImpression(slot.program.titleId)}
              onAdCta={(ad) => toast(`Demo ad — ${ad.advertiser} would open in a new tab`, 'info')}
              compact
            />
          ) : (
            <div className="player compact" />
          )}
        </div>
        <aside className="live-now">
          <div className="live-now-ch">
            <ChannelLogo ch={ch} size="lg" />
            <div>
              <span className="muted">Channel {ch.number} · {ch.category}</span>
              <strong>{ch.name}</strong>
            </div>
            <div className="ch-step">
              <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous channel">
                <ChevronUp size={18} />
              </button>
              <button className="icon-btn" onClick={() => step(1)} aria-label="Next channel">
                <ChevronDown size={18} />
              </button>
            </div>
          </div>
          {slot && (
            <div className="live-now-prog">
              <span className="live-badge">
                <span className="live-dot" /> On now · {fmtTime(new Date(slot.start))} – {fmtTime(new Date(slot.end))}
              </span>
              <h1>{slot.program.label}</h1>
              {slot.program.sub && <p className="muted">{slot.program.sub}</p>}
              <p className="live-desc">{ep?.description ?? title?.description}</p>
              <div className="live-card-bar">
                <span style={{ width: `${((now - slot.start) / (slot.end - slot.start)) * 100}%` }} />
              </div>
              {title && (
                <Link to={`/title/${title.id}`} className="btn btn-glass btn-sm">
                  <Info size={16} /> Watch from the start
                </Link>
              )}
            </div>
          )}
          {next && (
            <div className="live-next">
              <span className="eyebrow">Up next · {fmtTime(new Date(next.start))}</span>
              <strong>{next.program.label}</strong>
              {next.program.sub && <span className="muted">{next.program.sub}</span>}
            </div>
          )}
        </aside>
      </section>

      <section className="guide-wrap container-wide">
        <div className="guide-head">
          <h2>Channel guide</h2>
          <div className="chips scroll-x">
            {CHANNEL_CATEGORIES.map((c) => (
              <button key={c} className={`chip${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="guide" ref={guideRef}>
          <div className="guide-grid">
            <div className="guide-corner">
              <span>Today</span>
            </div>
            <div className="guide-times">
              {marks.map((m) => (
                <span key={m}>{fmtTime(new Date(m))}</span>
              ))}
              <i className="guide-now" style={{ left: `${nowPct}%` }} />
            </div>
            {channels.map((c) => {
              const slots = slotsBetween(c, windowStart, windowEnd);
              const active = c.id === ch.id;
              return (
                <div className={`guide-row${active ? ' active' : ''}`} key={c.id}>
                  <button className="guide-ch" onClick={() => tune(c)} aria-label={`Tune to ${c.name}`}>
                    <span className="guide-num">{c.number}</span>
                    <ChannelLogo ch={c} size="sm" />
                  </button>
                  <div className="guide-progs">
                    {slots.map((s) => {
                      const left = Math.max(0, ((s.start - windowStart) / WINDOW) * 100);
                      const right = Math.min(100, ((s.end - windowStart) / WINDOW) * 100);
                      const live = s.start <= now && s.end > now;
                      return (
                        <button
                          key={s.start}
                          className={`guide-prog${live ? ' live' : ''}${live && active ? ' playing' : ''}`}
                          style={{ left: `${left}%`, width: `${right - left}%` }}
                          onClick={() => onSlot(c, s)}
                          title={`${s.program.label}${s.program.sub ? ' — ' + s.program.sub : ''}`}
                        >
                          <strong>{s.program.label}</strong>
                          <span>
                            {live && <em className="live-dot" />}
                            {s.program.sub ?? `${fmtTime(new Date(s.start))}`}
                          </span>
                          {live && <i className="guide-prog-bar" style={{ width: `${((now - s.start) / (s.end - s.start)) * 100}%` }} />}
                          {!live && s.start > now && <Bell size={12} className="guide-bell" />}
                        </button>
                      );
                    })}
                    <i className="guide-now" style={{ left: `${nowPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
