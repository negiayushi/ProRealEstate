import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import ThemeSwitcher from './ThemeSwitcher';

export default function Navbar() {
  const user = useSelector((s) => s.auth.user);
  const compareCount = useSelector((s) => s.ui.compare.length);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-flower" aria-hidden="true">
          ✿
        </span>
        Pro<span>RealEstate</span>
      </Link>
      <nav>
        <NavLink to="/">Browse</NavLink>
        <NavLink to="/compare">⇄ Compare{compareCount > 0 ? ` (${compareCount})` : ''}</NavLink>
        {user ? (
          <>
            <NavLink to="/saved">♡ Saved</NavLink>
            <NavLink to="/my-listings">My listings</NavLink>
            <Link to="/listings/new" className="btn primary">
              + New listing
            </Link>
            <span className="muted hello">Hi, {user.name.split(' ')[0]}</span>
            <button className="btn" onClick={onLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <Link to="/register" className="btn primary">
              Sign up
            </Link>
          </>
        )}
        <ThemeSwitcher />
      </nav>
    </header>
  );
}
