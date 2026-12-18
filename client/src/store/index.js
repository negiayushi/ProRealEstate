import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import listings from './listingsSlice';

export const store = configureStore({ reducer: { auth, listings } });
