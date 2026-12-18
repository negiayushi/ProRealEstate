// Loads a demo landlord and sample Bengaluru listings:  npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Listing = require('./models/Listing');

const rows = [
  ['2BHK near Indiranagar Metro', 'rent', 38000, true, 2, 2, 12.9784, 77.6408, '100 Feet Rd, Indiranagar'],
  ['Sunny 1BHK in Koramangala', 'rent', 24000, false, 1, 1, 12.9352, 77.6245, '5th Block, Koramangala'],
  ['Spacious 3BHK Apartment, HSR Layout', 'sale', 14500000, false, 3, 3, 12.9116, 77.6389, 'Sector 2, HSR Layout'],
  ['Furnished Studio in Whitefield', 'rent', 19000, true, 1, 1, 12.9698, 77.75, 'ITPL Main Rd, Whitefield'],
  ['Independent House in Jayanagar', 'sale', 32000000, false, 4, 4, 12.925, 77.5938, '4th Block, Jayanagar'],
  ['2BHK Garden Flat, Malleshwaram', 'rent', 32000, true, 2, 2, 13.0035, 77.5647, '8th Cross, Malleshwaram'],
  ['Budget 1BHK, Electronic City', 'rent', 12000, false, 1, 1, 12.8452, 77.6602, 'Phase 1, Electronic City'],
  ['Lake-view 3BHK, Hebbal', 'sale', 18800000, true, 3, 3, 13.0358, 77.597, 'Hebbal Lake Rd'],
];

async function main() {
  await connectDB(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany({ email: 'demo@prorealestate.dev' }), Listing.deleteMany({})]);
  const owner = await User.create({
    name: 'Demo Landlord',
    email: 'demo@prorealestate.dev',
    password: 'demo-password-1',
  });
  await Listing.insertMany(
    rows.map(([title, listingType, price, furnished, bedrooms, bathrooms, lat, lng, address]) => ({
      owner: owner._id,
      title,
      listingType,
      price,
      furnished,
      bedrooms,
      bathrooms,
      address,
      description: 'Sample listing created by the seed script.',
      location: { type: 'Point', coordinates: [lng, lat] },
    }))
  );
  console.log(`Seeded ${rows.length} listings. Demo login: demo@prorealestate.dev / demo-password-1`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
