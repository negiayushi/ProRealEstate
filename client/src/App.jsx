import { useEffect, useLayoutEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/authSlice';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import AuthPage from './pages/AuthPage';
import ListingDetail from './pages/ListingDetail';
import ListingForm from './pages/ListingForm';
import MyListings from './pages/MyListings';
import Saved from './pages/Saved';
import Compare from './pages/Compare';
import CompareBar from './components/CompareBar';

export default function App() {
  const dispatch = useDispatch();
  const { theme, mode } = useSelector((s) => s.ui);

  // Restore the session from the httpOnly cookie on first load.
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  // Apply the chosen theme to <html> before children read the CSS colours (e.g. the map pins).
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.mode = mode;
  }, [theme, mode]);

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/listings/new" element={<ProtectedRoute><ListingForm /></ProtectedRoute>} />
        <Route path="/listings/:id/edit" element={<ProtectedRoute><ListingForm /></ProtectedRoute>} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/my-listings" element={<ProtectedRoute><MyListings /></ProtectedRoute>} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/saved" element={<ProtectedRoute><Saved /></ProtectedRoute>} />
        <Route path="*" element={<main className="page"><h1>Page not found</h1></main>} />
      </Routes>
      <CompareBar />
    </>
  );
}
