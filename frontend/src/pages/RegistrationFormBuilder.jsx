
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';

const fieldTypes = [
  'text',
  'textarea',
  'email',
  'phone',
  'number',
  'dropdown',
  'radio',
  'checkbox',
  'date'
];

const defaultFields = [
  {
    name: 'fullName',
    label: 'Full Name',
    type: 'text',
    required: true,
    options: [],
    order: 0
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    required: true,
    options: [],
    order: 1
  },
  {
    name: 'phone',
    label: 'Phone Number',
    type: 'phone',
    required: false,
    options: [],
    order: 2
  }
];

const createFieldName = (label) => {
  const cleaned = label
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .trim()
    .split(/\s+/)
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toLowerCase() + word.slice(1)
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join('');

  return /^[A-Za-z]/.test(cleaned) ? cleaned : `field${Date.now()}`;
};

const RegistrationFormBuilder = () => {
  const { eventId } = useParams();

  const [title, setTitle] = useState('Registration Form');
  const [fields, setFields] = useState(defaultFields);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const response = await api.get(`/forms/${eventId}`);
        const savedForm = response.data?.form;

        if (savedForm) {
          setTitle(savedForm.title || 'Registration Form');

          setFields(
            savedForm.fields
              .map((field) => ({
                ...field,
                options: field.options || []
              }))
              .sort((a, b) => a.order - b.order)
          );
        }
      } catch (err) {
        setError(
          err.response?.data?.error?.message ||
          'Could not load the registration form.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchForm();
  }, [eventId]);

  const updateField = (index, key, value) => {
    setFields((current) =>
      current.map((field, fieldIndex) =>
        fieldIndex === index
          ? { ...field, [key]: value }
          : field
      )
    );
  };

  const addField = (type) => {
    const baseName = `${type}${fields.length + 1}`;

    setFields((current) => [
      ...current,
      {
        name: baseName,
        label: `New ${type} field`,
        type,
        required: false,
        options: ['dropdown', 'radio', 'checkbox'].includes(type)
          ? ['Option 1', 'Option 2']
          : [],
        order: current.length
      }
    ]);
  };

  const removeField = (index) => {
    if (fields.length === 1) {
      setError('Your form must contain at least one field.');
      return;
    }

    setFields((current) =>
      current
        .filter((_, fieldIndex) => fieldIndex !== index)
        .map((field, order) => ({ ...field, order }))
    );
  };

  const moveField = (index, direction) => {
    setFields((current) => {
      const updated = [...current];
      const target = index + direction;

      if (target < 0 || target >= updated.length) return current;

      [updated[index], updated[target]] = [
        updated[target],
        updated[index]
      ];

      return updated.map((field, order) => ({ ...field, order }));
    });
  };

  const handleLabelChange = (index, value) => {
    const field = fields[index];
    const previousGeneratedName = createFieldName(field.label);

    setFields((current) =>
      current.map((item, fieldIndex) =>
        fieldIndex === index
          ? {
              ...item,
              label: value,
              name: item.name === previousGeneratedName
                ? createFieldName(value)
                : item.name
            }
          : item
      )
    );
  };

  const handleOptionsChange = (index, value) => {
    updateField(
      index,
      'options',
      value.split('\n').map((option) => option.trim()).filter(Boolean)
    );
  };

  const validateForm = () => {
    const names = fields.map((field) => field.name);

    if (fields.length === 0) return 'Add at least one field.';
    if (fields.length > 50) return 'Maximum 50 fields are allowed.';

    if (names.some((name) => !/^[A-Za-z][A-Za-z0-9_]*$/.test(name))) {
      return 'Field keys must start with a letter and contain only letters, numbers or underscores.';
    }

    if (new Set(names).size !== names.length) {
      return 'Every field must have a unique field key.';
    }

    for (const field of fields) {
      if (!field.label.trim()) return 'Every field needs a label.';

      if (['dropdown', 'radio', 'checkbox'].includes(field.type) && field.options.length === 0) {
        return `${field.label} needs at least one option.`;
      }
    }

    return '';
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: title.trim() || 'Registration Form',
        fields: fields.map((field, order) => ({
          name: field.name,
          label: field.label.trim(),
          type: field.type,
          required: field.required,
          options: ['dropdown', 'radio', 'checkbox'].includes(field.type)
            ? field.options
            : [],
          order
        }))
      };

      await api.put(`/forms/${eventId}`, payload);
      setSuccess('Registration form saved successfully.');
    } catch (err) {
      const details = err.response?.data?.error?.details;

      setError(
        details?.map((item) => `${item.path}: ${item.message}`).join('. ') ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Could not save registration form.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Registration Form">
        <div className="content-card empty-state">Loading form builder...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Registration Form">
      <div className="builder-header">
        <div>
          <Link to="/landing-pages" className="builder-back">
            ← Back to Events
          </Link>
          <h1>Registration Form Builder</h1>
          <p className="muted">
            Decide what information visitors must provide to register.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Form'}
        </button>
      </div>

      {error && <div className="page-error">{error}</div>}
      {success && <div className="page-success">{success}</div>}

      <div className="form-builder-layout">
        <section className="content-card form-builder-main">
          <div className="editor-section-heading">
            <h2>Form Settings</h2>
            <p className="muted">Give your registration form a title.</p>
          </div>

          <div className="field-group">
            <label>Form Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="Registration Form"
            />
          </div>

          <div className="form-fields-heading">
            <div>
              <h2>Form Fields</h2>
              <p className="muted">{fields.length} fields added</p>
            </div>
          </div>

          <div className="registration-fields">
            {fields.map((field, index) => (
              <article className="registration-field-card" key={`${field.name}-${index}`}>
                <div className="registration-field-top">
                  <div>
                    <span className="section-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <strong>{field.label || 'Untitled Field'}</strong>
                  </div>

                  <div className="section-controls">
                    <button
                      type="button"
                      title="Move up"
                      disabled={index === 0}
                      onClick={() => moveField(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      disabled={index === fields.length - 1}
                      onClick={() => moveField(index, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      title="Remove field"
                      onClick={() => removeField(index)}
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field-group">
                    <label>Field Label</label>
                    <input
                      value={field.label}
                      onChange={(e) => handleLabelChange(index, e.target.value)}
                      maxLength={120}
                      placeholder="e.g. College Name"
                    />
                  </div>

                  <div className="field-group">
                    <label>Field Key</label>
                    <input
                      value={field.name}
                      onChange={(e) => updateField(index, 'name', e.target.value)}
                      maxLength={100}
                      placeholder="e.g. collegeName"
                    />
                  </div>

                  <div className="field-group">
                    <label>Field Type</label>
                    <select
                      value={field.type}
                      onChange={(e) => {
                        const type = e.target.value;
                        updateField(index, 'type', type);
                        updateField(
                          index,
                          'options',
                          ['dropdown', 'radio', 'checkbox'].includes(type)
                            ? ['Option 1', 'Option 2']
                            : []
                        );
                      }}
                    >
                      {fieldTypes.map((type) => (
                        <option value={type} key={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field-group required-control">
                    <label>Required Field</label>
                    <label className="toggle-label">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => updateField(index, 'required', e.target.checked)}
                      />
                      <span>{field.required ? 'Required' : 'Optional'}</span>
                    </label>
                  </div>

                  {['dropdown', 'radio', 'checkbox'].includes(field.type) && (
                    <div className="field-group full-width">
                      <label>Options (one per line)</label>
                      <textarea
                        rows={4}
                        value={field.options.join('\n')}
                        onChange={(e) => handleOptionsChange(index, e.target.value)}
                        placeholder={'First option\nSecond option\nThird option'}
                      />
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="content-card field-type-panel">
          <h2>Add a Field</h2>
          <p className="muted">Choose the type of input you want to add.</p>

          <div className="field-type-list">
            {fieldTypes.map((type) => (
              <button
                type="button"
                key={type}
                className="field-type-button"
                onClick={() => addField(type)}
                disabled={fields.length >= 50}
              >
                <span>＋</span>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>

          <div className="form-builder-note">
            <strong>Visitor experience</strong>
            <p>
              Visitors will see these fields on the public event page.
              They won't need an EventHub organization account.
            </p>
          </div>
        </aside>
      </div>
    </AppLayout>
  );
};

export default RegistrationFormBuilder;
