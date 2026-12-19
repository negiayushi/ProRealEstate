import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setFilters, resetFilters } from '../store/listingsSlice';
import { PROPERTY_TYPES } from '../constants';
import { AmenityPicker } from './Chips';

const pick = (f) => ({
  listingType: f.listingType,
  propertyType: f.propertyType,
  amenities: f.amenities,
  furnished: f.furnished,
  minPrice: f.minPrice,
  maxPrice: f.maxPrice,
  sort: f.sort,
});

// Rent/sale, property type, furnished, price, amenities and sort. Apply writes them to the
// store, which re-runs the search.
export default function Filters() {
  const dispatch = useDispatch();
  const f = useSelector((s) => s.listings.filters);
  const [local, setLocal] = useState(pick(f));
  useEffect(() => {
    setLocal(pick(f));
  }, [f]);
  const change = (e) => setLocal({ ...local, [e.target.name]: e.target.value });

  const apply = (e) => {
    e.preventDefault();
    dispatch(setFilters(local));
  };
  const reset = () => {
    dispatch(resetFilters());
    setLocal({ listingType: '', propertyType: '', amenities: [], furnished: '', minPrice: '', maxPrice: '', sort: 'newest' });
  };

  return (
    <form className="filters" onSubmit={apply}>
      <label>
        Type
        <select name="listingType" value={local.listingType} onChange={change}>
          <option value="">Rent or sale</option>
          <option value="rent">For rent</option>
          <option value="sale">For sale</option>
        </select>
      </label>
      <label>
        Property
        <select name="propertyType" value={local.propertyType} onChange={change}>
          <option value="">Any property</option>
          {PROPERTY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.icon} {t.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Furnishing
        <select name="furnished" value={local.furnished} onChange={change}>
          <option value="">Any</option>
          <option value="true">Furnished</option>
          <option value="false">Unfurnished</option>
        </select>
      </label>
      <label>
        Min price
        <input name="minPrice" type="number" min="0" value={local.minPrice} onChange={change} placeholder="0" />
      </label>
      <label>
        Max price
        <input name="maxPrice" type="number" min="0" value={local.maxPrice} onChange={change} placeholder="Any" />
      </label>
      <label>
        Sort
        <select name="sort" value={local.sort} onChange={change}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </label>
      <div className="amenity-row">
        <span className="field-label">Must have</span>
        <AmenityPicker value={local.amenities} onChange={(amenities) => setLocal({ ...local, amenities })} />
      </div>
      <div className="filter-actions">
        <button className="btn primary">Apply</button>
        <button type="button" className="btn" onClick={reset}>
          Reset
        </button>
      </div>
    </form>
  );
}
