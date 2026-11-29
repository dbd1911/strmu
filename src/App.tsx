import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Intro } from './components/Intro';
import { MobileNav } from './components/MobileNav';
import { Toasts } from './components/Toasts';
import { StoreProvider, useStore } from './lib/store';
import Home from './pages/Home';
import { About, Advertise, CreatorsProgram, NotFound, Settings } from './pages/Info';

const Browse = lazy(() => import('./pages/Browse'));
const Search = lazy(() => import('./pages/Search'));
const TitleDetail = lazy(() => import('./pages/TitleDetail'));
const Watch = lazy(() => import('./pages/Watch'));
const Live = lazy(() => import('./pages/Live'));
const MyList = lazy(() => import('./pages/MyList'));
const CreatorPage = lazy(() => import('./pages/CreatorPage'));
const Studio = lazy(() => import('./pages/studio/Studio'));
const Upload = lazy(() => import('./pages/studio/Upload'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Shell() {
  const { pathname } = useLocation();
  const immersive = pathname.startsWith('/watch');
  const { intro: introEnabled } = useStore();
  // Play the brand intro once per app load — skipped for direct links into the player.
  const [intro, setIntro] = useState(() => introEnabled && !immersive);
  return (
    <div className={`app${immersive ? ' immersive' : ''}${intro ? ' intro-playing' : ''}`}>
      {intro && <Intro onDone={() => setIntro(false)} />}
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {!immersive && <Header />}
      <main id="main">
        <Suspense fallback={<div className="page-loading" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/live" element={<Live />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/browse/:type" element={<Browse />} />
            <Route path="/search" element={<Search />} />
            <Route path="/title/:id" element={<TitleDetail />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/my-list" element={<MyList />} />
            <Route path="/c/:handle" element={<CreatorPage />} />
            <Route path="/studio" element={<Studio />} />
            <Route path="/studio/upload" element={<Upload />} />
            <Route path="/studio/:tab" element={<Studio />} />
            <Route path="/creators" element={<CreatorsProgram />} />
            <Route path="/advertise" element={<Advertise />} />
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!immersive && <Footer />}
      {!immersive && <MobileNav />}
      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <ScrollTop />
        <Shell />
      </BrowserRouter>
    </StoreProvider>
  );
}
