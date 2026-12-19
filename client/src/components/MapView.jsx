import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { GoogleMap, InfoWindow } from '@react-google-maps/api';
import { Link } from 'react-router-dom';
import { formatPrice } from '../format';
import { typeInfo } from '../constants';

const DEFAULT_CENTER = { lat: 12.9716, lng: 77.5946 };

// Pin colours follow the active theme (--rent and --sale in index.css).
function themeColors() {
  const css = getComputedStyle(document.documentElement);
  return {
    rent: css.getPropertyValue('--rent').trim() || '#e64980',
    sale: css.getPropertyValue('--sale').trim() || '#7950f2',
  };
}

// Shows a GeoJSON FeatureCollection on a Google Map using the Maps Data layer.
// Clicking a dot opens its details.
export default function MapView({ geojson, searchCenter, height = 420 }) {
  const { theme, mode } = useSelector((s) => s.ui);
  const [map, setMap] = useState(null);
  const [selected, setSelected] = useState(null);

  const onLoad = useCallback((m) => {
    m.data.addListener('click', (event) => {
      const props = {};
      event.feature.forEachProperty((value, key) => {
        props[key] = value;
      });
      setSelected({ position: event.latLng.toJSON(), props });
    });
    setMap(m);
  }, []);

  // (Re)style the pins whenever the theme changes.
  useEffect(() => {
    if (!map) return;
    const colors = themeColors();
    map.data.setStyle((feature) => ({
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: feature.getProperty('listingType') === 'rent' ? colors.rent : colors.sale,
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2.5,
      },
    }));
  }, [map, theme, mode]);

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

  const info = selected?.props;
  const type = info ? typeInfo(info.propertyType) : null;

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
            <strong>{info.title}</strong>
            <div>{formatPrice(info.price, info.listingType)}</div>
            <div className="info-muted">
              {info.listingType === 'rent' ? 'For rent' : 'For sale'} · {type.icon} {type.label}
              {info.furnished ? ' · Furnished' : ''}
            </div>
            <Link to={`/listings/${info.id}`}>View details</Link>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
