
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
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
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.error?.details
            ?.map((item) => item.message)
            .join('. ') ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Could not create your account.'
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
          <p className="eyebrow">GET STARTED</p>
          <h1>Create your account</h1>
          <p className="muted">Set up your organization and start hosting events.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <label>Organization name</label>
            <input
              name="name"
              placeholder="Your organization"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label>Email address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label>Phone number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Your phone number (should be 10 Digits)"
              value={form.phone}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <input
                type="password"
                name="password"
                placeholder="Create a password of at-least 8 digits"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                pattern="(?=.*\d).{8,}"
                title="Password must be at least 8 characters and contain a number"
                required
            />
            <p className="muted">At least 8 characters, including one number.</p>

            {error && <p className="form-error">{error}</p>}

            <button className="primary-button" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>

        <p className="auth-footer">© 2026 EventHub. All rights reserved.</p>
      </section>

      <section className="auth-visual">
        <div>
          <p className="eyebrow">START SOMETHING GREAT</p>
          <h2>Your next successful event starts here.</h2>
          <p className="muted">
            Build event pages, manage tickets and connect with your audience.
          </p>
        </div>
      </section>
    </main>
  );
};

export default Signup;
