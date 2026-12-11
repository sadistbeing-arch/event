
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';

const getLocalDateTime = (date) => {
  const value = new Date(date);
  const offset = value.getTimezoneOffset() * 60000;
  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
};

const initialForm = () => {
  const start = new Date();
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return {
    name: '',
    description: '',
    quantity: '100',
    registrationStart: getLocalDateTime(start),
    registrationEnd: getLocalDateTime(end)
  };
};

const formatDate = (date) => {
  if (!date) return 'Not set';

  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
};

const TicketCategories = () => {
  const { eventId } = useParams();

  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTickets = async () => {
    try {
        const response = await api.get(`/tickets/event/${eventId}`);
      setTickets(response.data?.tickets || []);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
        'Could not load ticket categories.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [eventId]);

  const updateForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(initialForm());
    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const openEditForm = (ticket) => {
    setEditingId(ticket._id);

    setForm({
      name: ticket.name || '',
      description: ticket.description || '',
      quantity: String(ticket.quantity),
      registrationStart: getLocalDateTime(ticket.salesStart),
      registrationEnd: getLocalDateTime(ticket.salesEnd)
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (new Date(form.registrationEnd) <= new Date(form.registrationStart)) {
      setError('Registration end must be after registration start.');
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      quantity: Number(form.quantity),
      registrationStart: new Date(form.registrationStart).toISOString(),
      registrationEnd: new Date(form.registrationEnd).toISOString()
    };

    try {
      if (editingId) {
        await api.patch(`/tickets/${editingId}`, payload);
        setSuccess('Ticket category updated.');
      } else {
        await api.post(`/tickets/event/${eventId}`, payload);
        setSuccess('Ticket category created.');
      }

      closeForm();
      await fetchTickets();
    } catch (err) {
      const details = err.response?.data?.error?.details;

      setError(
        details?.map((item) => `${item.path}: ${item.message}`).join('. ') ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Could not save ticket category.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ticketId) => {
    setError('');
    setSuccess('');

    try {
      await api.delete(`/tickets/${ticketId}`);
      setTickets((current) => current.filter((ticket) => ticket._id !== ticketId));
      setSuccess('Ticket category deleted.');
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
        'Could not delete ticket category.'
      );
    }
  };

  return (
    <AppLayout title="Ticket Categories">
      <div className="page-heading">
        <div>
          <p className="eyebrow">EVENT MANAGEMENT</p>
          <h1>Ticket Categories</h1>
          <p className="muted">
            Set free ticket types, quantities and registration periods.
          </p>
        </div>

        <div className="ticket-header-actions">
          <Link to="/landing-pages" className="secondary-button link-button">
            ← Back
          </Link>
          <button className="primary-button" onClick={openCreateForm}>
            + Add Ticket
          </button>
        </div>
      </div>

      {error && <div className="page-error">{error}</div>}
      {success && <div className="page-success">{success}</div>}

      {showForm && (
        <section className="content-card ticket-form-card">
          <div className="section-heading">
            <div>
              <h2>{editingId ? 'Edit Ticket Category' : 'New Ticket Category'}</h2>
              <p className="muted">All tickets are free for this platform.</p>
            </div>
            <button className="secondary-button" type="button" onClick={closeForm}>
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field-group">
                <label>Ticket Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={updateForm}
                  placeholder="e.g. General Pass"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>

              <div className="field-group">
                <label>Quantity Available</label>
                <input
                  type="number"
                  name="quantity"
                  value={form.quantity}
                  onChange={updateForm}
                  min={1}
                  step={1}
                  required
                />
              </div>

              <div className="field-group full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  placeholder="Describe who this ticket is for..."
                  maxLength={500}
                  rows={3}
                />
              </div>

              <div className="field-group">
                <label>Registration Opens</label>
                <input
                  type="datetime-local"
                  name="registrationStart"
                  value={form.registrationStart}
                  onChange={updateForm}
                  required
                />
              </div>

              <div className="field-group">
                <label>Registration Closes</label>
                <input
                  type="datetime-local"
                  name="registrationEnd"
                  value={form.registrationEnd}
                  onChange={updateForm}
                  required
                />
              </div>
            </div>

            <div className="ticket-form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Ticket'
                    : 'Create Ticket'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="ticket-summary-grid">
        <div className="stat-card">
          <p>Ticket Categories</p>
          <h2>{tickets.length}</h2>
          <span>Created for this event</span>
        </div>

        <div className="stat-card">
          <p>Total Capacity</p>
          <h2>{tickets.reduce((sum, ticket) => sum + ticket.quantity, 0)}</h2>
          <span>Free registrations available</span>
        </div>

        <div className="stat-card">
          <p>Tickets Sold</p>
          <h2>{tickets.reduce((sum, ticket) => sum + ticket.sold, 0)}</h2>
          <span>Registered participants</span>
        </div>

        <div className="stat-card">
          <p>Remaining Seats</p>
          <h2>
            {tickets.reduce(
              (sum, ticket) => sum + Math.max(0, ticket.quantity - ticket.sold),
              0
            )}
          </h2>
          <span>Available capacity</span>
        </div>
      </section>

      <section className="content-card ticket-list-card">
        <div className="section-heading">
          <div>
            <h2>Your Ticket Categories</h2>
            <p className="muted">Manage ticket types and registration capacity.</p>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading ticket categories...</div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-symbol">▤</div>
            <h3>No ticket categories yet</h3>
            <p className="muted">Add your first free ticket category.</p>
            <button className="primary-button" onClick={openCreateForm}>
              Add Ticket Category
            </button>
          </div>
        ) : (
          <div className="ticket-list">
            {tickets.map((ticket) => {
              const remaining = Math.max(0, ticket.quantity - ticket.sold);

              return (
                <article className="ticket-item" key={ticket._id}>
                  <div className="ticket-item-main">
                    <div className="ticket-icon">▤</div>
                    <div>
                      <h3>{ticket.name}</h3>
                      <p className="muted">
                        {ticket.description || 'No description provided'}
                      </p>
                      <span className="ticket-free-label">FREE</span>
                    </div>
                  </div>

                  <div className="ticket-capacity">
                    <strong>{remaining} / {ticket.quantity}</strong>
                    <span>Seats remaining</span>
                    <div className="capacity-track">
                      <div
                        className="capacity-fill"
                        style={{
                          width: `${ticket.quantity ? (ticket.sold / ticket.quantity) * 100 : 0}%`
                        }}
                      />
                    </div>
                  </div>

                  <div className="ticket-dates">
                    <span>Opens: {formatDate(ticket.salesStart)}</span>
                    <span>Closes: {formatDate(ticket.salesEnd)}</span>
                  </div>

                  <div className="ticket-actions">
                    <button
                      className="secondary-button"
                      onClick={() => openEditForm(ticket)}
                    >
                      Edit
                    </button>
                    <button
                      className="secondary-button"
                      onClick={() => handleDelete(ticket._id)}
                      disabled={ticket.sold > 0}
                      title={ticket.sold > 0 ? 'Cannot delete a ticket with registrations' : 'Delete ticket'}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </AppLayout>
  );
};

export default TicketCategories;
