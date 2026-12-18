import { GoogleMap, MarkerF } from '@react-google-maps/api';

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };

// Click the map or drag the pin to set a listing's location.
export default function LocationPicker({ value, onChange }) {
  const position = value && Number.isFinite(value.lat) && Number.isFinite(value.lng) ? value : null;
  const set = (e) => onChange({ lat: e.latLng.lat(), lng: e.latLng.lng() });
  return (
    <GoogleMap
      mapContainerClassName="map"
      mapContainerStyle={{ height: 300 }}
      center={position || DEFAULT_CENTER}
      zoom={position ? 15 : 11}
      onClick={set}
      options={{ streetViewControl: false, mapTypeControl: false }}
    >
      {position && <MarkerF position={position} draggable onDragEnd={set} />}
    </GoogleMap>
  );
}
