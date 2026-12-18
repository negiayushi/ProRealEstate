import { useJsApiLoader } from '@react-google-maps/api';

const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

function Loader({ children, loading }) {
  const { isLoaded, loadError } = useJsApiLoader({ id: 'google-maps-script', googleMapsApiKey: KEY });
  if (loadError) return <div className="map-note">Google Maps failed to load. Check your API key and its allowed APIs.</div>;
  if (!isLoaded) return loading ?? null;
  return children;
}

// Renders `children` only once the Google Maps script has loaded. Without an API key the app
// still works (list search and forms), and `fallback` is shown in place of the map.
export default function MapsGate({ children, fallback = null, loading = <div className="map-note">Loading map…</div> }) {
  if (!KEY) return fallback;
  return <Loader loading={loading}>{children}</Loader>;
}

export const NoKeyNote = () => (
  <div className="map-note">
    Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to <code>client/.env</code> to show the interactive map.
  </div>
);
