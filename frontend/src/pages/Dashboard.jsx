
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const Dashboard = () => {
  const { organization } = useAuth();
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

  const published = events.filter((event) => event.status === 'published').length;
  const drafts = events.filter((event) => event.status === 'draft').length;
    const upcomingEvents = events
    .filter((event) => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date));
    const upcoming = upcomingEvents.slice(0, 4);

  return (
    <AppLayout title="Dashboard">
      <section className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Welcome back, {organization?.name || 'there'}.</h1>
          <p className="muted">Here's what's happening with your events.</p>
        </div>

        <Link to="/events/new" className="primary-button link-button">
          + Create Event
        </Link>
      </section>

      {error && <p className="page-error">{error}</p>}

      <section className="stats-grid">
        <div className="stat-card">
          <p>Total Events</p>
          <h2>{loading ? '—' : events.length}</h2>
          <span>Created by your organization</span>
        </div>

        <div className="stat-card">
          <p>Published Events</p>
          <h2>{loading ? '—' : published}</h2>
          <span>Currently published</span>
        </div>

        <div className="stat-card">
          <p>Draft Events</p>
          <h2>{loading ? '—' : drafts}</h2>
          <span>Not yet published</span>
        </div>

        <div className="stat-card">
          <p>Upcoming Events</p>
          <h2>{loading ? '—' : upcomingEvents.length}</h2>
          <span>Scheduled for the future</span>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="content-card upcoming-card">
          <div className="section-heading">
            <div>
              <h2>Upcoming Events</h2>
              <p className="muted">Your next scheduled events</p>
            </div>
            <Link to="/events" className="text-link">View All →</Link>
          </div>

          {loading ? (
            <div className="empty-state">Loading events...</div>
          ) : upcoming.length === 0 ? (
            <div className="empty-state">
              <div className="empty-symbol">▦</div>
              <h3>No upcoming events</h3>
              <p className="muted">Create your first event to get started.</p>
              <Link to="/events/new" className="primary-button link-button">
                Create Event
              </Link>
            </div>
          ) : (
            <div className="event-list">
              {upcoming.map((event) => (
                <div className="event-row" key={event._id}>
                  <div className="event-date-icon">▦</div>
                  <div className="event-row-info">
                    <strong>{event.name}</strong>
                    <span>{formatDate(event.date)} · {event.startTime}</span>
                  </div>
                  <span className={`status-pill ${event.status}`}>
                    {event.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="content-card quick-actions">
          <h2>Quick Actions</h2>
          <Link to="/events/new" className="action-link">
            <span className="action-symbol">＋</span>
            <span>
              <strong>Create New Event</strong>
              <small>Set up a new event</small>
            </span>
            <span>›</span>
          </Link>

          <Link to="/events" className="action-link">
            <span className="action-symbol">▦</span>
            <span>
              <strong>View All Events</strong>
              <small>Manage your events</small>
            </span>
            <span>›</span>
          </Link>
        </div>
      </section>

      <section className="content-card activity-card">
        <h2>Recent Activity</h2>
        <div className="activity-empty">
          <span>◷</span>
          <div>
            <strong>No recent activity yet</strong>
            <p className="muted">Your activity will appear here as you manage events.</p>
          </div>
        </div>
      </section>
    </AppLayout>
  );
};

export default Dashboard;
