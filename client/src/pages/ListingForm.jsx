import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchListing, saveListing } from '../store/listingsSlice';
import LocationPicker from '../components/LocationPicker';
import MapsGate from '../components/MapsGate';
import { AmenityPicker } from '../components/Chips';
import { PROPERTY_TYPES } from '../constants';
import { geocode } from '../geocode';

const EMPTY = {
  title: '',
  listingType: 'rent',
  propertyType: 'apartment',
  amenities: [],
  price: '',
  furnished: false,
  bedrooms: 1,
  bathrooms: 1,
  areaSqft: '',
  imageUrl: '',
  address: '',
  description: '',
  lat: '',
  lng: '',
};

// Needs the Maps script loaded (rendered inside MapsGate).
function MapSection({ form, setForm }) {
  const [msg, setMsg] = useState('');
  const point = form.lat !== '' && form.lng !== '' ? { lat: Number(form.lat), lng: Number(form.lng) } : null;

  const findAddress = async () => {
    setMsg('');
    try {
      const { lat, lng } = await geocode(form.address);
      setForm((f) => ({ ...f, lat: lat.toFixed(6), lng: lng.toFixed(6) }));
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <>
      <button type="button" className="btn" onClick={findAddress} disabled={!form.address.trim()}>
        Find address on map
      </button>
      {msg && <span className="error"> {msg}</span>}
      <LocationPicker
        value={point}
        onChange={({ lat, lng }) => setForm((f) => ({ ...f, lat: lat.toFixed(6), lng: lng.toFixed(6) }))}
      />
    </>
  );
}

export default function ListingForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    dispatch(fetchListing(id))
      .unwrap()
      .then((l) =>
        setForm({
          title: l.title,
          listingType: l.listingType,
          propertyType: l.propertyType ?? 'apartment',
          amenities: l.amenities ?? [],
          price: l.price,
          furnished: l.furnished,
          bedrooms: l.bedrooms ?? 1,
          bathrooms: l.bathrooms ?? 1,
          areaSqft: l.areaSqft ?? '',
          imageUrl: l.imageUrl ?? '',
          address: l.address,
          description: l.description ?? '',
          lat: l.location.coordinates[1],
          lng: l.location.coordinates[0],
        })
      )
      .catch((e) => setError(String(e)));
  }, [editing, id, dispatch]);

  const change = (e) => {
    const { name, type, value, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.lat === '' || form.lng === '') return setError('Choose the location on the map, or enter latitude and longitude.');
    setSaving(true);
    const result = await dispatch(saveListing({ id, data: form }));
    setSaving(false);
    if (result.meta.requestStatus === 'fulfilled') navigate(`/listings/${result.payload._id}`);
    else setError(result.payload || 'Could not save the listing');
  };

  return (
    <main className="page narrow">
      <h1>{editing ? 'Edit listing' : 'New listing'}</h1>
      <form className="form" onSubmit={submit}>
        <label>
          Title
          <input name="title" value={form.title} onChange={change} required maxLength={120} />
        </label>
        <div className="row">
          <label>
            Listing type
            <select name="listingType" value={form.listingType} onChange={change}>
              <option value="rent">For rent (per month)</option>
              <option value="sale">For sale</option>
            </select>
          </label>
          <label>
            Property type
            <select name="propertyType" value={form.propertyType} onChange={change}>
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.icon} {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Price (INR)
          <input name="price" type="number" min="0" value={form.price} onChange={change} required />
        </label>
        <div className="row">
          <label>
            Bedrooms
            <input name="bedrooms" type="number" min="0" value={form.bedrooms} onChange={change} />
          </label>
          <label>
            Bathrooms
            <input name="bathrooms" type="number" min="0" value={form.bathrooms} onChange={change} />
          </label>
          <label>
            Area (sq ft)
            <input name="areaSqft" type="number" min="0" value={form.areaSqft} onChange={change} />
          </label>
        </div>
        <label className="check">
          <input name="furnished" type="checkbox" checked={form.furnished} onChange={change} /> Furnished
        </label>

        <div>
          <span className="field-label">Amenities</span>
          <AmenityPicker value={form.amenities} onChange={(amenities) => setForm((f) => ({ ...f, amenities }))} />
        </div>

        <label>
          Photo URL (optional)
          <input name="imageUrl" type="url" value={form.imageUrl} onChange={change} placeholder="https://…" />
        </label>
        <label>
          Address
          <input name="address" value={form.address} onChange={change} required maxLength={250} />
        </label>
        <label>
          Description
          <textarea name="description" rows="5" value={form.description} onChange={change} maxLength={4000} />
        </label>

        <fieldset>
          <legend>Location</legend>
          <MapsGate fallback={<p className="muted">Maps are off (no API key). Enter coordinates below.</p>}>
            <MapSection form={form} setForm={setForm} />
          </MapsGate>
          <div className="row">
            <label>
              Latitude
              <input name="lat" type="number" step="any" min="-90" max="90" value={form.lat} onChange={change} />
            </label>
            <label>
              Longitude
              <input name="lng" type="number" step="any" min="-180" max="180" value={form.lng} onChange={change} />
            </label>
          </div>
        </fieldset>

        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish listing'}
        </button>
      </form>
    </main>
  );
}
