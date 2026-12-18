import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, register, clearAuthError } from '../store/authSlice';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [mode, dispatch]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const action = isRegister ? register(form) : login({ email: form.email, password: form.password });
    const result = await dispatch(action);
    if (result.meta.requestStatus === 'fulfilled') navigate(location.state?.from || '/', { replace: true });
  };

  return (
    <main className="page narrow">
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
      <form className="form" onSubmit={submit}>
        {isRegister && (
          <label>
            Name
            <input name="name" value={form.name} onChange={change} required autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            required
            minLength={isRegister ? 8 : undefined}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>
        {isRegister && (
          <label>
            Phone (optional)
            <input name="phone" value={form.phone} onChange={change} autoComplete="tel" />
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={status === 'loading'}>
          {status === 'loading' ? 'Please wait…' : isRegister ? 'Sign up' : 'Log in'}
        </button>
      </form>
      <p className="muted">
        {isRegister ? (
          <>
            Already have an account? <Link to="/login">Log in</Link>
          </>
        ) : (
          <>
            New here? <Link to="/register">Create an account</Link>
          </>
        )}
      </p>
    </main>
  );
}
