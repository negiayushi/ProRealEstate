const test = require('node:test');
const assert = require('node:assert/strict');
const { buildFilter, parseListingBody } = require('../src/utils/listingQuery');

test('buildFilter: empty query gives an empty filter', () => {
  assert.deepEqual(buildFilter({}), {});
});

test('buildFilter: rent/sale, furnished and price range', () => {
  const f = buildFilter({ listingType: 'rent', furnished: 'true', minPrice: '10000', maxPrice: '30000' });
  assert.equal(f.listingType, 'rent');
  assert.equal(f.furnished, true);
  assert.deepEqual(f.price, { $gte: 10000, $lte: 30000 });
});

test('buildFilter: furnished=false is kept (not treated as "no filter")', () => {
  assert.equal(buildFilter({ furnished: 'false' }).furnished, false);
});

test('buildFilter: ignores unknown listing types', () => {
  assert.equal(buildFilter({ listingType: 'lease' }).listingType, undefined);
});

test('buildFilter: location becomes a $geoWithin sphere using [lng, lat]', () => {
  const f = buildFilter({ lat: '12.97', lng: '77.59', radiusKm: '10' });
  const [[lng, lat], radius] = f.location.$geoWithin.$centerSphere;
  assert.equal(lng, 77.59);
  assert.equal(lat, 12.97);
  assert.ok(Math.abs(radius - 10 / 6378.1) < 1e-9);
});

test('buildFilter: radius is clamped and out-of-range coordinates are ignored', () => {
  const big = buildFilter({ lat: '1', lng: '1', radiusKm: '99999' });
  assert.ok(Math.abs(big.location.$geoWithin.$centerSphere[1] - 200 / 6378.1) < 1e-9);
  assert.equal(buildFilter({ lat: '120', lng: '1' }).location, undefined);
});

test('buildFilter: query-operator injection is neutralised', () => {
  // ?listingType[$ne]=x  and  ?minPrice[$gt]=0  arrive as objects, not strings
  const f = buildFilter({ listingType: { $ne: 'x' }, minPrice: { $gt: '0' }, furnished: ['true'] });
  assert.deepEqual(f, {});
});

test('parseListingBody: whitelists fields and builds a GeoJSON Point', () => {
  const out = parseListingBody({
    title: ' Nice flat ',
    address: 'MG Road',
    listingType: 'rent',
    price: '25000',
    furnished: 'true',
    lat: '12.9',
    lng: '77.6',
    owner: 'someone-else',
    isAdmin: true,
  });
  assert.equal(out.title, 'Nice flat');
  assert.equal(out.price, 25000);
  assert.equal(out.furnished, true);
  assert.deepEqual(out.location, { type: 'Point', coordinates: [77.6, 12.9] });
  assert.equal(out.owner, undefined);
  assert.equal(out.isAdmin, undefined);
});

test('parseListingBody: no coordinates means no location key', () => {
  assert.equal(parseListingBody({ title: 'x' }).location, undefined);
});
