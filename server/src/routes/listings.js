const express = require('express');
const Listing = require('../models/Listing');
const Inquiry = require('../models/Inquiry');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { s, num, buildFilter, parseListingBody, parseIds } = require('../utils/listingQuery');

const router = express.Router();
const SORTS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

async function loadOwned(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    res.status(404).json({ message: 'Listing not found' });
    return null;
  }
  if (String(listing.owner) !== String(req.user._id)) {
    res.status(403).json({ message: 'You can only change your own listings' });
    return null;
  }
  return listing;
}

// Search (paginated list)
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(num(req.query.page) ?? 1, 1);
    const limit = Math.min(Math.max(num(req.query.limit) ?? 12, 1), 50);
    const sort = SORTS[s(req.query.sort)] || SORTS.newest;
    const filter = buildFilter(req.query);
    const [listings, total] = await Promise.all([
      Listing.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate('owner', 'name'),
      Listing.countDocuments(filter),
    ]);
    res.json({ listings, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (err) {
    next(err);
  }
});

// Same search, returned as a GeoJSON FeatureCollection for the map layer
router.get('/geojson', async (req, res, next) => {
  try {
    const listings = await Listing.find(buildFilter(req.query)).sort(SORTS.newest).limit(500);
    res.type('application/geo+json').json({
      type: 'FeatureCollection',
      features: listings.map((l) => l.toFeature()),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const listings = await Listing.find({ owner: req.user._id }).sort(SORTS.newest);
    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

// Listings the logged-in user saved with the heart button
router.get('/favorites', requireAuth, async (req, res, next) => {
  try {
    const listings = await Listing.find({ _id: { $in: req.user.favorites } })
      .sort(SORTS.newest)
      .populate('owner', 'name');
    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

// Several listings by id, in the order asked (powers Compare and Recently viewed)
router.get('/batch', async (req, res, next) => {
  try {
    const ids = parseIds(req.query.ids, 10);
    const found = await Listing.find({ _id: { $in: ids } }).populate('owner', 'name');
    const byId = new Map(found.map((l) => [String(l._id), l]));
    res.json({ listings: ids.map((id) => byId.get(id)).filter(Boolean) });
  } catch (err) {
    next(err);
  }
});

router.get('/inquiries/received', requireAuth, async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ landlord: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('listing', 'title')
      .populate('sender', 'name email phone');
    res.json({ inquiries });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('owner', 'name');
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json({ listing });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const listing = await Listing.create({ ...parseListingBody(req.body), owner: req.user._id });
    res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const listing = await loadOwned(req, res);
    if (!listing) return;
    listing.set(parseListingBody(req.body));
    await listing.save();
    res.json({ listing });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const listing = await loadOwned(req, res);
    if (!listing) return;
    await Promise.all([
      listing.deleteOne(),
      Inquiry.deleteMany({ listing: listing._id }),
      User.updateMany({ favorites: listing._id }, { $pull: { favorites: listing._id } }),
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Save / unsave a listing (the heart button). Both return the user's full favorites list.
router.post('/:id/favorite', requireAuth, async (req, res, next) => {
  try {
    if (!(await Listing.exists({ _id: req.params.id }))) return res.status(404).json({ message: 'Listing not found' });
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { favorites: req.params.id } },
      { new: true }
    );
    res.json({ favorites: user.favorites.map(String) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/favorite', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { $pull: { favorites: req.params.id } }, { new: true });
    res.json({ favorites: user.favorites.map(String) });
  } catch (err) {
    next(err);
  }
});

// Contact the landlord
router.post('/:id/contact', requireAuth, async (req, res, next) => {
  try {
    const message = typeof req.body.message === 'string' ? req.body.message.trim() : '';
    if (message.length < 5) return res.status(400).json({ message: 'Write a short message (5+ characters)' });
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    if (String(listing.owner) === String(req.user._id)) {
      return res.status(400).json({ message: 'This is your own listing' });
    }
    await Inquiry.create({ listing: listing._id, sender: req.user._id, landlord: listing.owner, message });
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
