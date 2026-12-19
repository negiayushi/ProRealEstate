import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearCompare } from '../store/uiSlice';

// Floating bar that appears once at least one home is picked for comparison.
export default function CompareBar() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const compare = useSelector((s) => s.ui.compare);
  if (compare.length === 0 || pathname === '/compare') return null;

  return (
    <div className="compare-bar" role="region" aria-label="Compare homes">
      <span>
        ⇄ <strong>{compare.length}</strong> {compare.length === 1 ? 'home' : 'homes'} picked
        {compare.length < 2 && <span className="muted"> · pick one more to compare</span>}
      </span>
      <span className="compare-bar-actions">
        <button type="button" className="btn" onClick={() => dispatch(clearCompare())}>
          Clear
        </button>
        {compare.length >= 2 ? (
          <Link to="/compare" className="btn primary">
            Compare now
          </Link>
        ) : (
          <button type="button" className="btn primary" disabled>
            Compare now
          </button>
        )}
      </span>
    </div>
  );
}
