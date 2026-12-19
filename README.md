# Pro RealEstate

A full-stack property listing platform. Users can create, read, update and delete listings, contact landlords, and search by location, rent or sale status and furnished status, with results shown on an interactive Google Map.

## Tech stack

| Layer | Technology |
| --- | --- |
| Runtime and API | Node.js, Express |
| Database | MongoDB with Mongoose (object-document mapping) |
| Frontend | React, Redux (Redux Toolkit) |
| Maps | Google Maps JavaScript API (map, Data layer, Geocoder) |
| Geospatial format | GeoJSON (stored as `Point`, served as a `FeatureCollection`) |
| Version control | Git |

## Features

- **Listings CRUD:** create, view, edit and delete your own listings; only the owner can change or remove one.
- **Authentication:** register and log in with bcrypt-hashed passwords and a JWT in an httpOnly cookie, plus rate limiting on auth routes and Helmet security headers.
- **Search:** filter by place (within N km), rent or sale, property type, furnished or unfurnished, price range, amenities, and sort order. Results appear as cards or a list, and as map pins.
- **Property types and amenities:** apartment, house, villa, studio, PG and plot, with amenity chips (parking, gym, pool, pet friendly and more).
- **Saved homes:** heart any listing and find it again under Saved.
- **Compare:** pick up to 3 homes and see price, size, price per sq ft and amenities side by side.
- **EMI calculator:** on every sale listing; rentals show yearly cost instead.
- **Recently viewed, share link, quick category tiles.**
- **Themes:** rose (default), lavender and peach, each with dark mode. Layouts: grid, list and map.
- **Contact landlords:** send a message from any listing; landlords read them under My listings.
- **Faster search:** a `2dsphere` index serves location queries, and compound indexes on `listingType`, `furnished`, `propertyType` and `price` serve the filters.

## Project layout

```
server/   Express API (routes, Mongoose models, auth middleware, seed script, tests)
client/   React app (Redux store, pages, Google Maps components)
```

## Run it locally

You need Node.js 18+, a MongoDB instance (local or Atlas) and a Google Maps API key with the **Maps JavaScript API** and **Geocoding API** enabled.

```bash
# 1. API
cd server
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm install
npm run seed                # optional: demo landlord + 8 Bengaluru listings
npm run dev                 # http://localhost:5000

# 2. Web app (new terminal)
cd client
cp .env.example .env        # set VITE_GOOGLE_MAPS_API_KEY
npm install
npm run dev                 # http://localhost:5173
```

Demo login after seeding: `demo@prorealestate.dev` / `demo-password-1`.

Without a Maps key the app still works (list search, forms, manual coordinates); only the map and place search are replaced by a notice.

## API

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Sets or clears the session cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/listings` | Paginated search. Query: `listingType`, `propertyType`, `amenities`, `furnished`, `minPrice`, `maxPrice`, `lat`, `lng`, `radiusKm`, `sort`, `page`, `limit` |
| GET | `/api/listings/geojson` | Same filters, returned as a GeoJSON `FeatureCollection` |
| GET | `/api/listings/:id` | One listing |
| POST, PUT, DELETE | `/api/listings`, `/api/listings/:id` | Auth required; owner only for PUT and DELETE |
| GET | `/api/listings/mine` | Your listings |
| GET | `/api/listings/favorites` | Listings you saved |
| POST, DELETE | `/api/listings/:id/favorite` | Save or unsave a listing |
| GET | `/api/listings/batch?ids=a,b,c` | Up to 10 listings by id (Compare, Recently viewed) |
| POST | `/api/listings/:id/contact` | Message the landlord |
| GET | `/api/listings/inquiries/received` | Messages sent to you |

## Tests

```bash
cd server && npm test
```

Covers the search filter builder (including query-operator injection), listing input whitelisting, the auth guard, forged tokens and registration validation.

## Production

```bash
cd client && npm run build
cd ../server && NODE_ENV=production npm start   # also serves client/dist
```
