import { ArrowRight, Flame, Radio, Sparkles, Upload } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { ChannelLogo, CreatorChip } from '../components/Bits';
import { Hero } from '../components/Hero';
import { Row } from '../components/Row';
import { CHANNELS } from '../data/channels';
import { useNow, useTitle } from '../lib/hooks';
import { byGenre, interleave, similar } from '../lib/recommend';
import { nowPlaying } from '../lib/schedule';
import { useStore } from '../lib/store';
import { fmtTime } from '../lib/format';

export default function Home() {
  useTitle('');
  const { catalog, progress, creators, byId } = useStore();
  const now = useNow();

  const data = useMemo(() => {
    const pop = [...catalog].sort((a, b) => b.popularity - a.popularity);
    const creator = catalog.filter((t) => t.kind === 'creator').sort((a, b) => Number(!!b.local) - Number(!!a.local) || a.addedDaysAgo - b.addedDaysAgo || b.popularity - a.popularity);
    const studio = catalog.filter((t) => t.kind !== 'creator');
    const heroIds = ['deep-cover', 'sintel', 'harbor-lights', creator[0]?.id, 'static-bloom', 'tears-of-steel'];
    const hero = heroIds.map((id) => catalog.find((t) => t.id === id)).filter(Boolean) as typeof catalog;
    const continueWatching = Object.entries(progress)
      .filter(([, p]) => p.d && p.t / p.d < 0.95 && p.t > 5)
      .sort((a, b) => b[1].at - a[1].at)
      .map(([id]) => byId(id))
      .filter(Boolean) as typeof catalog;
    const last = continueWatching[0];
    const mix = (genre: string | string[]) =>
      interleave(byGenre(studio, genre, 16), byGenre(creator, genre, 6), 3);
    return {
      hero,
      top10: pop.filter((t) => t.kind !== 'creator').slice(0, 10),
      creator,
      newest: [...catalog].sort((a, b) => a.addedDaysAgo - b.addedDaysAgo).slice(0, 16),
      series: catalog.filter((t) => t.kind === 'series').sort((a, b) => b.popularity - a.popularity),
      open: catalog.filter((t) => t.license),
      continueWatching,
      because: last ? { t: last, items: similar(last, catalog, 14) } : null,
      action: mix(['Action', 'Western']),
      comedy: mix('Comedy'),
      scifi: mix('Sci-Fi'),
      thrill: mix(['Thriller', 'Horror', 'Crime']),
      docs: mix(['Documentary', 'Food', 'Travel']),
      family: mix(['Family', 'Animation', 'Kids']),
      drama: mix(['Drama', 'Romance']),
    };
  }, [catalog, progress, byId]);

  return (
    <div className="page-home">
      <Hero items={data.hero} />

      <div className="rows">
        {data.continueWatching.length > 0 && <Row title="Continue watching" items={data.continueWatching} variant="landscape" />}

        <Row title="On now" icon={<Radio size={20} className="accent" />} to="/live" subtitle="Live channels, always free. Just tune in.">
          {CHANNELS.slice(0, 10).map((ch) => {
            const { now: slot } = nowPlaying(ch, now);
            const t = slot && byId(slot.program.titleId);
            const pct = slot ? ((now - slot.start) / (slot.end - slot.start)) * 100 : 0;
            return (
              <Link key={ch.id} to={`/live?ch=${ch.id}`} className="live-card">
                <div className="live-card-top">
                  <ChannelLogo ch={ch} size="sm" />
                  <span className="live-badge sm">
                    <span className="live-dot" /> LIVE
                  </span>
                </div>
                <strong>{slot?.program.label ?? 'Off air'}</strong>
                <span className="muted">{slot?.program.sub ?? t?.genres.join(', ')}</span>
                <div className="live-card-bar">
                  <span style={{ width: `${pct}%` }} />
                </div>
                <small className="muted">
                  {slot && `${fmtTime(new Date(slot.start))} – ${fmtTime(new Date(slot.end))}`} · Ch {ch.number}
                </small>
              </Link>
            );
          })}
        </Row>

        <Row title="Top 10 on STRMU today" icon={<Flame size={20} className="accent" />} items={data.top10} ranked />

        <Row
          title="Creator Spotlight"
          icon={<Sparkles size={20} className="accent" />}
          subtitle="Original work from independent creators, streaming right alongside the classics."
          items={data.creator}
          variant="landscape"
          to="/browse/creators"
        />

        <Row title="New on STRMU" items={data.newest} to="/browse?sort=new" />

        <div className="container">
          <AdSlot seed={1} />
        </div>

        <Row title="Binge-worthy TV" items={data.series} variant="landscape" to="/browse/series" />

        {data.because && data.because.items.length > 0 && <Row title={`Because you watched ${data.because.t.title}`} items={data.because.items} />}

        <Row title="Action & Adventure" items={data.action} to="/browse?genre=Action" />
        <Row title="Laugh out loud" items={data.comedy} to="/browse?genre=Comedy" />

        <section className="container cta-band">
          <div>
            <span className="eyebrow">For creators</span>
            <h2>Your work belongs on the big screen.</h2>
            <p>Submit films, series and videos to STRMU. Approved content streams next to Hollywood titles — and you earn 55% of the ad revenue it generates.</p>
          </div>
          <div className="cta-band-actions">
            <Link to="/studio/upload" className="btn btn-primary btn-lg">
              <Upload size={20} /> Submit content
            </Link>
            <Link to="/creators" className="btn btn-glass btn-lg">
              How it works <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        <Row title="Sci-Fi & Beyond" items={data.scifi} to="/browse?genre=Sci-Fi" />
        <Row title="Edge of your seat" items={data.thrill} to="/browse?genre=Thriller" />

        <Row title="Creators to follow" subtitle="Follow to get their new uploads first.">
          {creators.filter((c) => !c.local).map((c) => (
            <CreatorChip key={c.id} c={c} />
          ))}
        </Row>

        <Row title="Real stories" items={data.docs} variant="landscape" to="/browse?genre=Documentary" />
        <Row title="Family movie night" items={data.family} to="/browse?genre=Family" />
        <Row title="Drama & Romance" items={data.drama} to="/browse?genre=Drama" />

        <div className="container">
          <AdSlot seed={4} />
        </div>

        <Row
          title="Open Movie Collection"
          subtitle="Landmark open-source films from the Blender Foundation, free forever."
          items={data.open}
          variant="landscape"
        />
      </div>
    </div>
  );
}
