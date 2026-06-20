import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskService } from '../services/api';

const MIN_DESC_LENGTH = 20;

export default function AddTask() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', status: 'Pending' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) {
      next.title = 'Title is required.';
    }
    if (form.description.trim().length < MIN_DESC_LENGTH) {
      next.description = `Description must be at least ${MIN_DESC_LENGTH} characters (currently ${form.description.trim().length}).`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await taskService.create({
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
      });
      navigate('/');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const descCount = form.description.trim().length;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="page-head__eyebrow">New entry</p>
          <h1>Add a task</h1>
          <p className="sub">File a new task into the ledger with a clear title and description.</p>
        </div>
      </div>

      {submitError && <div className="banner banner-error">{submitError}</div>}

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Task title</label>
          <input
            id="title"
            type="text"
            placeholder="e.g. Build login page"
            value={form.title}
            onChange={handleChange('title')}
            className={errors.title ? 'invalid' : ''}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'title-error' : undefined}
          />
          {errors.title && (
            <p className="field-error" id="title-error">
              {errors.title}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            placeholder="Describe what needs to be done, in at least 20 characters…"
            value={form.description}
            onChange={handleChange('description')}
            className={errors.description ? 'invalid' : ''}
            aria-invalid={Boolean(errors.description)}
            aria-describedby="description-hint"
          />
          <p className="field-hint" id="description-hint">
            {descCount}/{MIN_DESC_LENGTH} characters minimum
          </p>
          {errors.description && <p className="field-error">{errors.description}</p>}
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={form.status} onChange={handleChange('status')}>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save task'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigate('/')}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}
