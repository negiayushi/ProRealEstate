import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleCompare, clearCompare } from '../store/uiSlice';
import useBatch from '../useBatch';
import { formatPrice, formatMoney } from '../format';
import { AMENITIES, typeInfo } from '../constants';

// Side-by-side table of up to three homes. The best value in a row is highlighted.
export default function Compare() {
  const dispatch = useDispatch();
  const compare = useSelector((s) => s.ui.compare);
  const { listings, loading } = useBatch(compare);

  if (compare.length === 0) {
    return (
      <main className="page">
        <h1>Compare homes</h1>
        <p className="empty">
          Pick up to 3 homes with the ⇄ Compare button on any card. <Link to="/">Browse homes</Link>
        </p>
      </main>
    );
  }
  if (loading && listings.length === 0) return <main className="page"><p className="muted">Loading…</p></main>;

  const perSqft = (l) => (l.areaSqft ? Math.round(l.price / l.areaSqft) : null);
  const minPrice = Math.min(...listings.map((l) => l.price));
  const rows = [
    { label: 'Price', cell: (l) => formatPrice(l.price, l.listingType), best: (l) => l.price === minPrice && listings.length > 1 },
    { label: 'Listing', cell: (l) => (l.listingType === 'rent' ? 'For rent' : 'For sale') },
    { label: 'Property', cell: (l) => `${typeInfo(l.propertyType).icon} ${typeInfo(l.propertyType).label}` },
    { label: 'Bedrooms', cell: (l) => l.bedrooms },
    { label: 'Bathrooms', cell: (l) => l.bathrooms },
    { label: 'Area', cell: (l) => (l.areaSqft ? `${l.areaSqft} sq ft` : '–') },
    { label: 'Price per sq ft', cell: (l) => (perSqft(l) ? formatMoney(perSqft(l)) : '–') },
    { label: 'Furnished', cell: (l) => (l.furnished ? '✓ Yes' : 'No') },
    ...AMENITIES.map((a) => ({
      label: `${a.icon} ${a.label}`,
      cell: (l) => ((l.amenities || []).includes(a.value) ? '✓' : '–'),
    })),
  ];

  return (
    <main className="page">
      <div className="results-bar">
        <h1>Compare homes</h1>
        <button className="btn" onClick={() => dispatch(clearCompare())}>
          Clear all
        </button>
      </div>
      <div className="table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th />
              {listings.map((l) => (
                <th key={l._id}>
                  <Link to={`/listings/${l._id}`}>{l.title}</Link>
                  <div className="muted small">{l.address}</div>
                  <button className="link-btn" onClick={() => dispatch(toggleCompare(l._id))}>
                    Remove
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {listings.map((l) => (
                  <td key={l._id} className={r.best?.(l) ? 'best' : ''}>
                    {r.cell(l)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">Highlighted price = the lowest of the homes shown. Compare rentals with rentals and sales with sales for a fair view.</p>
    </main>
  );
}
