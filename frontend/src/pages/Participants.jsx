
import { Fragment, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import api from '../api/axios';

function escapeCsv(value) {
  let text = String(value ?? '');

  if (/^[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(registrations) {
  const rows = [
    ['Registration ID', 'Participant', 'Email', 'Ticket', 'Registration Date', 'Answers'],
    ...registrations.map((registration) => {
      const answers = registration.answers instanceof Map
        ? Object.fromEntries(registration.answers)
        : registration.answers || {};

      const name = answers.fullName ||
        Object.entries(answers).find(([key]) => /name/i.test(key))?.[1] ||
        '';

      const email = answers.email ||
        Object.entries(answers).find(([key]) => /email/i.test(key))?.[1] ||
        '';

      return [
        registration._id,
        name,
        email,
        registration.ticket?.name || '',
        new Date(registration.createdAt).toLocaleString(),
        JSON.stringify(answers),
      ];
    }),
  ];

  const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'participants.csv';
  link.click();

  URL.revokeObjectURL(url);
}

function getParticipant(registration) {
  const answers = registration.answers || {};
  const entries = answers instanceof Map
    ? [...answers.entries()]
    : Object.entries(answers);

  const name = answers.fullName ||
    entries.find(([key]) => /name/i.test(key))?.[1] ||
    'Unnamed participant';

  const email = answers.email ||
    entries.find(([key]) => /email/i.test(key))?.[1] ||
    'No email provided';

  return { name, email, entries };
}

export default function Participants() {
  const { eventId } = useParams();

  const [registrations, setRegistrations] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [ticketCategoryId, setTicketCategoryId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTickets = async () => {
      try {
        const response = await api.get(`/tickets/event/${eventId}`);
        setTickets(response.data.tickets || []);
      } catch {
        setTickets([]);
      }
    };

    loadTickets();
  }, [eventId]);

  useEffect(() => {
    const loadRegistrations = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(
          `/registrations/event/${eventId}`,
          {
            params: {
              page,
              limit: 20,
              search: search || undefined,
              ticketCategoryId: ticketCategoryId || undefined,
              startDate: startDate || undefined,
              endDate: endDate || undefined,
            },
          }
        );

        setRegistrations(response.data.registrations || []);
        setPagination(response.data.pagination || {
          page: 1,
          pages: 1,
          total: 0,
        });
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
          'Could not load participants.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadRegistrations();
  }, [eventId, page, search, ticketCategoryId, startDate, endDate]);

  const applyFilters = () => {
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleExport = async () => {
    setExporting(true);
    setError('');

    try {
      const allRegistrations = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const response = await api.get(
          `/registrations/event/${eventId}`,
          {
            params: {
              page: currentPage,
              limit: 100,
              search: search || undefined,
              ticketCategoryId: ticketCategoryId || undefined,
              startDate: startDate || undefined,
              endDate: endDate || undefined,
            },
          }
        );

        allRegistrations.push(...(response.data.registrations || []));
        totalPages = response.data.pagination?.pages || 1;
        currentPage += 1;
      } while (currentPage <= totalPages);

      downloadCsv(allRegistrations);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
        'Could not export participants.'
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <AppLayout title="Participants">
      <main className="participants-page">
        <div className="participants-header">
          <div>
            <p className="eyebrow">EVENT MANAGEMENT</p>
            <h1>Participants</h1>
            <p>View and manage event registrations.</p>
          </div>

          <button
            className="primary-button"
            onClick={handleExport}
            disabled={exporting || pagination.total === 0}
          >
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>

        <div className="participants-summary">
          <span>Total registrations</span>
          <strong>{pagination.total}</strong>
        </div>

        <section className="participants-filters">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') applyFilters();
            }}
            placeholder="Search name or email"
          />

          <select
            value={ticketCategoryId}
            onChange={(e) => {
              setTicketCategoryId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All ticket categories</option>
            {tickets.map((ticket) => (
              <option key={ticket._id} value={ticket._id}>
                {ticket.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
          />

          <button className="secondary-button" onClick={applyFilters}>
            Search
          </button>
        </section>

        {error && <div className="form-error">{error}</div>}

        <section className="participants-table-wrap">
          {loading ? (
            <p className="participants-empty">Loading participants...</p>
          ) : registrations.length === 0 ? (
            <p className="participants-empty">No registrations found.</p>
          ) : (
            <table className="participants-table">
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Email</th>
                  <th>Ticket</th>
                  <th>Registered</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {registrations.map((registration) => {
                  const participant = getParticipant(registration);

                  return (
                    <Fragment key={registration._id}>
                      <tr>
                        <td>{participant.name}</td>
                        <td>{participant.email}</td>
                        <td>{registration.ticket?.name || '—'}</td>
                        <td>
                          {new Date(registration.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="text-button"
                            onClick={() =>
                              setExpandedId(
                                expandedId === registration._id
                                  ? ''
                                  : registration._id
                              )
                            }
                          >
                            {expandedId === registration._id ? 'Hide' : 'View'}
                          </button>
                        </td>
                      </tr>

                      {expandedId === registration._id && (
                        <tr>
                          <td colSpan="5">
                            <div className="participant-details">
                              <strong>Registration details</strong>

                              {participant.entries.map(([key, value]) => (
                                <div key={key} className="participant-answer">
                                  <span>{key}</span>
                                  <span>
                                    {Array.isArray(value)
                                      ? value.join(', ')
                                      : String(value ?? '—')}
                                  </span>
                                </div>
                              ))}

                              <div className="participant-answer">
                                <span>Registration ID</span>
                                <span>{registration._id}</span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <div className="participants-pagination">
          <span>
            Page {pagination.page || page} of {pagination.pages || 1}
          </span>

          <div>
            <button
              className="secondary-button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <button
              className="secondary-button"
              disabled={page >= pagination.pages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
