
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const getSectionContent = (content) => {
  if (typeof content === 'string') return content;
  return content?.text || '';
};

const PublicEventPage = () => {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [page, setPage] = useState(null);
  const [form, setForm] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState('');
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/public/events/${slug}`);
        const data = response.data;

        setEvent(data.event);
        setPage(data.page);
        setForm(data.form);
        setTickets(data.tickets || []);

        const firstAvailable = data.tickets?.find(
          (ticket) => ticket.registrationOpen
        );

        setSelectedTicket(firstAvailable?._id || '');
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
          'This event could not be found.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [slug]);

  const updateAnswer = (name, value) => {
    setAnswers((current) => ({
      ...current,
      [name]: value
    }));
  };

  const updateCheckboxAnswer = (name, option, checked) => {
    setAnswers((current) => {
      const existing = current[name] || [];

      return {
        ...current,
        [name]: checked
          ? [...existing, option]
          : existing.filter((item) => item !== option)
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedTicket) {
      setError('Please select an available ticket category.');
      return;
    }

    for (const field of form?.fields || []) {
      const value = answers[field.name];

      const empty =
        value === undefined ||
        value === null ||
        value === '' ||
        (Array.isArray(value) && value.length === 0);

      if (field.required && empty) {
        setError(`${field.label} is required.`);
        return;
      }
    }

    setSubmitting(true);

    try {
      const response = await api.post(`/public/events/${slug}/register`, {
        ticketCategoryId: selectedTicket,
        answers
      });

      setRegistration(response.data.registration);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const details = err.response?.data?.error?.details;

      setError(
        details?.map((item) => item.message).join('. ') ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="public-page">
        <div className="public-loading">Loading event...</div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="public-page">
        <div className="public-error-card">
          <h1>Event unavailable</h1>
          <p>{error || 'This event may have been unpublished.'}</p>
        </div>
      </main>
    );
  }

  if (registration) {
    return (
      <main className="public-page">
        <div className="registration-success">
          <div className="success-symbol">✓</div>
          <p className="eyebrow">REGISTRATION CONFIRMED</p>
          <h1>You're registered!</h1>
          <p className="muted">
            Your registration for {event.name} has been received.
          </p>
          <div className="confirmation-number">
            <span>Registration ID</span>
            <strong>{registration._id}</strong>
          </div>
          <p className="muted">
            Keep this registration ID for your records.
          </p>
        </div>
      </main>
    );
  }

  const activeSections = (page?.sections || [])
    .slice()
    .sort((a, b) => a.order - b.order);

  return (
    <main className="public-page">
      <header className="public-nav">
        <strong>EVENTHUB</strong>
        <a href="#registration">Register</a>
      </header>

      <section
        className={`public-hero ${page?.bannerUrl ? 'has-banner' : ''}`}
        style={
          page?.bannerUrl
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.88), rgba(0,0,0,.45)), url("${page.bannerUrl}")`
              }
            : {}
        }
      >
        <div className="public-hero-content">
          <p className="eyebrow">YOU'RE INVITED</p>
          <h1>{page?.heading || event.name}</h1>
          <p>{page?.description || event.description}</p>

          <div className="public-event-meta">
            <span>▦ {formatDate(event.date)}</span>
            <span>◷ {event.startTime} – {event.endTime}</span>
            <span>⌖ {event.mode === 'online' ? 'Online Event' : event.venue}</span>
          </div>

          <a href="#registration" className="primary-button link-button">
            Register Now
          </a>
        </div>
      </section>

      <div className="public-content">
        <div className="public-details">
          {activeSections.map((section) => (
            <section className="public-section" key={section._id || section.type}>
              {section.imageUrl && (
                <img
                  src={section.imageUrl}
                  alt={section.title}
                  className="public-section-image"
                />
              )}

              <p className="eyebrow">{section.type.toUpperCase()}</p>
              <h2>{section.title}</h2>
              <p>{getSectionContent(section.content)}</p>
            </section>
          ))}
        </div>

        <section className="public-registration" id="registration">
          <div className="registration-heading">
            <p className="eyebrow">JOIN THE EVENT</p>
            <h2>{form?.title || 'Register for this event'}</h2>
            <p className="muted">
              Complete the form below to reserve your free ticket.
            </p>
          </div>

          {error && <div className="page-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="public-ticket-options">
              <h3>Select Ticket Category</h3>

              {tickets.length === 0 ? (
                <p className="muted">No ticket categories are available.</p>
              ) : (
                tickets.map((ticket) => (
                  <label
                    className={`public-ticket-option ${selectedTicket === ticket._id ? 'selected' : ''}`}
                    key={ticket._id}
                  >
                    <input
                      type="radio"
                      name="ticketCategory"
                      value={ticket._id}
                      disabled={!ticket.registrationOpen}
                      checked={selectedTicket === ticket._id}
                      onChange={() => setSelectedTicket(ticket._id)}
                    />

                    <span className="ticket-option-info">
                      <strong>{ticket.name}</strong>
                      <small>
                        {ticket.remaining} seats remaining
                      </small>
                      {ticket.description && <small>{ticket.description}</small>}
                    </span>

                    <strong className="ticket-option-price">FREE</strong>
                  </label>
                ))
              )}
            </div>

            <div className="public-dynamic-fields">
              {(form?.fields || [])
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((field) => (
                  <div className="field-group" key={field._id || field.name}>
                    <label>
                      {field.label}
                      {field.required && <span> *</span>}
                    </label>

                    {['text', 'email', 'phone', 'number', 'date'].includes(field.type) && (
                      <input
                        type={{
                          text: 'text',
                          email: 'email',
                          phone: 'tel',
                          number: 'number',
                          date: 'date'
                        }[field.type]}
                        name={field.name}
                        value={answers[field.name] || ''}
                        onChange={(e) => updateAnswer(field.name, e.target.value)}
                        required={field.required}
                      />
                    )}

                    {field.type === 'textarea' && (
                      <textarea
                        name={field.name}
                        rows={4}
                        value={answers[field.name] || ''}
                        onChange={(e) => updateAnswer(field.name, e.target.value)}
                        required={field.required}
                      />
                    )}

                    {field.type === 'dropdown' && (
                      <select
                        value={answers[field.name] || ''}
                        onChange={(e) => updateAnswer(field.name, e.target.value)}
                        required={field.required}
                      >
                        <option value="">Select an option</option>
                        {field.options.map((option) => (
                          <option value={option} key={option}>{option}</option>
                        ))}
                      </select>
                    )}

                    {field.type === 'radio' && (
                      <div className="public-choice-list">
                        {field.options.map((option) => (
                          <label key={option} className="public-choice">
                            <input
                              type="radio"
                              name={field.name}
                              value={option}
                              checked={answers[field.name] === option}
                              onChange={() => updateAnswer(field.name, option)}
                              required={field.required}
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    )}

                    {field.type === 'checkbox' && (
                      <div className="public-choice-list">
                        {field.options.map((option) => (
                          <label key={option} className="public-choice">
                            <input
                              type="checkbox"
                              checked={(answers[field.name] || []).includes(option)}
                              onChange={(e) =>
                                updateCheckboxAnswer(field.name, option, e.target.checked)
                              }
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </div>

            <button
              className="primary-button public-submit"
              type="submit"
              disabled={
                submitting ||
                !selectedTicket ||
                tickets.every((ticket) => !ticket.registrationOpen)
              }
            >
              {submitting ? 'Submitting...' : 'Complete Registration'}
            </button>

            <p className="public-privacy-note">
              Your registration details will be shared with the event organizer.
            </p>
          </form>
        </section>
      </div>

      <footer className="public-footer">
        EVENTHUB · CREATE. ORGANIZE. GROW.
      </footer>
    </main>
  );
};

export default PublicEventPage;
