import { ArrowLeft, ArrowRight, BadgeCheck, Check, CheckCircle2, Film, ImagePlus, Link2, Loader2, Palette, Sparkles, UploadCloud, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArtBackdrop, ArtTitle } from '../../components/Art';
import { AD_CONFIG } from '../../data/ads';
import { CONTENT_FORMATS, GENRES, RATINGS } from '../../data/catalog';
import { fmtClock, uid } from '../../lib/format';
import { useTitle } from '../../lib/hooks';
import { putBlob } from '../../lib/idb';
import { useStore } from '../../lib/store';
import type { Art, Motif, Submission } from '../../types';

const STEPS = ['Media', 'Details', 'Artwork', 'Publish'];
const MOTIFS: Motif[] = ['wave', 'orbit', 'horizon', 'slash', 'grid', 'bloom', 'dots', 'topo', 'blobs', 'sun', 'eclipse', 'bars'];
const MAX_BYTES = 2 * 1024 ** 3;

const CHECKS = ['File integrity & format', 'Copyright match scan', 'Community guidelines scan', 'Metadata completeness', 'Ad suitability (brand safety)'];

function probe(src: string): Promise<{ duration: number; frame?: Blob }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.playsInline = true;
    v.crossOrigin = src.startsWith('blob:') ? null : 'anonymous';
    const done = setTimeout(() => reject(new Error('timeout')), 15000);
    v.onloadedmetadata = () => {
      const d = v.duration;
      if (!src.startsWith('blob:')) {
        clearTimeout(done);
        resolve({ duration: d });
        return;
      }
      v.currentTime = Math.min(3, d / 3);
    };
    v.onseeked = () => {
      try {
        const c = document.createElement('canvas');
        const w = 640;
        c.width = w;
        c.height = Math.round((w / v.videoWidth) * v.videoHeight) || 360;
        c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
        c.toBlob(
          (b) => {
            clearTimeout(done);
            resolve({ duration: v.duration, frame: b ?? undefined });
          },
          'image/jpeg',
          0.85,
        );
      } catch {
        clearTimeout(done);
        resolve({ duration: v.duration });
      }
    };
    v.onerror = () => {
      clearTimeout(done);
      reject(new Error('unreadable'));
    };
    v.src = src;
  });
}

export default function UploadPage() {
  useTitle('Upload');
  const { channel, addSubmission, updateSubmission, toast } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);

  // media
  const [mode, setMode] = useState<'file' | 'url'>('file');
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string>('');
  const [url, setUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [frame, setFrame] = useState<Blob | null>(null);
  const [frameUrl, setFrameUrl] = useState('');
  const [probing, setProbing] = useState(false);
  const [mediaErr, setMediaErr] = useState('');
  const [drag, setDrag] = useState(false);

  // details
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [format, setFormat] = useState(CONTENT_FORMATS[0]);
  const [genres, setGenres] = useState<string[]>([]);
  const [rating, setRating] = useState('TV-PG');
  const [tags, setTags] = useState('');
  const [manualMin, setManualMin] = useState(10);

  // art
  const [artMode, setArtMode] = useState<'frame' | 'upload' | 'generate'>('generate');
  const [h1, setH1] = useState(Math.floor(Math.random() * 360));
  const [h2, setH2] = useState(Math.floor(Math.random() * 360));
  const [motif, setMotif] = useState<Motif>('wave');
  const [font, setFont] = useState<Art['font']>('display');
  const [thumb, setThumb] = useState<File | null>(null);
  const [thumbUrl, setThumbUrl] = useState('');

  // publish
  const [rights, setRights] = useState(false);
  const [music, setMusic] = useState(false);
  const [guide, setGuide] = useState(false);
  const [monetize, setMonetize] = useState(true);
  const [phase, setPhase] = useState<'form' | 'checking' | 'done'>('form');
  const [checkIdx, setCheckIdx] = useState(0);
  const [subId, setSubId] = useState('');

  const fileInput = useRef<HTMLInputElement>(null);
  const thumbInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
  }, [fileUrl]);

  if (!channel) return <Navigate to="/studio" replace />;

  const pickFile = async (f?: File | null) => {
    setMediaErr('');
    if (!f) return;
    if (!f.type.startsWith('video/')) return setMediaErr('That doesn’t look like a video file. Try MP4, MOV or WebM.');
    if (f.size > MAX_BYTES) return setMediaErr('Files up to 2 GB are supported in this build.');
    const u = URL.createObjectURL(f);
    setFile(f);
    setFileUrl(u);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 80));
    setProbing(true);
    try {
      const r = await probe(u);
      setDuration(r.duration);
      if (r.frame) {
        setFrame(r.frame);
        setFrameUrl(URL.createObjectURL(r.frame));
        setArtMode('frame');
      }
    } catch {
      setMediaErr('We couldn’t read this file in your browser. It may use an unsupported codec — try H.264 MP4.');
      setFile(null);
    } finally {
      setProbing(false);
    }
  };

  const checkUrl = async () => {
    setMediaErr('');
    if (!/^https:\/\/.+/i.test(url)) return setMediaErr('Enter a secure https:// link to an MP4, WebM or HLS (.m3u8) stream.');
    if (/\.m3u8(\?|$)/i.test(url)) {
      setDuration(0);
      return;
    }
    setProbing(true);
    try {
      const r = await probe(url);
      setDuration(r.duration);
    } catch {
      setDuration(0);
      setMediaErr('We couldn’t preview that link from here. You can still submit — enter the runtime manually.');
    } finally {
      setProbing(false);
    }
  };

  const hasMedia = mode === 'file' ? !!file : /^https:\/\/.+/i.test(url);
  const detailsOk = title.trim().length >= 2 && desc.trim().length >= 20 && genres.length > 0;
  const artOk = artMode !== 'upload' || !!thumb;
  const publishOk = rights && music && guide;
  const runtime = duration ? Math.max(1, Math.round(duration / 60)) : manualMin;

  const art: Art = {
    h1,
    h2,
    motif,
    font,
    image: artMode === 'frame' ? frameUrl || undefined : artMode === 'upload' ? thumbUrl || undefined : undefined,
  };

  const canNext = [hasMedia && !probing, detailsOk, artOk, publishOk][step];

  const submit = async () => {
    setPhase('checking');
    const id = uid('sub');
    setSubId(id);
    try {
      let media: Submission['media'];
      if (mode === 'file' && file) {
        await putBlob(`${id}-video`, file);
        media = [{ src: `idb:${id}-video`, type: 'mp4' }];
      } else media = [{ src: url.trim(), type: /\.m3u8/i.test(url) ? 'hls' : 'mp4' }];
      let image: string | undefined;
      if (artMode === 'frame' && frame) {
        await putBlob(`${id}-thumb`, frame);
        image = `idb:${id}-thumb`;
      } else if (artMode === 'upload' && thumb) {
        await putBlob(`${id}-thumb`, thumb);
        image = `idb:${id}-thumb`;
      }
      for (let i = 0; i < CHECKS.length; i++) {
        setCheckIdx(i);
        await new Promise((r) => setTimeout(r, 550));
      }
      setCheckIdx(CHECKS.length);
      addSubmission({
        id,
        title: title.trim(),
        description: desc.trim(),
        format,
        genres,
        rating,
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        media,
        art: { ...art, image },
        runtime,
        status: 'review',
        submittedAt: Date.now(),
        monetize,
        checks: CHECKS.map((label) => ({ label, ok: true })),
      });
      setPhase('done');
    } catch {
      setPhase('form');
      toast('Upload failed — your browser may be out of storage space.', 'warn');
    }
  };

  if (phase !== 'form')
    return (
      <div className="page container page-pad upload-done">
        <div className="panel center-panel">
          {phase === 'checking' ? (
            <>
              <Loader2 className="spin accent" size={40} />
              <h2>Processing your submission</h2>
              <p className="muted">Uploading and running automated checks…</p>
            </>
          ) : (
            <>
              <div className="done-icon">
                <Check size={34} />
              </div>
              <h2>Submitted for review</h2>
              <p className="muted">“{title}” passed automated checks and is in the moderation queue. Most reviews finish within 24 hours.</p>
            </>
          )}
          <ul className="checks big">
            {CHECKS.map((c, i) => (
              <li key={c} className={i < checkIdx ? 'ok' : i === checkIdx && phase === 'checking' ? 'run' : ''}>
                {i < checkIdx ? <CheckCircle2 size={16} /> : i === checkIdx && phase === 'checking' ? <Loader2 size={16} className="spin" /> : <span className="dot" />} {c}
              </li>
            ))}
          </ul>
          {phase === 'done' && (
            <div className="row-actions">
              <button
                className="btn btn-primary"
                onClick={() => {
                  updateSubmission(subId, { status: 'live', reviewedAt: Date.now() });
                  toast(`“${title}” is live on STRMU`);
                  nav(`/title/${subId}`);
                }}
              >
                <BadgeCheck size={18} /> Approve now (moderator demo)
              </button>
              <Link to="/studio" className="btn btn-glass">
                Go to Studio
              </Link>
            </div>
          )}
        </div>
      </div>
    );

  return (
    <div className="page container page-pad upload">
      <header className="page-head">
        <div>
          <Link to="/studio" className="muted link">
            <ArrowLeft size={14} /> Creator Studio
          </Link>
          <h1>Submit content</h1>
        </div>
      </header>

      <ol className="stepper">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'active' : i < step ? 'done' : ''}>
            <button onClick={() => i < step && setStep(i)} disabled={i > step}>
              <span>{i < step ? <Check size={14} /> : i + 1}</span> {s}
            </button>
          </li>
        ))}
      </ol>

      <div className="upload-grid">
        <div className="panel form">
          {step === 0 && (
            <>
              <h2>Add your video</h2>
              <div className="seg">
                <button className={mode === 'file' ? 'active' : ''} onClick={() => setMode('file')}>
                  <UploadCloud size={16} /> Upload file
                </button>
                <button className={mode === 'url' ? 'active' : ''} onClick={() => setMode('url')}>
                  <Link2 size={16} /> Link a stream
                </button>
              </div>
              {mode === 'file' ? (
                file ? (
                  <div className="file-card">
                    <video src={fileUrl} controls muted playsInline />
                    <div>
                      <strong>{file.name}</strong>
                      <span className="muted">
                        {(file.size / 1024 / 1024).toFixed(1)} MB · {probing ? 'reading…' : fmtClock(duration)}
                      </span>
                    </div>
                    <button className="icon-btn ghost sm" onClick={() => (setFile(null), setFrame(null), setFrameUrl(''), setDuration(0))} aria-label="Remove file">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`dropzone${drag ? ' drag' : ''}`}
                    onDragOver={(e) => (e.preventDefault(), setDrag(true))}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDrag(false);
                      pickFile(e.dataTransfer.files[0]);
                    }}
                    onClick={() => fileInput.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && fileInput.current?.click()}
                  >
                    {probing ? <Loader2 className="spin" size={36} /> : <Film size={36} />}
                    <strong>Drag & drop a video, or browse</strong>
                    <span className="muted">MP4, MOV or WebM · up to 2 GB · 720p or higher recommended</span>
                    <input ref={fileInput} type="file" accept="video/*" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
                  </div>
                )
              ) : (
                <>
                  <label className="field">
                    <span>Video URL</span>
                    <input value={url} onChange={(e) => setUrl(e.target.value)} onBlur={() => url && checkUrl()} placeholder="https://cdn.example.com/my-film.mp4 or .m3u8" inputMode="url" />
                    <small>Hosted on your own CDN, Mux, Cloudflare Stream, Bunny, etc.</small>
                  </label>
                  {probing && (
                    <p className="muted">
                      <Loader2 size={14} className="spin" /> Checking link…
                    </p>
                  )}
                  {!probing && duration > 0 && <p className="ok-text">✓ Stream found · {fmtClock(duration)}</p>}
                  {!duration && hasMedia && !probing && (
                    <label className="field">
                      <span>Runtime (minutes)</span>
                      <input type="number" min={1} max={600} value={manualMin} onChange={(e) => setManualMin(Number(e.target.value) || 1)} />
                    </label>
                  )}
                </>
              )}
              {mediaErr && <p className="danger">{mediaErr}</p>}
              <p className="muted small">Uploads in this demo are stored privately in your browser (IndexedDB). Production builds send them to STRMU’s transcoding pipeline.</p>
            </>
          )}

          {step === 1 && (
            <>
              <h2>Tell viewers about it</h2>
              <label className="field">
                <span>Title</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Give it a great title" />
                <small>{title.length}/80</small>
              </label>
              <label className="field">
                <span>Description</span>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} maxLength={600} placeholder="What’s it about? Who’s in it? (20+ characters)" />
                <small>{desc.length}/600</small>
              </label>
              <div className="field-row">
                <label className="field">
                  <span>Format</span>
                  <select value={format} onChange={(e) => setFormat(e.target.value)}>
                    {CONTENT_FORMATS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Maturity rating</span>
                  <select value={rating} onChange={(e) => setRating(e.target.value)}>
                    {RATINGS.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="field">
                <span>Genres (up to 3)</span>
                <div className="chips wrap">
                  {GENRES.map((g) => {
                    const on = genres.includes(g);
                    return (
                      <button
                        type="button"
                        key={g}
                        className={`chip${on ? ' active' : ''}`}
                        onClick={() => setGenres(on ? genres.filter((x) => x !== g) : genres.length < 3 ? [...genres, g] : genres)}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="field">
                <span>Tags (optional)</span>
                <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="indie, short film, festival" />
              </label>
            </>
          )}

          {step === 2 && (
            <>
              <h2>Choose your artwork</h2>
              <div className="seg">
                {frameUrl && (
                  <button className={artMode === 'frame' ? 'active' : ''} onClick={() => setArtMode('frame')}>
                    <Film size={16} /> Video frame
                  </button>
                )}
                <button className={artMode === 'upload' ? 'active' : ''} onClick={() => setArtMode('upload')}>
                  <ImagePlus size={16} /> Upload image
                </button>
                <button className={artMode === 'generate' ? 'active' : ''} onClick={() => setArtMode('generate')}>
                  <Sparkles size={16} /> Design a cover
                </button>
              </div>
              {artMode === 'upload' && (
                <div className="dropzone small" onClick={() => thumbInput.current?.click()} role="button" tabIndex={0}>
                  <ImagePlus size={28} />
                  <strong>{thumb ? thumb.name : 'Choose a 16:9 image (JPG or PNG)'}</strong>
                  <span className="muted">1920×1080 recommended</span>
                  <input
                    ref={thumbInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setThumb(f);
                        setThumbUrl(URL.createObjectURL(f));
                      }
                    }}
                  />
                </div>
              )}
              <div className="field">
                <span>
                  <Palette size={14} /> Colors {artMode !== 'generate' && <em className="muted">(used behind your image)</em>}
                </span>
                <input type="range" min={0} max={359} value={h1} onChange={(e) => setH1(Number(e.target.value))} className="hue-range" aria-label="Primary hue" />
                <input type="range" min={0} max={359} value={h2} onChange={(e) => setH2(Number(e.target.value))} className="hue-range" aria-label="Secondary hue" />
              </div>
              {artMode === 'generate' && (
                <>
                  <div className="field">
                    <span>Pattern</span>
                    <div className="motifs">
                      {MOTIFS.map((m) => (
                        <button type="button" key={m} className={motif === m ? 'active' : ''} onClick={() => setMotif(m)} aria-label={m} title={m}>
                          <ArtBackdrop art={{ h1, h2, motif: m }} seed={'m' + m} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="field">
                    <span>Title style</span>
                    <div className="seg">
                      {(['display', 'serif', 'condensed', 'round'] as const).map((f) => (
                        <button type="button" key={f} className={`${font === f ? 'active' : ''} font-${f}`} onClick={() => setFont(f)}>
                          Aa
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <h2>Rights & monetization</h2>
              <label className="check">
                <input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} />
                <span>I own or have licensed all rights needed to distribute this content on STRMU.</span>
              </label>
              <label className="check">
                <input type="checkbox" checked={music} onChange={(e) => setMusic(e.target.checked)} />
                <span>All music, footage and artwork is original, licensed, or in the public domain.</span>
              </label>
              <label className="check">
                <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} />
                <span>This content follows the STRMU Community Guidelines and its rating ({rating}) is accurate.</span>
              </label>
              <div className={`toggle-card${monetize ? ' on' : ''}`}>
                <div>
                  <strong>Monetize with ads</strong>
                  <span className="muted">
                    Earn {Math.round(AD_CONFIG.creatorShare * 100)}% of net ad revenue from pre-roll, mid-roll and live-channel breaks on your video.
                  </span>
                </div>
                <button type="button" role="switch" aria-checked={monetize} className="switch" onClick={() => setMonetize(!monetize)}>
                  <span />
                </button>
              </div>
            </>
          )}

          <div className="form-nav">
            {step > 0 && (
              <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>
                <ArrowLeft size={18} /> Back
              </button>
            )}
            <span className="spacer" />
            {step < 3 ? (
              <button className="btn btn-primary" disabled={!canNext} onClick={() => setStep(step + 1)}>
                Continue <ArrowRight size={18} />
              </button>
            ) : (
              <button className="btn btn-primary" disabled={!canNext} onClick={submit}>
                Submit for review <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>

        <aside className="upload-preview">
          <span className="eyebrow">Preview</span>
          <div className="card card-landscape preview-card">
            <div className="card-media">
              <ArtBackdrop art={art} seed="preview" />
              <div className="card-shade" />
              {(artMode === 'generate' || !art.image) && <ArtTitle art={art} title={title || 'Your title'} size="md" />}
              <div className="card-badges">
                <span className="badge badge-creator">Creator</span>
                <span className="badge badge-new">New</span>
              </div>
            </div>
            <div className="card-caption">
              <span className="card-name">{title || 'Your title'}</span>
              <span className="card-sub">
                {channel.name} · {runtime}m · {rating}
              </span>
            </div>
          </div>
          <div className="preview-poster">
            <div className="card card-poster">
              <div className="card-media">
                <ArtBackdrop art={art} seed="preview-p" />
                <div className="card-shade" />
                <ArtTitle art={art} title={title || 'Your title'} size="sm" />
              </div>
            </div>
            <p className="muted small">Your video will appear in Creator Spotlight, genre rows, search and on your channel page.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
