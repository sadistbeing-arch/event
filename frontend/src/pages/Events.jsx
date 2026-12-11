
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const Events = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState('');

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

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        event.name.toLowerCase().includes(search.toLowerCase()) ||
        event.category.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filter === 'all' || event.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [events, search, filter]);

  const handlePublish = async (event) => {
  setActionLoading(event._id);
  setError('');

  const action = event.status === 'published' ? 'unpublish' : 'publish';

  try {
    const response = await api.patch(`/events/${event._id}/${action}`);

    setEvents((current) =>
      current.map((item) =>
        item._id === event._id ? response.data.event : item
      )
    );
  } catch (err) {
    setError(
      err.response?.data?.error?.message ||
      'Could not update event publishing status.'
    );
  } finally {
    setActionLoading('');
  }
};

  return (
    <AppLayout title="Events">
      <section className="page-heading">
        <div>
          <p className="eyebrow">EVENT MANAGEMENT</p>
          <h1>Your Events</h1>
          <p className="muted">Create, view and manage your events.</p>
        </div>

        <Link to="/events/new" className="primary-button link-button">
          + Create Event
        </Link>
      </section>

      {error && <p className="page-error">{error}</p>}

      <section className="content-card events-card">
        <div className="events-toolbar">
          <input
            className="search-input"
            type="search"
            placeholder="Search events by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Events</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-symbol">▦</div>
            <h3>{events.length === 0 ? 'No events created yet' : 'No matching events'}</h3>
            <p className="muted">
              {events.length === 0
                ? 'Create your first event to start managing registrations.'
                : 'Try changing your search or filter.'}
            </p>

            {events.length === 0 && (
              <Link to="/events/new" className="primary-button link-button">
                Create Your First Event
              </Link>
            )}
          </div>
        ) : (
          <div className="events-table-wrap">
            <table className="events-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Mode</th>
                  <th>Status</th>
                    <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvents.map((event) => (
                  <tr key={event._id}>
                    <td>
                      <strong>{event.name}</strong>
                      <span className="table-subtitle">
                        {event.startTime} – {event.endTime}
                      </span>
                    </td>
                    <td>{formatDate(event.date)}</td>
                    <td>{event.category}</td>
                    <td>{event.mode}</td>
                    <td>
                      <span className={`status-pill ${event.status}`}>
                        {event.status}
                      </span>
                    </td>
                    <td>
                    <div className="event-table-actions">
                        <button
                        className="secondary-button"
                        disabled={actionLoading === event._id}
                        onClick={() => handlePublish(event)}
                        >
                        {actionLoading === event._id
                            ? 'Updating...'
                            : event.status === 'published'
                            ? 'Unpublish'
                            : 'Publish'}
                        </button>

                        {event.status === 'published' && event.slug && (
                        <Link
                            to={`/event/${event.slug}`}
                            className="text-link"
                            target="_blank"
                        >
                            View Page ↗
                        </Link>
                        )}
                    </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppLayout>
  );
};

export default Events;
