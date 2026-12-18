import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters } from '../store/listingsSlice';
import { geocode } from '../geocode';

// Search "near <place>" within a radius. Needs the Maps script to be loaded (wrap in MapsGate).
export default function LocationSearch() {
  const dispatch = useDispatch();
  const { locationLabel, radiusKm } = useSelector((s) => s.listings.filters);
  const [text, setText] = useState(locationLabel || '');
  const [radius, setRadius] = useState(radiusKm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!text.trim()) return clear();
    setBusy(true);
    try {
      const { lat, lng, label } = await geocode(text.trim());
      dispatch(setFilters({ lat, lng, locationLabel: label, radiusKm: Number(radius) }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const clear = () => {
    setText('');
    setError('');
    dispatch(setFilters({ lat: null, lng: null, locationLabel: '' }));
  };

  return (
    <form className="location-search" onSubmit={submit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search a locality, address or landmark…"
        aria-label="Location"
      />
      <select value={radius} onChange={(e) => setRadius(e.target.value)} aria-label="Radius">
        {[2, 5, 10, 25, 50].map((r) => (
          <option key={r} value={r}>
            within {r} km
          </option>
        ))}
      </select>
      <button className="btn primary" disabled={busy}>
        {busy ? 'Searching…' : 'Search'}
      </button>
      {locationLabel && (
        <button type="button" className="btn" onClick={clear}>
          Clear
        </button>
      )}
      {error && <span className="error">{error}</span>}
    </form>
  );
}
