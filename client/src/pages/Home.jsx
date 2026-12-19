import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { searchListings } from '../store/listingsSlice';
import ListingCard from '../components/ListingCard';
import Filters from '../components/Filters';
import LocationSearch from '../components/LocationSearch';
import MapView from '../components/MapView';
import MapsGate, { NoKeyNote } from '../components/MapsGate';
import ViewToggle from '../components/ViewToggle';
import QuickCategories from '../components/QuickCategories';
import RecentlyViewed from '../components/RecentlyViewed';

const HAS_MAPS_KEY = Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY);

export default function Home() {
  const dispatch = useDispatch();
  const { items, total, page, pages, geojson, filters, status, error } = useSelector((s) => s.listings);
  const view = useSelector((s) => s.ui.view);

  // Map-only layout needs the map, so fall back to the grid when there is no Maps key.
  const layout = view === 'map' && !HAS_MAPS_KEY ? 'grid' : view;
  const mapOnly = layout === 'map';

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
        <h1>Find a home you'll love</h1>
        <p className="muted">Browse rentals and homes for sale, and see every one on the map.</p>
        <MapsGate>
          <LocationSearch />
        </MapsGate>
      </section>

      <QuickCategories />
      <Filters />

      <MapsGate fallback={<NoKeyNote />}>
        <MapView geojson={geojson} searchCenter={searchCenter} height={mapOnly ? 620 : 380} />
      </MapsGate>
      <div className="legend">
        <span>
          <i className="dot rent" /> For rent
        </span>
        <span>
          <i className="dot sale" /> For sale
        </span>
      </div>

      <RecentlyViewed />

      {error && <p className="error">{error}</p>}
      <div className="results-bar">
        <p className="muted results-count">
          {status === 'loading' ? 'Searching…' : `${total} ${total === 1 ? 'home' : 'homes'}`}
          {filters.locationLabel && ` within ${filters.radiusKm} km of ${filters.locationLabel}`}
        </p>
        <ViewToggle value={layout} mapAvailable={HAS_MAPS_KEY} />
      </div>

      {!mapOnly && (
        <>
          <div className={`grid ${layout === 'list' ? 'list' : ''}`}>
            {items.map((l) => (
              <ListingCard key={l._id} listing={l} layout={layout} />
            ))}
          </div>
          {status !== 'loading' && items.length === 0 && !error && (
            <p className="empty">No homes match these filters yet. Try removing one.</p>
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
        </>
      )}
    </main>
  );
}
