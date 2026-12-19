// Loads a demo landlord and sample Bengaluru listings:  npm run seed
// Safe to re-run: it only replaces the demo landlord's own listings, never other users' data.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Listing = require('./models/Listing');

const DEMO_EMAIL = 'demo@prorealestate.dev';

// title, listingType, propertyType, price, furnished, beds, baths, lat, lng, address, amenities
const rows = [
  ['2BHK near Indiranagar Metro', 'rent', 'apartment', 38000, true, 2, 2, 12.9784, 77.6408, '100 Feet Rd, Indiranagar', ['parking', 'lift', 'wifi', 'security']],
  ['Sunny 1BHK in Koramangala', 'rent', 'apartment', 24000, false, 1, 1, 12.9352, 77.6245, '5th Block, Koramangala', ['balcony', 'pet_friendly']],
  ['Spacious 3BHK Apartment, HSR Layout', 'sale', 'apartment', 14500000, false, 3, 3, 12.9116, 77.6389, 'Sector 2, HSR Layout', ['parking', 'gym', 'pool', 'lift', 'power_backup']],
  ['Furnished Studio in Whitefield', 'rent', 'studio', 19000, true, 1, 1, 12.9698, 77.75, 'ITPL Main Rd, Whitefield', ['wifi', 'security', 'lift']],
  ['Independent House in Jayanagar', 'sale', 'house', 32000000, false, 4, 4, 12.925, 77.5938, '4th Block, Jayanagar', ['parking', 'balcony', 'power_backup']],
  ['2BHK Garden Flat, Malleshwaram', 'rent', 'apartment', 32000, true, 2, 2, 13.0035, 77.5647, '8th Cross, Malleshwaram', ['balcony', 'pet_friendly', 'parking']],
  ['Budget 1BHK, Electronic City', 'rent', 'apartment', 12000, false, 1, 1, 12.8452, 77.6602, 'Phase 1, Electronic City', ['security']],
  ['Lake-view 3BHK, Hebbal', 'sale', 'apartment', 18800000, true, 3, 3, 13.0358, 77.597, 'Hebbal Lake Rd', ['gym', 'pool', 'parking', 'lift']],
  ['Cozy Villa with Garden, Sarjapur Road', 'sale', 'villa', 42500000, true, 4, 5, 12.9107, 77.6869, 'Sarjapur Road', ['parking', 'pool', 'pet_friendly', 'power_backup', 'security']],
  ['Women-only PG near Manyata Tech Park', 'rent', 'pg', 9500, true, 1, 1, 13.0451, 77.6203, 'Nagawara, near Manyata Tech Park', ['wifi', 'security', 'power_backup']],
  ['Plot near Devanahalli, ready to build', 'sale', 'plot', 6800000, false, 0, 0, 13.2468, 77.7119, 'Devanahalli', []],
  ['Chic Studio in Church Street', 'rent', 'studio', 27000, true, 1, 1, 12.9754, 77.6063, 'Church Street, MG Road', ['wifi', 'lift', 'security', 'balcony']],
];

async function main() {
  await connectDB(process.env.MONGODB_URI);
  const old = await User.findOne({ email: DEMO_EMAIL });
  if (old) {
    await Listing.deleteMany({ owner: old._id });
    await old.deleteOne();
  }
  const owner = await User.create({ name: 'Demo Landlord', email: DEMO_EMAIL, password: 'demo-password-1' });
  await Listing.insertMany(
    rows.map(([title, listingType, propertyType, price, furnished, bedrooms, bathrooms, lat, lng, address, amenities]) => ({
      owner: owner._id,
      title,
      listingType,
      propertyType,
      price,
      furnished,
      bedrooms,
      bathrooms,
      address,
      amenities,
      description: 'Sample listing created by the seed script.',
      location: { type: 'Point', coordinates: [lng, lat] },
    }))
  );
  console.log(`Seeded ${rows.length} listings. Demo login: ${DEMO_EMAIL} / demo-password-1`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
