import { BadgeCheck, CheckCircle2, Clock, DollarSign, Eye, ExternalLink, Megaphone, Plus, ShieldCheck, Trash2, Upload, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { ArtBackdrop, ArtTitle } from '../../components/Art';
import { Avatar, Empty } from '../../components/Bits';
import { AD_CONFIG } from '../../data/ads';
import { revenueFor } from '../../lib/ads';
import { fmtCompact, fmtMoney, fmtRuntime, hashHue, timeAgo } from '../../lib/format';
import { useTitle } from '../../lib/hooks';
import { deleteBlob } from '../../lib/idb';
import { useStore } from '../../lib/store';
import type { Submission } from '../../types';

const TABS = [
  { key: '', label: 'Content' },
  { key: 'review', label: 'Review queue' },
  { key: 'monetization', label: 'Monetization' },
  { key: 'channel', label: 'Channel' },
];

export default function Studio() {
  const { tab = '' } = useParams();
  const { channel } = useStore();
  useTitle('Creator Studio');
  if (!channel) return <Onboarding />;

  return (
    <div className="page container page-pad studio">
      <header className="studio-head">
        <Avatar c={channel} size={56} />
        <div>
          <span className="eyebrow">Creator Studio</span>
          <h1>{channel.name}</h1>
          <Link to={`/c/${channel.handle}`} className="muted link">
            @{channel.handle} · View public channel <ExternalLink size={13} />
          </Link>
        </div>
        <Link to="/studio/upload" className="btn btn-primary">
          <Upload size={18} /> Upload
        </Link>
      </header>
      <nav className="tabs">
        {TABS.map((t) => (
          <NavLink key={t.key} to={`/studio${t.key ? '/' + t.key : ''}`} end className={({ isActive }) => (isActive ? 'active' : '')}>
            {t.label}
          </NavLink>
        ))}
      </nav>
      {tab === '' && <ContentTab />}
      {tab === 'review' && <ReviewTab />}
      {tab === 'monetization' && <MonetizationTab />}
      {tab === 'channel' && <ChannelTab />}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Onboarding() {
  const { setChannel, toast } = useStore();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [bio, setBio] = useState('');
  const [agree, setAgree] = useState(false);
  const h = (handle || name).toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24);
  const valid = name.trim().length >= 2 && h.length >= 3 && agree;

  return (
    <div className="page container page-pad onboarding">
      <div className="onboarding-pitch">
        <span className="eyebrow">STRMU Creator Program</span>
        <h1>Stream your work to millions — free.</h1>
        <p className="lead">Upload films, series, docs and videos. After a quick review, your content plays right alongside movies and TV shows on STRMU, including live channels.</p>
        <ul className="ticks">
          <li>
            <CheckCircle2 size={20} /> <span><b>{Math.round(AD_CONFIG.creatorShare * 100)}% ad revenue share</b> on every ad served against your content</span>
          </li>
          <li>
            <CheckCircle2 size={20} /> <span><b>Big-screen distribution</b> — web, mobile and connected TV</span>
          </li>
          <li>
            <CheckCircle2 size={20} /> <span><b>Fast review</b> — automated checks plus human moderation</span>
          </li>
          <li>
            <CheckCircle2 size={20} /> <span><b>You keep your rights</b> — non-exclusive license, remove anytime</span>
          </li>
        </ul>
      </div>
      <form
        className="panel form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          setChannel({ id: 'local-' + h, name: name.trim(), handle: h, bio: bio.trim(), hue: hashHue(h), followers: 0, local: true, createdAt: Date.now() });
          toast('Your creator channel is ready');
          nav('/studio/upload');
        }}
      >
        <h2>Create your channel</h2>
        <label className="field">
          <span>Channel name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lumen Pictures" maxLength={40} required />
        </label>
        <label className="field">
          <span>Handle</span>
          <div className="input-prefix">
            <em>@</em>
            <input value={handle || h} onChange={(e) => setHandle(e.target.value)} placeholder="lumenpictures" maxLength={24} />
          </div>
          <small>Letters, numbers and underscores. strmu.tv/c/{h || 'yourhandle'}</small>
        </label>
        <label className="field">
          <span>About (optional)</span>
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={200} placeholder="Tell viewers what you make." />
        </label>
        <label className="check">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>I agree to the STRMU Creator Terms and Community Guidelines.</span>
        </label>
        <button className="btn btn-primary btn-lg block" disabled={!valid}>
          Create channel & upload
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StatusChip({ s }: { s: Submission['status'] }) {
  if (s === 'live')
    return (
      <span className="status status-live">
        <CheckCircle2 size={14} /> Live
      </span>
    );
  if (s === 'rejected')
    return (
      <span className="status status-rejected">
        <XCircle size={14} /> Not approved
      </span>
    );
  return (
    <span className="status status-review">
      <Clock size={14} /> In review
    </span>
  );
}

function Thumb({ s }: { s: Submission }) {
  return (
    <div className="thumb">
      <ArtBackdrop art={s.art} seed={s.id} />
      {!s.art.image && <ArtTitle art={s.art} title={s.title} size="sm" />}
    </div>
  );
}

function useCreatorStats() {
  const { submissions, views, adImpressions } = useStore();
  const live = submissions.filter((s) => s.status === 'live');
  const v = submissions.reduce((a, s) => a + (views[s.id] ?? 0), 0);
  const imps = submissions.reduce((a, s) => a + (adImpressions[s.id] ?? 0), 0);
  const monetizedImps = submissions.filter((s) => s.monetize).reduce((a, s) => a + (adImpressions[s.id] ?? 0), 0);
  return { live: live.length, review: submissions.filter((s) => s.status === 'review').length, views: v, imps, earnings: revenueFor(monetizedImps, AD_CONFIG.creatorShare) };
}

function Stats() {
  const st = useCreatorStats();
  return (
    <div className="stats">
      <div className="stat">
        <Eye size={20} />
        <span>Views</span>
        <strong>{fmtCompact(st.views)}</strong>
      </div>
      <div className="stat">
        <Megaphone size={20} />
        <span>Ad impressions</span>
        <strong>{fmtCompact(st.imps)}</strong>
      </div>
      <div className="stat accent">
        <DollarSign size={20} />
        <span>Est. earnings</span>
        <strong>{fmtMoney(st.earnings)}</strong>
      </div>
      <div className="stat">
        <ShieldCheck size={20} />
        <span>Live / in review</span>
        <strong>
          {st.live} <em>/ {st.review}</em>
        </strong>
      </div>
    </div>
  );
}

function ContentTab() {
  const { submissions, removeSubmission, views, adImpressions, toast } = useStore();
  const remove = async (s: Submission) => {
    if (!confirmDelete(s.title)) return;
    for (const m of s.media) if (m.src.startsWith('idb:')) await deleteBlob(m.src.slice(4));
    if (s.art.image?.startsWith('idb:')) await deleteBlob(s.art.image.slice(4));
    removeSubmission(s.id);
    toast('Submission deleted', 'info');
  };

  return (
    <>
      <Stats />
      <div className="panel">
        <div className="panel-head">
          <h2>Your content</h2>
          <Link to="/studio/upload" className="btn btn-glass btn-sm">
            <Plus size={16} /> New upload
          </Link>
        </div>
        {submissions.length === 0 ? (
          <Empty
            icon={<Upload />}
            title="No uploads yet"
            body="Submit your first video. Once approved it streams on STRMU next to movies and TV shows."
            action={
              <Link to="/studio/upload" className="btn btn-primary">
                Upload your first video
              </Link>
            }
          />
        ) : (
          <div className="table">
            <div className="tr th">
              <span>Video</span>
              <span>Status</span>
              <span className="hide-sm">Views</span>
              <span className="hide-sm">Ads</span>
              <span className="hide-sm">Earnings</span>
              <span />
            </div>
            {submissions.map((s) => (
              <div className="tr" key={s.id}>
                <span className="td-video">
                  <Thumb s={s} />
                  <span>
                    <strong>{s.title}</strong>
                    <small className="muted">
                      {s.format} · {fmtRuntime(s.runtime)} · {timeAgo(s.submittedAt)}
                    </small>
                    {s.status === 'rejected' && s.rejectReason && <small className="danger">{s.rejectReason}</small>}
                  </span>
                </span>
                <span>
                  <StatusChip s={s.status} />
                </span>
                <span className="hide-sm">{fmtCompact(views[s.id] ?? 0)}</span>
                <span className="hide-sm">{fmtCompact(adImpressions[s.id] ?? 0)}</span>
                <span className="hide-sm">{s.monetize ? fmtMoney(revenueFor(adImpressions[s.id] ?? 0, AD_CONFIG.creatorShare)) : '—'}</span>
                <span className="td-actions">
                  {s.status === 'live' && (
                    <Link to={`/title/${s.id}`} className="btn btn-ghost btn-sm">
                      View
                    </Link>
                  )}
                  {s.status === 'review' && (
                    <Link to="/studio/review" className="btn btn-ghost btn-sm">
                      Review
                    </Link>
                  )}
                  <button className="icon-btn ghost sm" onClick={() => remove(s)} aria-label={`Delete ${s.title}`}>
                    <Trash2 size={16} />
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function confirmDelete(title: string) {
  return window.confirm(`Delete “${title}”? This removes it from STRMU and from this device.`);
}

const REJECT_REASONS = ['Contains copyrighted music or footage', 'Violates community guidelines', 'Low technical quality', 'Misleading title or thumbnail'];

function ReviewTab() {
  const { submissions, updateSubmission, toast } = useStore();
  const queue = submissions.filter((s) => s.status === 'review');
  const [reason, setReason] = useState<Record<string, string>>({});

  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h2>Moderation queue</h2>
          <p className="muted">In production, STRMU’s trust & safety team reviews every submission. In this demo you play moderator.</p>
        </div>
      </div>
      {queue.length === 0 ? (
        <Empty icon={<ShieldCheck />} title="Queue is clear" body="New submissions appear here after automated checks complete." />
      ) : (
        <div className="review-list">
          {queue.map((s) => (
            <article className="review" key={s.id}>
              <Thumb s={s} />
              <div className="review-body">
                <strong>{s.title}</strong>
                <span className="muted">
                  {s.format} · {s.genres.join(', ')} · {s.rating} · {fmtRuntime(s.runtime)}
                </span>
                <p>{s.description}</p>
                <ul className="checks">
                  {s.checks.map((c) => (
                    <li key={c.label} className={c.ok ? 'ok' : 'bad'}>
                      {c.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {c.label}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="review-actions">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    updateSubmission(s.id, { status: 'live', reviewedAt: Date.now() });
                    toast(`“${s.title}” is now live on STRMU`);
                  }}
                >
                  <BadgeCheck size={16} /> Approve & publish
                </button>
                <select value={reason[s.id] ?? REJECT_REASONS[0]} onChange={(e) => setReason({ ...reason, [s.id]: e.target.value })} aria-label="Rejection reason">
                  {REJECT_REASONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    updateSubmission(s.id, { status: 'rejected', reviewedAt: Date.now(), rejectReason: reason[s.id] ?? REJECT_REASONS[0] });
                    toast(`“${s.title}” was not approved`, 'warn');
                  }}
                >
                  <XCircle size={16} /> Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function MonetizationTab() {
  const st = useCreatorStats();
  const { channel, setChannel, toast } = useStore();
  const [email, setEmail] = useState(channel?.payoutEmail ?? '');
  return (
    <>
      <Stats />
      <div className="two-col">
        <div className="panel">
          <h2>How you earn</h2>
          <ol className="steps">
            <li>
              <b>Ads run on your content.</b> STRMU sells pre-roll and mid-roll video ads, plus breaks on live channels that air your work.
            </li>
            <li>
              <b>You get {Math.round(AD_CONFIG.creatorShare * 100)}% of net ad revenue.</b> Calculated from impressions served against your videos.
            </li>
            <li>
              <b>Paid monthly.</b> Once your balance passes $50, we pay out on the 15th.
            </li>
          </ol>
          <div className="math">
            <div>
              <span>Monetized impressions</span>
              <b>{fmtCompact(st.imps)}</b>
            </div>
            <div>
              <span>Demo eCPM</span>
              <b>{fmtMoney(AD_CONFIG.cpm)}</b>
            </div>
            <div>
              <span>Your share</span>
              <b>{Math.round(AD_CONFIG.creatorShare * 100)}%</b>
            </div>
            <div className="total">
              <span>Estimated balance</span>
              <b>{fmtMoney(st.earnings)}</b>
            </div>
          </div>
          <p className="muted small">Figures are estimates from ads served on this device in the demo build.</p>
        </div>
        <form
          className="panel form"
          onSubmit={(e) => {
            e.preventDefault();
            if (channel) setChannel({ ...channel, payoutEmail: email });
            toast('Payout details saved');
          }}
        >
          <h2>Payouts</h2>
          <p className="muted">Where should we send your earnings? You’ll verify identity and tax details before your first payout.</p>
          <label className="field">
            <span>Payout email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@studio.com" required />
          </label>
          <button className="btn btn-primary">Save</button>
        </form>
      </div>
    </>
  );
}

function ChannelTab() {
  const { channel, setChannel, toast, submissions } = useStore();
  const [name, setName] = useState(channel!.name);
  const [bio, setBio] = useState(channel!.bio ?? '');
  const [hue, setHue] = useState(channel!.hue);
  return (
    <div className="two-col">
      <form
        className="panel form"
        onSubmit={(e) => {
          e.preventDefault();
          setChannel({ ...channel!, name: name.trim() || channel!.name, bio, hue });
          toast('Channel updated');
        }}
      >
        <h2>Channel details</h2>
        <label className="field">
          <span>Channel name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
        </label>
        <label className="field">
          <span>About</span>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} />
        </label>
        <label className="field">
          <span>Brand color</span>
          <input type="range" min={0} max={359} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="hue-range" />
        </label>
        <div className="preview-avatar">
          <Avatar c={{ name, hue }} size={64} /> <span>{name}</span>
        </div>
        <button className="btn btn-primary">Save changes</button>
      </form>
      <div className="panel">
        <h2>Danger zone</h2>
        <p className="muted">Deleting your channel removes it from this device. {submissions.length} submission(s) will also be removed from STRMU.</p>
        <button
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm('Delete your creator channel? Your submissions will be hidden.')) {
              setChannel(null);
              toast('Channel deleted', 'info');
            }
          }}
        >
          <Trash2 size={16} /> Delete channel
        </button>
      </div>
    </div>
  );
}
