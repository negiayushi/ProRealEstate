// Turn an address or place name into coordinates using the Google Maps Geocoder.
export function geocode(address) {
  return new Promise((resolve, reject) => {
    const geocoder = new window.google.maps.Geocoder();
    const request = { address };
    if (import.meta.env.VITE_MAPS_REGION) request.region = import.meta.env.VITE_MAPS_REGION;
    geocoder.geocode(request, (results, status) => {
      if (status === 'OK' && results?.[0]) {
        const loc = results[0].geometry.location;
        resolve({ lat: loc.lat(), lng: loc.lng(), label: results[0].formatted_address });
      } else {
        reject(new Error('Could not find that location'));
      }
    });
  });
}
