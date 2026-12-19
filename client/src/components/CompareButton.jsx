import { useDispatch, useSelector } from 'react-redux';
import { MAX_COMPARE, toggleCompare } from '../store/uiSlice';

// Small pill on each card: add this home to the compare list (up to 3).
export default function CompareButton({ id }) {
  const dispatch = useDispatch();
  const compare = useSelector((s) => s.ui.compare);
  const on = compare.includes(id);
  const full = !on && compare.length >= MAX_COMPARE;

  const click = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleCompare(id));
  };

  return (
    <button
      type="button"
      className={`compare-pill ${on ? 'on' : ''}`}
      aria-pressed={on}
      disabled={full}
      title={full ? `You can compare up to ${MAX_COMPARE} homes` : on ? 'Remove from compare' : 'Add to compare'}
      onClick={click}
    >
      {on ? '✓ Comparing' : '⇄ Compare'}
    </button>
  );
}
