import { createSlice } from '@reduxjs/toolkit';

const KEY = 'pro-realestate-ui';
const THEMES = ['rose', 'lavender', 'peach'];
const VIEWS = ['grid', 'list', 'map'];
export const MAX_COMPARE = 3;
const MAX_RECENT = 8;
const DEFAULTS = { theme: 'rose', mode: 'light', view: 'grid', compare: [], recent: [] };

const ids = (v, max) =>
  Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && /^[a-f\d]{24}$/i.test(x)))].slice(0, max) : [];

// Remember the visitor's look, compare list and recently viewed homes between visits.
// Storage can be blocked, so never let it throw.
function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      theme: THEMES.includes(v.theme) ? v.theme : DEFAULTS.theme,
      mode: v.mode === 'dark' ? 'dark' : 'light',
      view: VIEWS.includes(v.view) ? v.view : DEFAULTS.view,
      compare: ids(v.compare, MAX_COMPARE),
      recent: ids(v.recent, MAX_RECENT),
    };
  } catch {
    return DEFAULTS;
  }
}

export function saveUi(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: load(),
  reducers: {
    setTheme(state, action) {
      if (THEMES.includes(action.payload)) state.theme = action.payload;
    },
    toggleMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark';
    },
    setView(state, action) {
      if (VIEWS.includes(action.payload)) state.view = action.payload;
    },
    // Add to or remove from the compare list (up to 3 homes).
    toggleCompare(state, action) {
      const id = action.payload;
      if (state.compare.includes(id)) state.compare = state.compare.filter((x) => x !== id);
      else if (state.compare.length < MAX_COMPARE) state.compare.push(id);
    },
    clearCompare(state) {
      state.compare = [];
    },
    // Most recent first, no duplicates.
    addRecent(state, action) {
      state.recent = [action.payload, ...state.recent.filter((x) => x !== action.payload)].slice(0, MAX_RECENT);
    },
  },
});

export const { setTheme, toggleMode, setView, toggleCompare, clearCompare, addRecent } = uiSlice.actions;
export default uiSlice.reducer;
