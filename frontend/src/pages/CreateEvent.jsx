
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';

const CreateEvent = () => {
  const { organization } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    date: '',
    startTime: '',
    endTime: '',
    venue: '',
    mode: 'offline',
    organizerName: '',
    contactEmail: '',
    contactPhone: '',
    bannerUrl: '',
    logoUrl: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm((current) => ({
      ...current,
      organizerName: organization?.name || current.organizerName,
      contactEmail: organization?.email || current.contactEmail,
      contactPhone: organization?.phone || current.contactPhone
    }));
  }, [organization]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/events', form);
      navigate('/events');
    } catch (err) {
      const details = err.response?.data?.error?.details;

      setError(
        details?.map((item) => `${item.path}: ${item.message}`).join('. ') ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Could not create the event.'
      );
    } finally {
      setLoading(false);
    }
  };

  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const minimumDate = today.toISOString().slice(0, 10);

  return (
    <AppLayout title="Create Event">
      <section className="page-heading">
        <div>
          <p className="eyebrow">EVENT MANAGEMENT</p>
          <h1>Create New Event</h1>
          <p className="muted">Add the details of your upcoming event.</p>
        </div>

        <Link to="/events" className="secondary-button link-button">
          ← Back to Events
        </Link>
      </section>

      <form onSubmit={handleSubmit} className="event-form">
        {error && <div className="page-error">{error}</div>}

        <section className="content-card form-section">
          <div className="form-section-heading">
            <h2>Basic Details</h2>
            <p className="muted">Tell people what your event is about.</p>
          </div>

          <div className="form-grid">
            <div className="field-group full-width">
              <label>Event Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter event name"
                minLength={3}
                maxLength={120}
                required
              />
            </div>

            <div className="field-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your event..."
                minLength={10}
                maxLength={5000}
                rows={5}
                required
              />
            </div>

            <div className="field-group">
              <label>Category</label>
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Technology, Workshop, Music"
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div className="field-group">
              <label>Event Mode</label>
              <select name="mode" value={form.mode} onChange={handleChange}>
                <option value="offline">Offline</option>
                <option value="online">Online</option>
              </select>
            </div>

            <div className="field-group">
              <label>Event Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                min={minimumDate}
                required
              />
            </div>

            <div className="field-group">
              <label>Venue / Online Location</label>
              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder={form.mode === 'online' ? 'Meeting platform or link' : 'Event venue or address'}
                maxLength={250}
              />
            </div>

            <div className="field-group">
              <label>Start Time</label>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field-group">
              <label>End Time</label>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        <section className="content-card form-section">
          <div className="form-section-heading">
            <h2>Organizer Details</h2>
            <p className="muted">How participants can contact the organizer.</p>
          </div>

          <div className="form-grid">
            <div className="field-group">
              <label>Organizer Name</label>
              <input
                name="organizerName"
                value={form.organizerName}
                onChange={handleChange}
                placeholder="Organizer or organization name"
                minLength={2}
                maxLength={100}
                required
              />
            </div>

            <div className="field-group">
              <label>Contact Email</label>
              <input
                type="email"
                name="contactEmail"
                value={form.contactEmail}
                onChange={handleChange}
                placeholder="contact@example.com"
                required
              />
            </div>

            <div className="field-group">
              <label>Contact Phone</label>
              <input
                    type="tel"
                    name="contactPhone"
                    value={form.contactPhone}
                    onChange={handleChange}
                    placeholder="Enter 10-digit contact number"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    inputMode="numeric"
                    title="Contact number must be exactly 10 digits"
                    required
                />
            </div>
          </div>
        </section>

        <section className="content-card form-section">
          <div className="form-section-heading">
            <h2>Event Media</h2>
            <p className="muted">Add image links for your event branding.</p>
          </div>

          <div className="form-grid">
            <div className="field-group full-width">
              <label>Event Banner URL <span className="optional-label">Optional</span></label>
              <input
                type="url"
                name="bannerUrl"
                value={form.bannerUrl}
                onChange={handleChange}
                placeholder="https://example.com/banner.jpg"
              />
            </div>

            <div className="field-group full-width">
              <label>Event Logo URL <span className="optional-label">Optional</span></label>
              <input
                type="url"
                name="logoUrl"
                value={form.logoUrl}
                onChange={handleChange}
                placeholder="https://example.com/logo.png"
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <Link to="/events" className="secondary-button link-button">
            Cancel
          </Link>

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
        </div>
      </form>
    </AppLayout>
  );
};

export default CreateEvent;
