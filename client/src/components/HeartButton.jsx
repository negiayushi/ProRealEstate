import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { toggleFavorite } from '../store/authSlice';

// Save / unsave a listing. Logged-out visitors are sent to the login page first.
export default function HeartButton({ id, inline = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.auth.user);
  const saved = Boolean(user?.favorites?.includes(id));

  const click = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return navigate('/login', { state: { from: location.pathname } });
    dispatch(toggleFavorite(id));
  };

  return (
    <button
      type="button"
      className={`heart ${saved ? 'on' : ''} ${inline ? 'inline' : ''}`}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved listings' : 'Save this listing'}
      onClick={click}
    >
      {saved ? '♥' : '♡'}
    </button>
  );
}
