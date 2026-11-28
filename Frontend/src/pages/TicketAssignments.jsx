
import { useEffect, useState } from "react";
import { ArrowLeft, UserCheck, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import { getTickets, assignTicket } from "../api/tickets.js";
import { getUsers } from "../api/users.js";

export default function TicketAssignments() {
  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedAgents, setSelectedAgents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [assigningTicketId, setAssigningTicketId] = useState(null);

  async function loadData() {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const [ticketData, agentData] = await Promise.all([
        getTickets(),
        getUsers("agent"),
      ]);

      const activeAgents = agentData.filter(
        (user) => user.role === "agent" && user.is_active === true
      );

      setTickets(ticketData);
      setAgents(activeAgents);

      const selections = {};

      ticketData.forEach((ticket) => {
        selections[ticket.id] = ticket.assigned_to
          ? String(ticket.assigned_to)
          : "";
      });

      setSelectedAgents(selections);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleAgentSelection(ticketId, agentId) {
    setSelectedAgents((current) => ({
      ...current,
      [ticketId]: agentId,
    }));
  }

  async function handleAssignment(ticketId) {
    const agentId = selectedAgents[ticketId];

    if (!agentId) {
      setError("Please select a support agent.");
      return;
    }

    try {
      setAssigningTicketId(ticketId);
      setError("");
      setSuccess("");

      const updatedTicket = await assignTicket(
        ticketId,
        Number(agentId)
      );

      setTickets((currentTickets) =>
        currentTickets.map((ticket) =>
          ticket.id === ticketId ? updatedTicket : ticket
        )
      );

      setSuccess(`Ticket #${ticketId} assigned successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setAssigningTicketId(null);
    }
  }

  function getAgentName(agentId) {
    const agent = agents.find(
      (item) => item.id === agentId
    );

    return agent ? agent.name : "Unavailable agent";
  }

  return (
    <section className="ticket-assignments">
      <div className="assignment-header">
        <div>
          <Link to="/admin" className="back-link">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>

          <h1>Ticket Assignments</h1>
          <p>Assign support tickets to active agents.</p>
        </div>

        <div className="assignment-icon">
          <UserCheck size={28} />
        </div>
      </div>

      <div className="assignment-toolbar">
        <span>Total tickets: {tickets.length}</span>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div className="error-text" role="alert">
          {error}
        </div>
      )}

      {success && (
        <p className="success-text" role="status">
          {success}
        </p>
      )}

      {loading ? (
        <p>Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <p>No tickets available.</p>
      ) : (
        <div className="assignment-list">
          {tickets.map((ticket) => (
            <article
              className="assignment-card"
              key={ticket.id}
            >
              <div className="assignment-ticket-info">
                <span className="assignment-ticket-id">
                  Ticket #{ticket.id}
                </span>

                <h2>{ticket.title}</h2>

                <p>{ticket.description}</p>

                <div className="assignment-ticket-meta">
                  <span>Priority: {ticket.priority}</span>
                  <span>Status: {ticket.status}</span>
                </div>

                <p className="current-assignment">
                  Currently assigned:{" "}
                  {ticket.assigned_to
                    ? getAgentName(ticket.assigned_to)
                    : "Unassigned"}
                </p>
              </div>

              <div className="assignment-controls">
                <label htmlFor={`agent-${ticket.id}`}>
                  Select support agent
                </label>

                <select
                  id={`agent-${ticket.id}`}
                  value={selectedAgents[ticket.id] || ""}
                  onChange={(event) =>
                    handleAgentSelection(
                      ticket.id,
                      event.target.value
                    )
                  }
                >
                  <option value="">Choose an agent</option>

                  {agents.map((agent) => (
                    <option
                      value={agent.id}
                      key={agent.id}
                    >
                      {agent.name} ({agent.email})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={
                    assigningTicketId === ticket.id ||
                    !selectedAgents[ticket.id]
                  }
                  onClick={() => handleAssignment(ticket.id)}
                >
                  {assigningTicketId === ticket.id
                    ? "Assigning..."
                    : "Assign Ticket"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && agents.length === 0 && (
        <p>No active support agents found. Create an agent account or activate an existing agent first.</p>
      )}
    </section>
  );
}
