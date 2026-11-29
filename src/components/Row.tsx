import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Title } from '../types';
import { TitleCard, type CardVariant } from './TitleCard';

interface Props {
  title: string;
  subtitle?: string;
  items?: Title[];
  variant?: CardVariant;
  to?: string;
  ranked?: boolean;
  children?: ReactNode;
  icon?: ReactNode;
}

export function Row({ title, subtitle, items, variant = 'poster', to, ranked, children, icon }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items?.length]);

  const scroll = (dir: number) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (items && items.length === 0 && !children) return null;

  return (
    <section className="row">
      <header className="row-head">
        <div>
          <h2>
            {icon}
            {title}
          </h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {to && (
          <Link to={to} className="row-more">
            See all <ChevronRight size={16} />
          </Link>
        )}
      </header>
      <div className="row-viewport">
        <button className={`row-arrow left${edges.start ? ' hidden' : ''}`} onClick={() => scroll(-1)} aria-label="Scroll left">
          <ChevronLeft />
        </button>
        <div className={`row-track track-${variant}${ranked ? ' track-ranked' : ''}`} ref={ref} onScroll={update}>
          {children ?? items!.map((t, i) => <TitleCard key={t.id} t={t} variant={variant} rank={ranked ? i + 1 : undefined} />)}
        </div>
        <button className={`row-arrow right${edges.end ? ' hidden' : ''}`} onClick={() => scroll(1)} aria-label="Scroll right">
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
