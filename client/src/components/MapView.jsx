import { useCallback, useEffect, useState } from 'react';
import { GoogleMap, InfoWindow } from '@react-google-maps/api';
import { Link } from 'react-router-dom';
import { formatPrice } from '../format';

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };

// Shows a GeoJSON FeatureCollection on a Google Map using the Maps Data layer.
// Rent listings are blue dots, sale listings are green dots. Clicking a dot opens its details.
export default function MapView({ geojson, searchCenter, height = 420 }) {
  const [map, setMap] = useState(null);
  const [selected, setSelected] = useState(null);

  const onLoad = useCallback((m) => {
    m.data.setStyle((feature) => ({
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 9,
        fillColor: feature.getProperty('listingType') === 'rent' ? '#2563eb' : '#16a34a',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
      },
    }));
    m.data.addListener('click', (event) => {
      const props = {};
      event.feature.forEachProperty((value, key) => {
        props[key] = value;
      });
      setSelected({ position: event.latLng.toJSON(), props });
    });
    setMap(m);
  }, []);

  // Replace the features whenever the search results change, then frame them.
  useEffect(() => {
    if (!map) return;
    setSelected(null);
    map.data.forEach((f) => map.data.remove(f));
    const features = geojson?.features ?? [];
    if (features.length === 0) {
      if (searchCenter) {
        map.setCenter(searchCenter);
        map.setZoom(12);
      }
      return;
    }
    map.data.addGeoJson(geojson);
    if (features.length === 1) {
      const [lng, lat] = features[0].geometry.coordinates;
      map.setCenter({ lat, lng });
      map.setZoom(14);
      return;
    }
    const bounds = new window.google.maps.LatLngBounds();
    map.data.forEach((f) => f.getGeometry().forEachLatLng((ll) => bounds.extend(ll)));
    map.fitBounds(bounds, 48);
  }, [map, geojson, searchCenter]);

  return (
    <GoogleMap
      mapContainerClassName="map"
      mapContainerStyle={{ height }}
      center={DEFAULT_CENTER}
      zoom={11}
      onLoad={onLoad}
      options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: true }}
    >
      {selected && (
        <InfoWindow position={selected.position} onCloseClick={() => setSelected(null)}>
          <div className="info-window">
            <strong>{selected.props.title}</strong>
            <div>{formatPrice(selected.props.price, selected.props.listingType)}</div>
            <div className="muted">
              {selected.props.listingType === 'rent' ? 'For rent' : 'For sale'}
              {selected.props.furnished ? ' · Furnished' : ''}
            </div>
            <Link to={`/listings/${selected.props.id}`}>View details</Link>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
