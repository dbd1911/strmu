import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreatorChip, Empty } from '../components/Bits';
import { Row } from '../components/Row';
import { TitleCard } from '../components/TitleCard';
import { useTitle } from '../lib/hooks';
import { useStore } from '../lib/store';

export default function MyList() {
  useTitle('My List');
  const { myList, byId, progress, creators, following } = useStore();
  const items = myList.map(byId).filter(Boolean) as NonNullable<ReturnType<typeof byId>>[];
  const cw = Object.entries(progress)
    .filter(([, p]) => p.d && p.t > 5 && p.t / p.d < 0.95)
    .sort((a, b) => b[1].at - a[1].at)
    .map(([id]) => byId(id))
    .filter(Boolean) as typeof items;
  const fol = creators.filter((c) => following.includes(c.handle));

  return (
    <div className="page page-pad">
      <div className="container">
        <header className="page-head">
          <div>
            <span className="eyebrow">Saved on this device</span>
            <h1>My List</h1>
          </div>
        </header>
      </div>
      {cw.length > 0 && <Row title="Continue watching" items={cw} variant="landscape" />}
      {fol.length > 0 && (
        <Row title="Creators you follow">
          {fol.map((c) => (
            <CreatorChip key={c.id} c={c} />
          ))}
        </Row>
      )}
      <div className="container">
        <h3 className="section-label">Saved titles</h3>
        {items.length ? (
          <div className="grid grid-poster">
            {items.map((t) => (
              <TitleCard key={t.id} t={t} />
            ))}
          </div>
        ) : (
          <Empty
            icon={<Bookmark />}
            title="Your list is empty"
            body="Tap + on any movie, show or creator video to save it here for later."
            action={
              <Link to="/browse" className="btn btn-primary">
                Find something to watch
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
