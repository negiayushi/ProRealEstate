import { Link } from 'react-router-dom';
import { formatPrice } from '../format';
import { typeInfo } from '../constants';
import HeartButton from './HeartButton';
import CompareButton from './CompareButton';
import { AmenityChips } from './Chips';

export default function ListingCard({ listing, layout = 'grid', children }) {
  const type = typeInfo(listing.propertyType);
  const isPlot = listing.propertyType === 'plot';
  return (
    <article className={`card ${layout === 'list' ? 'card-list' : ''}`}>
      <Link to={`/listings/${listing._id}`} className="card-link">
        {listing.imageUrl ? (
          <img className="card-img" src={listing.imageUrl} alt="" loading="lazy" />
        ) : (
          <div className="card-img placeholder">
            <span aria-hidden="true">{type.icon}</span>
            <span>No photo yet</span>
          </div>
        )}
        <div className="card-body">
          <div className="badges">
            <span className={`badge ${listing.listingType}`}>{listing.listingType === 'rent' ? 'Rent' : 'Sale'}</span>
            <span className="badge type">
              {type.icon} {type.label}
            </span>
            {listing.furnished && <span className="badge neutral">Furnished</span>}
          </div>
          <h3>{listing.title}</h3>
          <p className="muted">{listing.address}</p>
          <p className="price">{formatPrice(listing.price, listing.listingType)}</p>
          <p className="muted">
            {isPlot
              ? listing.areaSqft
                ? `${listing.areaSqft} sq ft`
                : 'Plot'
              : `${listing.bedrooms} bd · ${listing.bathrooms} ba${listing.areaSqft ? ` · ${listing.areaSqft} sq ft` : ''}`}
          </p>
          <AmenityChips values={listing.amenities} max={3} />
        </div>
      </Link>
      <HeartButton id={listing._id} />
      <CompareButton id={listing._id} />
      {children}
    </article>
  );
}
