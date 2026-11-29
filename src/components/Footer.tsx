import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p className="footer-tag">Stream Universal. Thousands of free movies, shows, live channels and creator originals — no subscription, ever.</p>
        </div>
        <div>
          <h4>Watch</h4>
          <Link to="/live">Live TV</Link>
          <Link to="/browse/movies">Movies</Link>
          <Link to="/browse/series">TV Shows</Link>
          <Link to="/browse/creators">Creator Originals</Link>
        </div>
        <div>
          <h4>Create</h4>
          <Link to="/studio">Creator Studio</Link>
          <Link to="/studio/upload">Submit content</Link>
          <Link to="/creators">Creator program</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/advertise">Advertise with STRMU</Link>
          <Link to="/about">About</Link>
          <Link to="/settings">Settings & privacy</Link>
        </div>
      </div>
      <div className="container footer-legal">
        <span>© {new Date().getFullYear()} STRMU. Free, ad-supported streaming.</span>
        <span>Demo media: Big Buck Bunny, Sintel, Tears of Steel, Elephants Dream © Blender Foundation, CC BY.</span>
      </div>
    </footer>
  );
}
