
import { apiRequest } from "./client";

export function getTickets() {
  return apiRequest("/api/tickets");
}

export function getTicket(ticketId) {
  return apiRequest(`/api/tickets/${ticketId}`);
}

export function createTicket(ticketData) {
  return apiRequest("/api/tickets", {
    method: "POST",
    body: JSON.stringify(ticketData),
  });
}

export function updateTicket(ticketId, updates) {
  return apiRequest(`/api/tickets/${ticketId}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export function deleteTicket(ticketId) {
  return apiRequest(`/api/tickets/${ticketId}`, {
    method: "DELETE",
  });
}

// Assign a ticket to a support agent.
export function assignTicket(ticketId, agentId) {
  return apiRequest(`/api/tickets/${ticketId}/assign`, {
    method: "PATCH",
    body: JSON.stringify({
      agent_id: agentId,
    }),
  });
}
