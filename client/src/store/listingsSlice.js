import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../api';

export const DEFAULT_FILTERS = {
  listingType: '',
  propertyType: '',
  amenities: [],
  furnished: '',
  minPrice: '',
  maxPrice: '',
  sort: 'newest',
  lat: null,
  lng: null,
  radiusKm: 10,
  locationLabel: '',
};

const FILTER_KEYS = ['listingType', 'propertyType', 'furnished', 'minPrice', 'maxPrice'];

function filterParams(f) {
  const p = {};
  FILTER_KEYS.forEach((k) => {
    if (f[k] !== '' && f[k] != null) p[k] = f[k];
  });
  if (f.amenities?.length) p.amenities = f.amenities.join(',');
  if (f.lat != null && f.lng != null) {
    p.lat = f.lat;
    p.lng = f.lng;
    p.radiusKm = f.radiusKm;
  }
  return p;
}

// Runs the search twice with the same filters: a paginated list for the cards and a
// GeoJSON FeatureCollection for the map.
export const searchListings = createAsyncThunk(
  'listings/search',
  async (page = 1, { getState, rejectWithValue }) => {
    try {
      const f = getState().listings.filters;
      const params = filterParams(f);
      const [list, geo] = await Promise.all([
        api.get('/listings', { params: { ...params, sort: f.sort, page, limit: 12 } }),
        api.get('/listings/geojson', { params }),
      ]);
      return { ...list.data, geojson: geo.data };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  }
);

export const fetchListing = createAsyncThunk('listings/fetchOne', async (id, { rejectWithValue }) => {
  try {
    return (await api.get(`/listings/${id}`)).data.listing;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const fetchMine = createAsyncThunk('listings/fetchMine', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/listings/mine')).data.listings;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const fetchFavorites = createAsyncThunk('listings/fetchFavorites', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/listings/favorites')).data.listings;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const fetchInquiries = createAsyncThunk('listings/fetchInquiries', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/listings/inquiries/received')).data.inquiries;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const saveListing = createAsyncThunk('listings/save', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = id ? await api.put(`/listings/${id}`, data) : await api.post('/listings', data);
    return res.data.listing;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const removeListing = createAsyncThunk('listings/remove', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/listings/${id}`);
    return id;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const sendInquiry = createAsyncThunk('listings/contact', async ({ id, message }, { rejectWithValue }) => {
  try {
    await api.post(`/listings/${id}/contact`, { message });
    return true;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

const listingsSlice = createSlice({
  name: 'listings',
  initialState: {
    items: [],
    total: 0,
    page: 1,
    pages: 1,
    geojson: { type: 'FeatureCollection', features: [] },
    filters: DEFAULT_FILTERS,
    status: 'idle',
    error: null,
    current: null,
    mine: [],
    favorites: [],
    inquiries: [],
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = DEFAULT_FILTERS;
    },
    clearCurrent(state) {
      state.current = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(searchListings.pending, (s) => {
      s.status = 'loading';
      s.error = null;
    });
    b.addCase(searchListings.fulfilled, (s, a) => {
      s.status = 'idle';
      s.items = a.payload.listings;
      s.total = a.payload.total;
      s.page = a.payload.page;
      s.pages = a.payload.pages;
      s.geojson = a.payload.geojson;
    });
    b.addCase(searchListings.rejected, (s, a) => {
      s.status = 'idle';
      s.error = a.payload || 'Search failed';
    });
    b.addCase(fetchListing.pending, (s) => {
      s.current = null;
      s.error = null;
    });
    b.addCase(fetchListing.fulfilled, (s, a) => {
      s.current = a.payload;
    });
    b.addCase(fetchListing.rejected, (s, a) => {
      s.error = a.payload || 'Listing not found';
    });
    b.addCase(fetchMine.fulfilled, (s, a) => {
      s.mine = a.payload;
    });
    b.addCase(fetchFavorites.fulfilled, (s, a) => {
      s.favorites = a.payload;
    });
    b.addCase(fetchInquiries.fulfilled, (s, a) => {
      s.inquiries = a.payload;
    });
    b.addCase(removeListing.fulfilled, (s, a) => {
      s.mine = s.mine.filter((l) => l._id !== a.payload);
    });
  },
});

export const { setFilters, resetFilters, clearCurrent } = listingsSlice.actions;
export default listingsSlice.reducer;
