
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';

const LandingPages = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        setEvents(response.data?.events || []);
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Could not load events.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <AppLayout title="Landing Pages">
      <section className="page-heading">
        <div>
          <p className="eyebrow">PAGE MANAGEMENT</p>
          <h1>Landing Pages</h1>
          <p className="muted">Design and customize your public event pages.</p>
        </div>
      </section>

      {error && <p className="page-error">{error}</p>}

      {loading ? (
        <div className="content-card empty-state">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="content-card empty-state">
          <div className="empty-symbol">▦</div>
          <h3>No events available</h3>
          <p className="muted">Create an event before building its landing page.</p>
          <Link to="/events/new" className="primary-button link-button">
            Create Event
          </Link>
        </div>
      ) : (
       <div className="landing-event-grid">
  {events.map((event) => (
    <article className="content-card landing-event-card" key={event._id}>
      <div className="landing-event-icon">▦</div>

      <div className="landing-event-details">
        <h2>{event.name}</h2>
        <p className="muted">{event.category}</p>
        <span className={`status-pill ${event.status}`}>
          {event.status}
        </span>
      </div>

      <div className="landing-event-actions">
        <Link
          to={`/events/${event._id}/landing-page`}
          className="secondary-button link-button"
        >
          Build Page
        </Link>

        <Link
          to={`/events/${event._id}/registration-form`}
          className="primary-button link-button"
        >
          Build Form →
        </Link>

        <Link
            to={`/events/${event._id}/tickets`}
            className="secondary-button link-button"
            >
            Manage Tickets
        </Link>

        <Link to={`/events/${event._id}/participants`}>
            Participants
        </Link>

      </div>
    </article>
  ))}
</div>
      )}
    </AppLayout>
  );
};

export default LandingPages;
