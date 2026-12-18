import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMine, fetchInquiries, removeListing } from '../store/listingsSlice';
import ListingCard from '../components/ListingCard';

export default function MyListings() {
  const dispatch = useDispatch();
  const { mine, inquiries } = useSelector((s) => s.listings);

  useEffect(() => {
    dispatch(fetchMine());
    dispatch(fetchInquiries());
  }, [dispatch]);

  const onDelete = (l) => {
    if (window.confirm(`Delete "${l.title}"? This also removes its messages.`)) dispatch(removeListing(l._id));
  };

  return (
    <main className="page">
      <h1>My listings</h1>
      {mine.length === 0 ? (
        <p className="empty">
          You haven't posted anything yet. <Link to="/listings/new">Create your first listing</Link>.
        </p>
      ) : (
        <div className="grid">
          {mine.map((l) => (
            <ListingCard key={l._id} listing={l}>
              <div className="card-actions">
                <Link className="btn" to={`/listings/${l._id}/edit`}>
                  Edit
                </Link>
                <button className="btn danger" onClick={() => onDelete(l)}>
                  Delete
                </button>
              </div>
            </ListingCard>
          ))}
        </div>
      )}

      <h2>Messages from interested people</h2>
      {inquiries.length === 0 ? (
        <p className="muted">No messages yet.</p>
      ) : (
        <ul className="inbox">
          {inquiries.map((q) => (
            <li key={q._id}>
              <strong>{q.sender?.name}</strong> about <em>{q.listing?.title || 'a removed listing'}</em>
              <p>{q.message}</p>
              <p className="muted">
                {q.sender?.email}
                {q.sender?.phone ? ` · ${q.sender.phone}` : ''} · {new Date(q.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
