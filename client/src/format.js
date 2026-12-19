const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatPrice(price, listingType) {
  return inr.format(price) + (listingType === 'rent' ? ' / month' : '');
}

export const formatMoney = (n) => inr.format(Math.round(n));

// Standard EMI formula: P * r * (1+r)^n / ((1+r)^n - 1), with r the monthly rate.
export function calcEmi(principal, annualRatePct, years) {
  const n = Math.max(Math.round(years * 12), 1);
  const r = annualRatePct / 12 / 100;
  if (principal <= 0) return { emi: 0, total: 0, interest: 0 };
  const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const total = emi * n;
  return { emi, total, interest: total - principal };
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
          propertyType: l.propertyType,
          price: l.price,
          furnished: l.furnished,
        },
      },
    ],
  };
}
