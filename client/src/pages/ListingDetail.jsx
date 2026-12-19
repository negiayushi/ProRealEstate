import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchListing, clearCurrent, sendInquiry } from '../store/listingsSlice';
import { addRecent } from '../store/uiSlice';
import { formatPrice, listingToGeoJSON } from '../format';
import { typeInfo } from '../constants';
import MapView from '../components/MapView';
import MapsGate from '../components/MapsGate';
import HeartButton from '../components/HeartButton';
import ShareButton from '../components/ShareButton';
import EmiCalculator from '../components/EmiCalculator';
import { AmenityChips } from '../components/Chips';

function ContactForm({ listing }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [message, setMessage] = useState(`Hi, I'm interested in "${listing.title}". Is it still available?`);
  const [state, setState] = useState({ status: 'idle', error: '' });

  if (!user) {
    return (
      <p>
        <Link to="/login" state={{ from: `/listings/${listing._id}` }}>
          Log in
        </Link>{' '}
        to contact the landlord.
      </p>
    );
  }
  if (listing.owner && String(listing.owner._id) === String(user.id)) {
    return (
      <p>
        This is your listing. <Link to={`/listings/${listing._id}/edit`}>Edit it</Link>
      </p>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: 'sending', error: '' });
    const result = await dispatch(sendInquiry({ id: listing._id, message }));
    if (result.meta.requestStatus === 'fulfilled') setState({ status: 'sent', error: '' });
    else setState({ status: 'idle', error: result.payload || 'Could not send' });
  };

  if (state.status === 'sent') return <p className="success">Message sent. The landlord will see it in their inbox.</p>;

  return (
    <form className="form" onSubmit={submit}>
      <label>
        Message to {listing.owner?.name || 'the landlord'}
        <textarea rows="4" value={message} onChange={(e) => setMessage(e.target.value)} required minLength={5} />
      </label>
      {state.error && <p className="error">{state.error}</p>}
      <button className="btn primary" disabled={state.status === 'sending'}>
        {state.status === 'sending' ? 'Sending…' : 'Contact landlord'}
      </button>
    </form>
  );
}

export default function ListingDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: listing, error } = useSelector((s) => s.listings);

  useEffect(() => {
    dispatch(addRecent(id));
    dispatch(fetchListing(id));
    return () => {
      dispatch(clearCurrent());
    };
  }, [id, dispatch]);

  const geojson = useMemo(() => (listing ? listingToGeoJSON(listing) : null), [listing]);

  if (error && !listing) return <main className="page"><p className="error">{error}</p></main>;
  if (!listing) return <main className="page"><p className="muted">Loading…</p></main>;

  const type = typeInfo(listing.propertyType);
  const isPlot = listing.propertyType === 'plot';

  return (
    <main className="page detail">
      <Link to="/" className="muted">← Back to search</Link>
      {listing.imageUrl && <img className="detail-img" src={listing.imageUrl} alt="" />}
      <div className="detail-head">
        <div className="badges">
          <span className={`badge ${listing.listingType}`}>{listing.listingType === 'rent' ? 'For rent' : 'For sale'}</span>
          <span className="badge type">
            {type.icon} {type.label}
          </span>
          {listing.furnished && <span className="badge neutral">Furnished</span>}
        </div>
        <div className="detail-actions">
          <ShareButton title={listing.title} />
          <HeartButton id={listing._id} inline />
        </div>
      </div>
      <h1>{listing.title}</h1>
      <p className="muted">{listing.address}</p>
      <p className="price big">{formatPrice(listing.price, listing.listingType)}</p>
      <p>
        {isPlot
          ? listing.areaSqft
            ? `${listing.areaSqft} sq ft`
            : ''
          : `${listing.bedrooms} bedrooms · ${listing.bathrooms} bathrooms${listing.areaSqft ? ` · ${listing.areaSqft} sq ft` : ''}`}
      </p>
      <AmenityChips values={listing.amenities} />
      {listing.description && <p className="description">{listing.description}</p>}

      <EmiCalculator price={listing.price} listingType={listing.listingType} />

      <MapsGate>
        <MapView geojson={geojson} height={260} />
      </MapsGate>

      <h2>Contact</h2>
      <ContactForm listing={listing} />
    </main>
  );
}
