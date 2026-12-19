import { useDispatch, useSelector } from 'react-redux';
import { setFilters } from '../store/listingsSlice';
import { PROPERTY_TYPES } from '../constants';

// Big tappable property-type tiles under the hero. Tapping the active one clears it.
export default function QuickCategories() {
  const dispatch = useDispatch();
  const active = useSelector((s) => s.listings.filters.propertyType);

  return (
    <div className="tiles" role="group" aria-label="Browse by property type">
      {PROPERTY_TYPES.map((t) => (
        <button
          key={t.value}
          type="button"
          className="tile"
          aria-pressed={active === t.value}
          onClick={() => dispatch(setFilters({ propertyType: active === t.value ? '' : t.value }))}
        >
          <span className="tile-icon" aria-hidden="true">
            {t.icon}
          </span>
          {t.label}
        </button>
      ))}
    </div>
  );
}
