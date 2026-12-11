
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-brand">EVENTHUB</div>

        <div className="auth-content">
          <p className="eyebrow">WELCOME BACK</p>
          <h1>Sign in to your account</h1>
          <p className="muted">Manage your events, registrations and attendees.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <label>Email address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />

            {error && <p className="form-error">{error}</p>}

            <button className="primary-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Create one</Link>
          </p>
        </div>

        <p className="auth-footer">© 2026 EventHub. All rights reserved.</p>
      </section>

      <section className="auth-visual">
        <div>
          <p className="eyebrow">YOUR EVENTS. YOUR WAY.</p>
          <h2>Bring people together. Create experiences.</h2>
          <p className="muted">
            One place to create events, manage registrations and grow your community.
          </p>
        </div>
      </section>
    </main>
  );
};

export default Login;
