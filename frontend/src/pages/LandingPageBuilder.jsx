
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';

const sectionTypes = [
  { type: 'about', label: 'About the Event', description: 'Introduce your event.' },
  { type: 'highlights', label: 'Highlights', description: 'Show important features.' },
  { type: 'schedule', label: 'Event Schedule', description: 'Share the event agenda.' },
  { type: 'speakers', label: 'Speakers', description: 'Introduce your guests.' },
  { type: 'sponsors', label: 'Sponsors', description: 'Display your partners.' },
  { type: 'venue', label: 'Venue Details', description: 'Share location information.' },
  { type: 'faqs', label: 'FAQs', description: 'Answer common questions.' },
  { type: 'contact', label: 'Contact Information', description: 'Help visitors reach you.' }
];

const themeOptions = {
  graphite: {
    primaryColor: '#D4D4D4',
    secondaryColor: '#111111'
  },
  charcoal: {
    primaryColor: '#B0B0B0',
    secondaryColor: '#181818'
  },
  monochrome: {
    primaryColor: '#FFFFFF',
    secondaryColor: '#000000'
  }
};

const defaultTheme = {
  primaryColor: '#D4D4D4',
  secondaryColor: '#111111',
  font: 'Inter'
};

const LandingPageBuilder = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [page, setPage] = useState({
    heading: '',
    description: '',
    bannerUrl: '',
    sections: [],
    theme: defaultTheme
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const [eventResponse, pageResponse] = await Promise.all([
          api.get(`/events/${eventId}`),
          api.get(`/landing-pages/${eventId}`)
        ]);

        const currentEvent = eventResponse.data?.event;
        const savedPage = pageResponse.data?.page;

        if (!currentEvent) {
          throw new Error('Event not found.');
        }

        setEvent(currentEvent);

        setPage({
          heading: savedPage?.heading || currentEvent.name || '',
          description: savedPage?.description || currentEvent.description || '',
          bannerUrl: savedPage?.bannerUrl || currentEvent.bannerUrl || '',
          sections: (savedPage?.sections || [])
            .map((section) => ({
              ...section,
              content: section.content || {}
            }))
            .sort((a, b) => a.order - b.order),
          theme: {
                ...(
                    Object.values(themeOptions).find(
                    (theme) =>
                        theme.primaryColor === savedPage?.theme?.primaryColor &&
                        theme.secondaryColor === savedPage?.theme?.secondaryColor
                    ) || themeOptions.graphite
                ),
                font: savedPage?.theme?.font || 'Inter'
            }
        });
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
          err.message ||
          'Could not load the landing page.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [eventId]);

  const updatePage = (field, value) => {
    setPage((current) => ({
      ...current,
      [field]: value
    }));
  };

  const updateTheme = (field, value) => {
    setPage((current) => ({
      ...current,
      theme: {
        ...current.theme,
        [field]: value
      }
    }));
  };

  const addSection = (type) => {
    const definition = sectionTypes.find((item) => item.type === type);

    if (!definition) return;

    setPage((current) => ({
      ...current,
      sections: [
        ...current.sections,
        {
          type,
          title: definition.label,
          content: { text: '' },
          imageUrl: '',
          order: current.sections.length
        }
      ]
    }));
  };

  const updateSection = (index, field, value) => {
    setPage((current) => ({
      ...current,
      sections: current.sections.map((section, sectionIndex) =>
        sectionIndex === index
          ? { ...section, [field]: value }
          : section
      )
    }));
  };

  const updateSectionContent = (index, value) => {
    setPage((current) => ({
      ...current,
      sections: current.sections.map((section, sectionIndex) =>
        sectionIndex === index
          ? {
              ...section,
              content: { ...section.content, text: value }
            }
          : section
      )
    }));
  };

  const removeSection = (index) => {
    setPage((current) => ({
      ...current,
      sections: current.sections
        .filter((_, sectionIndex) => sectionIndex !== index)
        .map((section, order) => ({ ...section, order }))
    }));
  };

  const moveSection = (index, direction) => {
    setPage((current) => {
      const sections = [...current.sections];
      const target = index + direction;

      if (target < 0 || target >= sections.length) return current;

      [sections[index], sections[target]] = [
        sections[target],
        sections[index]
      ];

      return {
        ...current,
        sections: sections.map((section, order) => ({
          ...section,
          order
        }))
      };
    });
  };

  const availableSections = useMemo(
    () => sectionTypes.filter(
      (definition) => !page.sections.some(
        (section) => section.type === definition.type
      )
    ),
    [page.sections]
  );

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const payload = {
        heading: page.heading.trim() || event.name,
        description: page.description,
        bannerUrl: page.bannerUrl,
        sections: page.sections.map((section, order) => ({
          type: section.type,
          title: section.title,
          content: section.content,
          imageUrl: section.imageUrl || '',
          order
        })),
        theme: page.theme
      };

      await api.put(`/landing-pages/${eventId}`, payload);
      setSuccess('Landing page saved successfully.');
    } catch (err) {
      const details = err.response?.data?.error?.details;

      setError(
        details?.map((item) => `${item.path}: ${item.message}`).join('. ') ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Could not save the landing page.'
      );
    } finally {
      setSaving(false);
    }
  };

  const selectedTheme = Object.keys(themeOptions).find((key) => {
    return (
      themeOptions[key].primaryColor === page.theme.primaryColor &&
      themeOptions[key].secondaryColor === page.theme.secondaryColor
    );
  }) || 'graphite';

  const getSectionText = (section) => {
    if (typeof section.content === 'string') return section.content;
    return section.content?.text || '';
  };

  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <AppLayout title="Landing Page Builder">
        <div className="content-card empty-state">Loading builder...</div>
      </AppLayout>
    );
  }

  if (!event) {
    return (
      <AppLayout title="Landing Page Builder">
        <div className="content-card empty-state">
          <h2>Could not load event</h2>
          <p className="muted">{error}</p>
          <button className="secondary-button" onClick={() => navigate('/landing-pages')}>
            Back to Landing Pages
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Landing Page Builder">
      <div className="builder-header">
        <div>
          <Link to="/landing-pages" className="builder-back">← Landing Pages</Link>
          <h1>{event.name}</h1>
          <p className="muted">Customize your public event page.</p>
        </div>

        <div className="builder-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setPreviewMode((current) => !current)}
          >
            {previewMode ? 'Edit Page' : 'Preview'}
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && <div className="page-error">{error}</div>}
      {success && <div className="page-success">{success}</div>}

      {previewMode ? (
        <div className="builder-preview-full">
          <Preview
            event={event}
            page={page}
            getSectionText={getSectionText}
            formatDate={formatDate}
          />
        </div>
      ) : (
        <div className="builder-layout">
          <div className="builder-editor">
            <section className="content-card editor-section">
              <div className="editor-section-heading">
                <h2>Hero Section</h2>
                <p className="muted">The first thing visitors see.</p>
              </div>

              <div className="field-group">
                <label>Page Heading</label>
                <input
                  value={page.heading}
                  onChange={(e) => updatePage('heading', e.target.value)}
                  maxLength={160}
                  placeholder="Enter page heading"
                />
              </div>

              <div className="field-group">
                <label>Page Description</label>
                <textarea
                  value={page.description}
                  onChange={(e) => updatePage('description', e.target.value)}
                  rows={4}
                  maxLength={3000}
                  placeholder="Describe your event"
                />
              </div>

              <div className="field-group">
                <label>Banner Image URL</label>
                <input
                  type="url"
                  value={page.bannerUrl}
                  onChange={(e) => updatePage('bannerUrl', e.target.value)}
                  placeholder="https://example.com/banner.jpg"
                />
              </div>
            </section>

            <section className="content-card editor-section">
              <div className="editor-section-heading">
                <h2>Add Sections</h2>
                <p className="muted">Choose the content you want on your page.</p>
              </div>

              <div className="section-picker">
                {sectionTypes.map((definition) => {
                  const added = page.sections.some(
                    (section) => section.type === definition.type
                  );

                  return (
                    <button
                      type="button"
                      key={definition.type}
                      className={`section-picker-item ${added ? 'added' : ''}`}
                      disabled={added}
                      onClick={() => addSection(definition.type)}
                    >
                      <strong>{definition.label}</strong>
                      <span>{added ? 'Added' : '+ Add section'}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="content-card editor-section">
              <div className="editor-section-heading">
                <h2>Your Sections</h2>
                <p className="muted">
                  Edit content, remove sections or change their order.
                </p>
              </div>

              {page.sections.length === 0 ? (
                <div className="builder-empty">
                  No sections added yet. Choose sections above to start building.
                </div>
              ) : (
                <div className="builder-section-list">
                  {page.sections.map((section, index) => (
                    <div className="builder-section-item" key={section._id || section.type}>
                      <div className="builder-section-top">
                        <div>
                          <span className="section-number">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <strong>{section.title}</strong>
                        </div>

                        <div className="section-controls">
                          <button
                            type="button"
                            title="Move up"
                            disabled={index === 0}
                            onClick={() => moveSection(index, -1)}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            title="Move down"
                            disabled={index === page.sections.length - 1}
                            onClick={() => moveSection(index, 1)}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            title="Remove section"
                            onClick={() => removeSection(index)}
                          >
                            ×
                          </button>
                        </div>
                      </div>

                      <div className="field-group">
                        <label>Section Title</label>
                        <input
                          value={section.title}
                          onChange={(e) => updateSection(index, 'title', e.target.value)}
                          maxLength={120}
                        />
                      </div>

                      <div className="field-group">
                        <label>Section Content</label>
                        <textarea
                          value={getSectionText(section)}
                          onChange={(e) => updateSectionContent(index, e.target.value)}
                          rows={4}
                          placeholder={`Write the ${section.title.toLowerCase()} content...`}
                        />
                      </div>

                      <div className="field-group">
                        <label>Section Image URL <span className="optional-label">Optional</span></label>
                        <input
                          type="url"
                          value={section.imageUrl || ''}
                          onChange={(e) => updateSection(index, 'imageUrl', e.target.value)}
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="content-card editor-section">
              <div className="editor-section-heading">
                <h2>Page Appearance</h2>
                <p className="muted">Keep your event page within the monochrome theme.</p>
              </div>

              <div className="form-grid">
                <div className="field-group">
                  <label>Color Theme</label>
                  <select
                    value={selectedTheme}
                    onChange={(e) => {
                      updateTheme('primaryColor', themeOptions[e.target.value].primaryColor);
                      updateTheme('secondaryColor', themeOptions[e.target.value].secondaryColor);
                    }}
                  >
                    <option value="graphite">Graphite</option>
                    <option value="charcoal">Charcoal</option>
                    <option value="monochrome">Monochrome</option>
                  </select>
                </div>

                <div className="field-group">
                  <label>Font</label>
                  <select
                    value={page.theme.font}
                    onChange={(e) => updateTheme('font', e.target.value)}
                  >
                    <option value="Inter">Inter</option>
                    <option value="Arial">Arial</option>
                    <option value="Georgia">Georgia</option>
                  </select>
                </div>
              </div>
            </section>
          </div>

          <aside className="builder-preview-panel">
            <div className="preview-panel-heading">
              <h2>Live Preview</h2>
              <span>Updates as you edit</span>
            </div>

            <Preview
              event={event}
              page={page}
              getSectionText={getSectionText}
              formatDate={formatDate}
            />
          </aside>
        </div>
      )}
    </AppLayout>
  );
};

const Preview = ({ event, page, getSectionText, formatDate }) => {
  return (
    <div
      className="landing-preview"
      style={{
        '--preview-primary': page.theme.primaryColor,
        '--preview-font': page.theme.font
      }}
    >
      <header className="landing-preview-nav">
        <strong>{event.name}</strong>
        <span>EVENT PAGE</span>
      </header>

      <section
        className={`landing-preview-hero ${page.bannerUrl ? 'with-image' : ''}`}
        style={
          page.bannerUrl
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.88), rgba(0,0,0,.45)), url("${page.bannerUrl}")`
              }
            : {}
        }
      >
        <p className="eyebrow">YOU'RE INVITED</p>
        <h1>{page.heading || event.name}</h1>
        <p>{page.description || event.description}</p>

        <div className="preview-event-meta">
          <span>▦ {formatDate(event.date)}</span>
          <span>◷ {event.startTime}</span>
          <span>⌖ {event.mode === 'online' ? 'Online Event' : event.venue}</span>
        </div>

        <button type="button" className="preview-register-button">
          Register Now
        </button>
      </section>

      {page.sections
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((section, index) => (
          <section className="landing-preview-section" key={section._id || `${section.type}-${index}`}>
            <div className="preview-section-inner">
              {section.imageUrl && (
                <img
                  className="preview-section-image"
                  src={section.imageUrl}
                  alt=""
                />
              )}

              <p className="eyebrow">{section.type.toUpperCase()}</p>
              <h2>{section.title}</h2>
              <p>{getSectionText(section) || 'Your event page content will appear here.'}</p>
            </div>
          </section>
        ))}

      <footer className="landing-preview-footer">
        {event.name} · Powered by EventHub
      </footer>
    </div>
  );
};

export default LandingPageBuilder;
