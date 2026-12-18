import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';

export default function Navbar() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        Pro<span>RealEstate</span>
      </Link>
      <nav>
        <NavLink to="/">Browse</NavLink>
        {user ? (
          <>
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
      </nav>
    </header>
  );
}
