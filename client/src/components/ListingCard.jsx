import { Link } from 'react-router-dom';
import { formatPrice } from '../format';

export default function ListingCard({ listing, children }) {
  return (
    <article className="card">
      <Link to={`/listings/${listing._id}`} className="card-link">
        {listing.imageUrl ? (
          <img className="card-img" src={listing.imageUrl} alt="" loading="lazy" />
        ) : (
          <div className="card-img placeholder">No photo</div>
        )}
        <div className="card-body">
          <div className="badges">
            <span className={`badge ${listing.listingType}`}>{listing.listingType === 'rent' ? 'Rent' : 'Sale'}</span>
            {listing.furnished && <span className="badge neutral">Furnished</span>}
          </div>
          <h3>{listing.title}</h3>
          <p className="muted">{listing.address}</p>
          <p className="price">{formatPrice(listing.price, listing.listingType)}</p>
          <p className="muted">
            {listing.bedrooms} bd · {listing.bathrooms} ba{listing.areaSqft ? ` · ${listing.areaSqft} sq ft` : ''}
          </p>
        </div>
      </Link>
      {children}
    </article>
  );
}
