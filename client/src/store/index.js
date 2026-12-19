import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import listings from './listingsSlice';
import ui, { saveUi } from './uiSlice';

export const store = configureStore({ reducer: { auth, listings, ui } });

store.subscribe(() => saveUi(store.getState().ui));
