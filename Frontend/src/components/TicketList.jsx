
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Plus,
  Search,
  Ticket,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";


function formatStatus(status) {
  const labels = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
  };

  return labels[status] || status;
}


function StatusBadge({ status }) {
  const className = status.replaceAll("_", "-");

  return (
    <span className={`badge status-${className}`}>
      {formatStatus(status)}
    </span>
  );
}


export default function TicketList({ tickets, loading }) {
  const { user } = useAuth();

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const canCreateTicket =
    user?.role === "customer" || user?.role === "admin";

  const pageHeading = {
    customer: "My Tickets",
    agent: "Assigned Tickets",
    admin: "All Tickets",
  };

  const pageDescription = {
    customer: "Track the progress of your support requests.",
    agent: "View and manage the support tickets assigned to you.",
    admin: "View and manage all customer support tickets.",
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesStatus =
        statusFilter === "all" ||
        ticket.status === statusFilter;

      const searchableText =
        `${ticket.id} ${ticket.title} ${ticket.description}`.toLowerCase();

      return (
        matchesStatus &&
        searchableText.includes(searchTerm.toLowerCase())
      );
    });
  }, [tickets, statusFilter, searchTerm]);

  if (loading) {
    return <p>Loading tickets...</p>;
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">CUSTOMER SUPPORT</p>

          <h1>
            {pageHeading[user?.role] || "Tickets"}
          </h1>

          <p className="muted">
            {pageDescription[user?.role] || "Track support tickets."}
          </p>
        </div>

        {canCreateTicket && (
          <Link className="primary-button" to="/tickets/new">
            <Plus size={18} /> Create ticket
          </Link>
        )}
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-label">
            {user?.role === "customer" ? "My tickets" : "Total tickets"}
          </span>
          <strong>{tickets.length}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">Open</span>
          <strong>
            {tickets.filter((ticket) => ticket.status === "open").length}
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-label">In progress</span>
          <strong>
            {tickets.filter(
              (ticket) => ticket.status === "in_progress"
            ).length}
          </strong>
        </div>
      </div>

      <div className="list-toolbar">
        <div className="search-box">
          <Search size={17} />

          <input
            aria-label="Search tickets"
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          aria-label="Filter tickets by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="section-caption">
        <span>
          {user?.role === "customer"
            ? "MY TICKETS"
            : user?.role === "agent"
              ? "ASSIGNED TICKETS"
              : "ALL TICKETS"}
        </span>

        <span>
          {filteredTickets.length} result
          {filteredTickets.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="ticket-list">
        {filteredTickets.map((ticket) => (
          <Link
            className="ticket-card"
            to={`/tickets/${ticket.id}`}
            key={ticket.id}
          >
            <div className="ticket-icon">
              <Ticket size={19} />
            </div>

            <div className="ticket-main">
              <div className="ticket-title-line">
                <span className="ticket-id">
                  #{ticket.id}
                </span>

                <StatusBadge status={ticket.status} />
              </div>

              <h2>{ticket.title}</h2>
              <p>{ticket.description}</p>

              <div className="ticket-meta">
                <span>Support request</span>

                <span className={`priority priority-${ticket.priority}`}>
                  {ticket.priority} priority
                </span>
              </div>
            </div>

            <ArrowRight className="ticket-arrow" size={19} />
          </Link>
        ))}

        {filteredTickets.length === 0 && (
          <div className="empty-state">
            <Ticket size={28} />
            <h3>No tickets found</h3>
            <p>
              Try changing your search or status filter.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
