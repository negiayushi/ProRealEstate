import { AMENITIES } from '../constants';

// Read-only amenity chips. `max` shows the first few and "+n more".
export function AmenityChips({ values = [], max }) {
  const items = AMENITIES.filter((a) => values.includes(a.value));
  if (items.length === 0) return null;
  const shown = max ? items.slice(0, max) : items;
  const extra = items.length - shown.length;
  return (
    <ul className="chips">
      {shown.map((a) => (
        <li key={a.value} className="chip">
          <span aria-hidden="true">{a.icon}</span> {a.label}
        </li>
      ))}
      {extra > 0 && <li className="chip">+{extra} more</li>}
    </ul>
  );
}

// Tap-to-toggle amenity chips used in the search filters and the listing form.
export function AmenityPicker({ value = [], onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div className="chips picker" role="group" aria-label="Amenities">
      {AMENITIES.map((a) => (
        <button
          key={a.value}
          type="button"
          className="chip chip-btn"
          aria-pressed={value.includes(a.value)}
          onClick={() => toggle(a.value)}
        >
          <span aria-hidden="true">{a.icon}</span> {a.label}
        </button>
      ))}
    </div>
  );
}
