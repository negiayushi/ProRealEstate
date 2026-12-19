import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFavorites } from '../store/listingsSlice';
import ListingCard from '../components/ListingCard';

export default function Saved() {
  const dispatch = useDispatch();
  const favorites = useSelector((s) => s.listings.favorites);
  const savedIds = useSelector((s) => s.auth.user?.favorites ?? []);

  useEffect(() => {
    dispatch(fetchFavorites());
  }, [dispatch]);

  // Un-hearting a card removes it right away, without waiting for a reload.
  const items = favorites.filter((l) => savedIds.includes(l._id));

  return (
    <main className="page">
      <h1>♡ Saved homes</h1>
      {items.length === 0 ? (
        <p className="empty">
          Nothing saved yet. Tap the heart on any home to keep it here. <Link to="/">Browse homes</Link>
        </p>
      ) : (
        <div className="grid">
          {items.map((l) => (
            <ListingCard key={l._id} listing={l} />
          ))}
        </div>
      )}
    </main>
  );
}
