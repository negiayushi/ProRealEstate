import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchListings } from '../store/listingsSlice';
import ListingCard from '../components/ListingCard';
import Filters from '../components/Filters';
import LocationSearch from '../components/LocationSearch';
import MapView from '../components/MapView';
import MapsGate, { NoKeyNote } from '../components/MapsGate';

export default function Home() {
  const dispatch = useDispatch();
  const { items, total, page, pages, geojson, filters, status, error } = useSelector((s) => s.listings);

  // Any change to the filters (including the searched location) re-runs the search.
  useEffect(() => {
    dispatch(searchListings(1));
  }, [filters, dispatch]);

  const searchCenter = useMemo(
    () => (filters.lat != null && filters.lng != null ? { lat: filters.lat, lng: filters.lng } : null),
    [filters.lat, filters.lng]
  );

  return (
    <main className="page">
      <section className="hero">
        <h1>Find your next place</h1>
        <p className="muted">Search homes for rent or sale and see them on the map.</p>
        <MapsGate>
          <LocationSearch />
        </MapsGate>
      </section>

      <Filters />

      <MapsGate fallback={<NoKeyNote />}>
        <MapView geojson={geojson} searchCenter={searchCenter} />
      </MapsGate>
      <div className="legend">
        <span>
          <i className="dot rent" /> For rent
        </span>
        <span>
          <i className="dot sale" /> For sale
        </span>
      </div>

      {error && <p className="error">{error}</p>}
      <p className="muted results-count">
        {status === 'loading' ? 'Searching…' : `${total} ${total === 1 ? 'listing' : 'listings'}`}
        {filters.locationLabel && ` within ${filters.radiusKm} km of ${filters.locationLabel}`}
      </p>

      <div className="grid">
        {items.map((l) => (
          <ListingCard key={l._id} listing={l} />
        ))}
      </div>
      {status !== 'loading' && items.length === 0 && !error && (
        <p className="empty">No listings match these filters yet.</p>
      )}

      {pages > 1 && (
        <div className="pagination">
          <button className="btn" disabled={page <= 1} onClick={() => dispatch(searchListings(page - 1))}>
            Previous
          </button>
          <span className="muted">
            Page {page} of {pages}
          </span>
          <button className="btn" disabled={page >= pages} onClick={() => dispatch(searchListings(page + 1))}>
            Next
          </button>
        </div>
      )}
    </main>
  );
}
