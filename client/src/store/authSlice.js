import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { errMsg } from '../api';

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    return (await api.get('/auth/me')).data.user;
  } catch {
    return rejectWithValue(null); // not logged in is a normal state, not an error
  }
});

export const login = createAsyncThunk('auth/login', async (body, { rejectWithValue }) => {
  try {
    return (await api.post('/auth/login', body)).data.user;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const register = createAsyncThunk('auth/register', async (body, { rejectWithValue }) => {
  try {
    return (await api.post('/auth/register', body)).data.user;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

export const logout = createAsyncThunk('auth/logout', async () => {
  await api.post('/auth/logout');
});

// Heart button: save the listing if it isn't saved yet, otherwise remove it.
export const toggleFavorite = createAsyncThunk('auth/toggleFavorite', async (id, { getState, rejectWithValue }) => {
  try {
    const saved = (getState().auth.user?.favorites ?? []).includes(id);
    const res = saved ? await api.delete(`/listings/${id}/favorite`) : await api.post(`/listings/${id}/favorite`);
    return res.data.favorites;
  } catch (e) {
    return rejectWithValue(errMsg(e));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, checked: false, status: 'idle', error: null },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchMe.fulfilled, (s, a) => {
      s.user = a.payload;
      s.checked = true;
    });
    b.addCase(fetchMe.rejected, (s) => {
      s.user = null;
      s.checked = true;
    });
    [login, register].forEach((thunk) => {
      b.addCase(thunk.pending, (s) => {
        s.status = 'loading';
        s.error = null;
      });
      b.addCase(thunk.fulfilled, (s, a) => {
        s.status = 'idle';
        s.user = a.payload;
      });
      b.addCase(thunk.rejected, (s, a) => {
        s.status = 'idle';
        s.error = a.payload || 'Something went wrong';
      });
    });
    b.addCase(logout.fulfilled, (s) => {
      s.user = null;
    });
    b.addCase(toggleFavorite.fulfilled, (s, a) => {
      if (s.user) s.user.favorites = a.payload;
    });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
