
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Tag,
  Ticket,
  Trash2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";


const statusLabels = {
  open: "Open",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

const priorities = ["low", "medium", "high"];


export default function TicketDetail({
  tickets,
  loading,
  onUpdate,
  onDelete,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  const ticket = tickets.find(
    (item) => String(item.id) === id
  );

  const isAgent = user?.role === "agent";
  const isAdmin = user?.role === "admin";

  const canUpdate = isAgent || isAdmin;
  const canDelete = isAdmin;


  async function handleFieldChange(field, value) {
    try {
      setUpdating(true);
      setActionError("");

      await onUpdate(ticket.id, {
        [field]: value,
      });

    } catch (error) {
      setActionError(error.message);

    } finally {
      setUpdating(false);
    }
  }


  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setActionError("");

      await onDelete(ticket.id);

      navigate("/tickets");

    } catch (error) {
      setActionError(error.message);
      setDeleting(false);
    }
  }


  if (loading) {
    return <p>Loading ticket...</p>;
  }


  if (!ticket) {
    return (
      <section className="not-found">
        <div className="ticket-icon large">
          <Ticket size={24} />
        </div>

        <h1>Ticket not found</h1>

        <p className="muted">
          The ticket may not exist or you may not have permission to access it.
        </p>

        <Link className="primary-button" to="/tickets">
          Back to tickets
        </Link>
      </section>
    );
  }


  const statusClass = ticket.status.replaceAll("_", "-");


  return (
    <section className="detail-page">

      <Link className="back-link" to="/tickets">
        <ArrowLeft size={17} />
        Back to tickets
      </Link>


      <div className="page-heading">
        <div>
          <p className="eyebrow">TICKET #{ticket.id}</p>

          <h1>{ticket.title}</h1>

          <p className="muted">
            Ticket details and current status.
          </p>
        </div>

        <span className={`badge status-${statusClass}`}>
          {statusLabels[ticket.status]}
        </span>
      </div>


      {actionError && (
        <p className="error-text" role="alert">
          {actionError}
        </p>
      )}


      <article className="detail-card">

        <div className="detail-card-heading">
          <div className="ticket-icon">
            <Ticket size={19} />
          </div>

          <div>
            <span className="ticket-id">
              TICKET DESCRIPTION
            </span>

            <h2>Issue overview</h2>
          </div>
        </div>


        <p className="detail-description">
          {ticket.description}
        </p>


        <div className="detail-divider" />


        <div className="detail-properties">

          <div className="property">
            <span>
              <Tag size={15} />
              Priority
            </span>

            <strong
              className={`priority priority-${ticket.priority}`}
            >
              {ticket.priority}
            </strong>
          </div>


          <div className="property">
            <span>
              <CalendarDays size={15} />
              Status
            </span>

            <strong>
              {statusLabels[ticket.status]}
            </strong>
          </div>


          <div className="property">
            <span>
              <Ticket size={15} />
              Ticket ID
            </span>

            <strong>#{ticket.id}</strong>
          </div>

        </div>


        {/* Only agents and admins can update tickets */}
        {canUpdate && (
          <>
            <div className="detail-divider" />

            <div className="form-actions">

              <label className="field">
                <span>Update status</span>

                <select
                  value={ticket.status}
                  onChange={(event) =>
                    handleFieldChange("status", event.target.value)
                  }
                  disabled={updating || deleting}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </label>


              <label className="field">
                <span>Update priority</span>

                <select
                  value={ticket.priority}
                  onChange={(event) =>
                    handleFieldChange("priority", event.target.value)
                  }
                  disabled={updating || deleting}
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </option>
                  ))}
                </select>
              </label>


              {canDelete && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleDelete}
                  disabled={deleting || updating}
                >
                  <Trash2 size={16} />

                  {deleting ? "Deleting..." : "Delete ticket"}
                </button>
              )}

            </div>
          </>
        )}


        {/* Customers can only view their tickets */}
        {!canUpdate && (
          <p className="muted">
            You can view this ticket, but only support agents and admins can update it.
          </p>
        )}

      </article>

    </section>
  );
}
