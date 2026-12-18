const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatPrice(price, listingType) {
  return inr.format(price) + (listingType === 'rent' ? ' / month' : '');
}

// Wrap one listing as a GeoJSON FeatureCollection (used for the single-listing map).
export function listingToGeoJSON(l) {
  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: l.location,
        properties: {
          id: l._id,
          title: l.title,
          address: l.address,
          listingType: l.listingType,
          price: l.price,
        },
      },
    ],
  };
}
