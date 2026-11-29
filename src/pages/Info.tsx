import { BarChart3, CheckCircle2, Clapperboard, DollarSign, Keyboard, MonitorPlay, Radio, ShieldCheck, Smartphone, Sparkles, Target, Trash2, Tv, Upload, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AD_CONFIG } from '../data/ads';
import { useTitle } from '../lib/hooks';
import { useStore } from '../lib/store';
import { Logo } from '../components/Logo';

export function Advertise() {
  useTitle('Advertise');
  const { toast } = useStore();
  const [sent, setSent] = useState(false);
  const formats = [
    { icon: <MonitorPlay />, t: 'Pre-roll & mid-roll video', d: '10–30s non-skippable spots in natural breaks across movies, series and creator originals.' },
    { icon: <Radio />, t: 'Live TV breaks', d: 'Linear-style pods on 24/7 channels — the reach of cable with digital targeting.' },
    { icon: <Sparkles />, t: 'Native display', d: 'Sponsored units in browse rows and search, sized for web, mobile and TV.' },
    { icon: <Clapperboard />, t: 'Creator sponsorships', d: 'Integrations and title sponsorships with fast-growing independent creators.' },
  ];
  return (
    <div className="page container page-pad info">
      <section className="info-hero">
        <span className="eyebrow">STRMU Ads</span>
        <h1>Reach viewers who lean in.</h1>
        <p className="lead">STRMU is 100% free for viewers and 100% ad-supported. That means brand-safe, full-screen attention on every device — with a light ad load viewers actually accept.</p>
      </section>
      <div className="feature-grid">
        {formats.map((f) => (
          <div className="feature" key={f.t}>
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.t}</h3>
            <p>{f.d}</p>
          </div>
        ))}
      </div>
      <div className="two-col">
        <div className="panel">
          <h2>Why STRMU</h2>
          <ul className="ticks">
            <li><Target size={18} /> <span>Contextual & audience targeting by genre, daypart, device and region</span></li>
            <li><ShieldCheck size={18} /> <span>Every creator title is human-reviewed for brand safety before it’s monetized</span></li>
            <li><BarChart3 size={18} /> <span>Impression, quartile and completion reporting; VAST 4 / VMAP / OpenRTB ready</span></li>
            <li><Tv size={18} /> <span>Connected TV, mobile and web from a single buy</span></li>
          </ul>
        </div>
        <form
          className="panel form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
            toast('Thanks! Our partnerships team will be in touch.');
          }}
        >
          <h2>Talk to sales</h2>
          {sent ? (
            <p className="ok-text">✓ Request received. We’ll reply within one business day.</p>
          ) : (
            <>
              <div className="field-row">
                <label className="field">
                  <span>Name</span>
                  <input required />
                </label>
                <label className="field">
                  <span>Company</span>
                  <input required />
                </label>
              </div>
              <label className="field">
                <span>Work email</span>
                <input type="email" required />
              </label>
              <label className="field">
                <span>Monthly budget</span>
                <select>
                  <option>Under $10k</option>
                  <option>$10k – $50k</option>
                  <option>$50k – $250k</option>
                  <option>$250k+</option>
                </select>
              </label>
              <button className="btn btn-primary">Request a media kit</button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}

export function CreatorsProgram() {
  useTitle('Creator program');
  const steps = [
    { icon: <Upload />, t: 'Submit', d: 'Upload a file or link your stream. Add a title, description, genres and artwork.' },
    { icon: <ShieldCheck />, t: 'Review', d: 'Automated checks for format, copyright and guidelines, then a human review.' },
    { icon: <Tv />, t: 'Go live', d: 'Approved titles stream in Creator Spotlight, genre rows next to studio movies, search and your channel.' },
    { icon: <DollarSign />, t: 'Earn', d: `Keep ${Math.round(AD_CONFIG.creatorShare * 100)}% of net ad revenue from every ad served on your content. Paid monthly.` },
  ];
  return (
    <div className="page container page-pad info">
      <section className="info-hero">
        <span className="eyebrow">For creators</span>
        <h1>Same screen as the blockbusters.</h1>
        <p className="lead">On STRMU there’s no “creator corner.” Great independent work plays right alongside movies and TV shows — in the same rows, the same search, even on live channels.</p>
        <div className="row-actions">
          <Link to="/studio/upload" className="btn btn-primary btn-lg">
            <Upload size={20} /> Start uploading
          </Link>
          <Link to="/browse/creators" className="btn btn-glass btn-lg">
            See creator originals
          </Link>
        </div>
      </section>
      <div className="feature-grid steps-grid">
        {steps.map((s, i) => (
          <div className="feature" key={s.t}>
            <div className="feature-icon">{s.icon}</div>
            <span className="step-num">0{i + 1}</span>
            <h3>{s.t}</h3>
            <p>{s.d}</p>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2>What we’re looking for</h2>
        <ul className="ticks cols">
          <li><CheckCircle2 size={18} /> <span>Short films, features, series and docs</span></li>
          <li><CheckCircle2 size={18} /> <span>Comedy, sketches and stand-up</span></li>
          <li><CheckCircle2 size={18} /> <span>Animation of every style</span></li>
          <li><CheckCircle2 size={18} /> <span>Travel, food and lifestyle shows</span></li>
          <li><CheckCircle2 size={18} /> <span>720p minimum, 1080p+ preferred</span></li>
          <li><CheckCircle2 size={18} /> <span>Content you own or have licensed</span></li>
        </ul>
      </div>
    </div>
  );
}

export function About() {
  useTitle('About');
  return (
    <div className="page container page-pad info narrow">
      <Logo size={44} />
      <h1>Stream Universal.</h1>
      <p className="lead">STRMU is a free, ad-supported streaming service. Movies, TV series, 24/7 live channels — and original work from independent creators, presented as equals.</p>
      <div className="feature-grid">
        <div className="feature">
          <div className="feature-icon"><DollarSign /></div>
          <h3>Free forever</h3>
          <p>No subscriptions, no credit card, no sign-up required to watch.</p>
        </div>
        <div className="feature">
          <div className="feature-icon"><Users /></div>
          <h3>Open to creators</h3>
          <p>Anyone can submit. Reviewed work streams beside the studio catalog.</p>
        </div>
        <div className="feature">
          <div className="feature-icon"><Smartphone /></div>
          <h3>Everywhere</h3>
          <p>Works in any modern browser and installs as an app on iOS and Android.</p>
        </div>
      </div>
    </div>
  );
}

export function Settings() {
  useTitle('Settings');
  const { autoplay, setAutoplay, intro, setIntro, resetAll } = useStore();
  const keys = [
    ['Space / K', 'Play / pause'],
    ['← / J', 'Back 10 seconds'],
    ['→ / L', 'Forward 10 seconds'],
    ['M', 'Mute'],
    ['F', 'Full screen'],
    ['/', 'Search'],
  ];
  return (
    <div className="page container page-pad info narrow">
      <h1>Settings</h1>
      <div className="panel">
        <div className={`toggle-card${autoplay ? ' on' : ''}`}>
          <div>
            <strong>Autoplay next episode</strong>
            <span className="muted">Automatically start the next episode or recommendation.</span>
          </div>
          <button role="switch" aria-checked={autoplay} className="switch" onClick={() => setAutoplay(!autoplay)}>
            <span />
          </button>
        </div>
        <div className={`toggle-card${intro ? ' on' : ''}`} style={{ marginTop: 10 }}>
          <div>
            <strong>Play intro animation</strong>
            <span className="muted">Show the STRMU intro when the app opens.</span>
          </div>
          <button role="switch" aria-checked={intro} className="switch" onClick={() => setIntro(!intro)}>
            <span />
          </button>
        </div>
      </div>
      <div className="panel">
        <h2>
          <Keyboard size={20} /> Keyboard shortcuts
        </h2>
        <dl className="keys">
          {keys.map(([k, v]) => (
            <div key={k}>
              <dt>
                <kbd>{k}</kbd>
              </dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="panel">
        <h2>Privacy</h2>
        <p className="muted">STRMU doesn’t require an account. Your list, watch progress and creator uploads are stored only in this browser.</p>
        <button
          className="btn btn-danger"
          onClick={() => {
            if (window.confirm('Clear My List, watch history and Studio data on this device?')) resetAll();
          }}
        >
          <Trash2 size={16} /> Clear all local data
        </button>
      </div>
    </div>
  );
}

export function NotFound() {
  useTitle('Not found');
  return (
    <div className="page container page-pad center">
      <div className="empty">
        <div className="empty-icon">404</div>
        <h3>This channel is off the air</h3>
        <p>The page you’re looking for doesn’t exist.</p>
        <Link to="/" className="btn btn-primary">
          Back to STRMU
        </Link>
      </div>
    </div>
  );
}
