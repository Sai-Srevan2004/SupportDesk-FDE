
import { useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { Link, useNavigate, Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

export default function CreateTicket({ onCreate }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Only customers and admins can create tickets.
  if (!["customer", "admin"].includes(user?.role)) {
    return <Navigate to="/tickets" replace />;
  }

  const [form, setForm] = useState({
    title: "",
    priority: "medium",
    description: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: "",
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (form.title.trim().length < 3) {
      nextErrors.title = "Title must contain at least 3 characters.";
    }

    if (form.description.trim().length < 5) {
      nextErrors.description = "Description must contain at least 5 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    try {
      setSubmitting(true);
      setErrors({});

      const ticketData = {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
      };

      const createdTicket = await onCreate(ticketData);

      navigate(`/tickets/${createdTicket.id}`);
    } catch (error) {
      setErrors({
        submit: error.message || "Unable to create ticket.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-page">
      <Link className="back-link" to="/tickets">
        <ArrowLeft size={17} /> Back to tickets
      </Link>

      <div className="page-heading compact-heading">
        <div>
          <p className="eyebrow">SUPPORT REQUEST</p>
          <h1>Create a ticket</h1>
          <p className="muted">
            Provide the details so the team can help.
          </p>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-section-title">
          <h2>Ticket information</h2>
          <p>Fields marked with * are required.</p>
        </div>

        <label className="field">
          <span>Title <b>*</b></span>
          <input
            name="title"
            value={form.title}
            onChange={updateField}
            placeholder="e.g. Unable to access my account"
            aria-invalid={Boolean(errors.title)}
          />
          {errors.title && (
            <small className="error-text">{errors.title}</small>
          )}
        </label>

        <label className="field">
          <span>Priority</span>
          <select
            name="priority"
            value={form.priority}
            onChange={updateField}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="field">
          <span>Description <b>*</b></span>
          <textarea
            name="description"
            rows="6"
            value={form.description}
            onChange={updateField}
            placeholder="Describe the issue and include any helpful details..."
            aria-invalid={Boolean(errors.description)}
          />
          {errors.description && (
            <small className="error-text">{errors.description}</small>
          )}
        </label>

        {errors.submit && (
          <p className="error-text" role="alert">
            {errors.submit}
          </p>
        )}

        <div className="form-actions">
          <Link className="secondary-button" to="/tickets">
            Cancel
          </Link>

          <button
            className="primary-button"
            type="submit"
            disabled={submitting}
          >
            <Send size={16} />
            {submitting ? "Submitting..." : "Submit ticket"}
          </button>
        </div>
      </form>
    </section>
  );
}
