import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import useBatch from '../useBatch';
import { formatPrice } from '../format';
import { typeInfo } from '../constants';

// A scrolling strip of the homes this visitor opened recently (kept in the browser).
export default function RecentlyViewed() {
  const recent = useSelector((s) => s.ui.recent);
  const { listings } = useBatch(recent);
  if (listings.length === 0) return null;

  return (
    <section className="recent" aria-label="Recently viewed">
      <h2>Recently viewed</h2>
      <div className="recent-row">
        {listings.map((l) => (
          <Link key={l._id} to={`/listings/${l._id}`} className="mini">
            <span className="mini-icon" aria-hidden="true">
              {typeInfo(l.propertyType).icon}
            </span>
            <span className="mini-text">
              <strong>{l.title}</strong>
              <span className="muted">{formatPrice(l.price, l.listingType)}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
