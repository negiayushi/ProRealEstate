import { useDispatch } from 'react-redux';
import { setView } from '../store/uiSlice';

// Grid / list / map layout switch for the results.
export default function ViewToggle({ value, mapAvailable }) {
  const dispatch = useDispatch();
  const options = [
    { v: 'grid', label: '▦ Grid' },
    { v: 'list', label: '☰ List' },
    ...(mapAvailable ? [{ v: 'map', label: '📍 Map' }] : []),
  ];
  return (
    <div className="seg" role="group" aria-label="Layout">
      {options.map((o) => (
        <button key={o.v} type="button" aria-pressed={value === o.v} onClick={() => dispatch(setView(o.v))}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
