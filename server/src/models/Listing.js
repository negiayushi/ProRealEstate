const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    address: { type: String, required: true, trim: true, maxlength: 250 },
    listingType: { type: String, enum: ['rent', 'sale'], required: true },
    price: { type: Number, required: true, min: 0 },
    furnished: { type: Boolean, default: false },
    bedrooms: { type: Number, min: 0, max: 50, default: 1 },
    bathrooms: { type: Number, min: 0, max: 50, default: 1 },
    areaSqft: { type: Number, min: 0 },
    imageUrl: { type: String, trim: true, maxlength: 500 },
    // GeoJSON Point: coordinates are [longitude, latitude]
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (c) =>
            Array.isArray(c) && c.length === 2 && c[0] >= -180 && c[0] <= 180 && c[1] >= -90 && c[1] <= 90,
          message: 'location.coordinates must be [longitude, latitude]',
        },
      },
    },
  },
  { timestamps: true }
);

// Geospatial index: powers "listings near this place" queries.
listingSchema.index({ location: '2dsphere' });
// Compound index: covers the rent/sale + furnished filters and price range/sorting.
listingSchema.index({ listingType: 1, furnished: 1, price: 1 });

// Shape one listing as a GeoJSON Feature for the map layer.
listingSchema.methods.toFeature = function () {
  return {
    type: 'Feature',
    id: String(this._id),
    geometry: this.location,
    properties: {
      id: String(this._id),
      title: this.title,
      address: this.address,
      listingType: this.listingType,
      price: this.price,
      furnished: this.furnished,
      bedrooms: this.bedrooms,
      bathrooms: this.bathrooms,
      imageUrl: this.imageUrl || null,
    },
  };
};

module.exports = mongoose.model('Listing', listingSchema);
