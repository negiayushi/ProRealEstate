const EARTH_RADIUS_KM = 6378.1;

// Query-string values can arrive as arrays or objects; only accept plain strings.
const s = (v) => (typeof v === 'string' ? v.trim() : undefined);
const num = (v) => {
  const x = typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(x) ? x : undefined;
};

// Build a Mongo filter from the search form: rent/sale, furnished, price range, and
// "within N km of this point". The geo clause uses the 2dsphere index and the
// type/furnished/price clauses use the compound index.
function buildFilter(q) {
  const f = {};
  const type = s(q.listingType);
  if (type === 'rent' || type === 'sale') f.listingType = type;

  const furnished = s(q.furnished);
  if (furnished === 'true') f.furnished = true;
  if (furnished === 'false') f.furnished = false;

  const minPrice = num(q.minPrice);
  const maxPrice = num(q.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    f.price = {};
    if (minPrice !== undefined) f.price.$gte = minPrice;
    if (maxPrice !== undefined) f.price.$lte = maxPrice;
  }

  const lat = num(q.lat);
  const lng = num(q.lng);
  if (lat !== undefined && lng !== undefined && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    const radiusKm = Math.min(Math.max(num(q.radiusKm) ?? 10, 0.5), 200);
    f.location = { $geoWithin: { $centerSphere: [[lng, lat], radiusKm / EARTH_RADIUS_KM] } };
  }
  return f;
}

// Whitelist the fields a client may set, so nobody can inject `owner` or other fields.
function parseListingBody(b) {
  const text = (v) => (typeof v === 'string' ? v.trim() : undefined);
  const out = {
    title: text(b.title),
    description: text(b.description),
    address: text(b.address),
    listingType: text(b.listingType),
    price: num(String(b.price ?? '')),
    furnished: b.furnished === true || b.furnished === 'true',
    bedrooms: num(String(b.bedrooms ?? '')),
    bathrooms: num(String(b.bathrooms ?? '')),
    areaSqft: num(String(b.areaSqft ?? '')),
    imageUrl: text(b.imageUrl) || undefined,
  };
  const lat = num(String(b.lat ?? ''));
  const lng = num(String(b.lng ?? ''));
  if (lat !== undefined && lng !== undefined) out.location = { type: 'Point', coordinates: [lng, lat] };
  Object.keys(out).forEach((k) => out[k] === undefined && delete out[k]);
  return out;
}

module.exports = { s, num, buildFilter, parseListingBody };
