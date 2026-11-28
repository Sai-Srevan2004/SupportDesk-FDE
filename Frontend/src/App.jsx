
import { useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import TicketList from "./components/TicketList.jsx";
import CreateTicket from "./components/CreateTicket.jsx";
import TicketDetail from "./components/TicketDetail.jsx";



import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import UserManagement from "./pages/UserManagement.jsx";
import TicketAssignments from "./pages/TicketAssignments.jsx";

import { useAuth } from "./context/AuthContext.jsx";

import {
  getTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "./api/tickets.js";


// Prevent unauthenticated users from accessing protected pages.
function ProtectedRoute() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// Allow only administrators to access admin pages.
function AdminRoute() {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return <Navigate to="/tickets" replace />;
  }

  return <Outlet />;
}


// Layout for authenticated users.
function AppLayout({ error }) {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-content">
        {error && (
          <div className="error-text" role="alert">
            {error}
          </div>
        )}

        <Outlet />
      </main>

      <footer className="footer">
        SupportDesk · Connected to FastAPI
      </footer>
    </div>
  );
}


export default function App() {
  const { user, loading: authLoading } = useAuth();

  const [tickets, setTickets] = useState([]);
  const [ticketLoading, setTicketLoading] = useState(true);
  const [error, setError] = useState("");


  // Fetch tickets only after authentication succeeds.
  useEffect(() => {
    let ignore = false;

    async function loadTickets() {
      if (!user) {
        setTickets([]);
        setTicketLoading(false);
        return;
      }

      try {
        setError("");
        setTicketLoading(true);

        const data = await getTickets();

        if (!ignore) {
          setTickets(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setTicketLoading(false);
        }
      }
    }

    loadTickets();

    return () => {
      ignore = true;
    };
  }, [user]);


  // Create a ticket through FastAPI.
  async function addTicket(ticketData) {
    const newTicket = await createTicket(ticketData);

    setTickets((currentTickets) => [
      newTicket,
      ...currentTickets,
    ]);

    return newTicket;
  }


  // Update a ticket through FastAPI.
  async function editTicket(ticketId, updates) {
    const updatedTicket = await updateTicket(ticketId, updates);

    setTickets((currentTickets) =>
      currentTickets.map((ticket) =>
        ticket.id === ticketId ? updatedTicket : ticket
      )
    );

    return updatedTicket;
  }


  // Delete a ticket through FastAPI.
  async function removeTicket(ticketId) {
    await deleteTicket(ticketId);

    setTickets((currentTickets) =>
      currentTickets.filter((ticket) => ticket.id !== ticketId)
    );
  }


  // Wait until AuthContext checks the existing login session.
  if (authLoading) {
    return <div className="auth-page">Checking login session...</div>;
  }


  return (
    <Routes>

      {/* Public routes */}

      <Route
        path="/login"
        element={
          user
            ? <Navigate to="/tickets" replace />
            : <Login />
        }
      />

      <Route
        path="/register"
        element={
          user
            ? <Navigate to="/tickets" replace />
            : <Register />
        }
      />


      {/* Protected routes */}

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout error={error} />}>

          <Route
            path="/"
            element={<Navigate to="/tickets" replace />}
          />

          <Route
            path="/tickets"
            element={
              <TicketList
                tickets={tickets}
                loading={ticketLoading}
              />
            }
          />

          <Route
            path="/tickets/new"
            element={
              <CreateTicket onCreate={addTicket} />
            }
          />

          <Route
            path="/tickets/:id"
            element={
              <TicketDetail
                tickets={tickets}
                loading={ticketLoading}
                onUpdate={editTicket}
                onDelete={removeTicket}
              />
            }
          />
          <Route element={<AdminRoute />}>
            <Route
              path="/admin"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/users"
              element={<UserManagement />}
            />

            <Route
              path="/admin/assignments"
              element={<TicketAssignments />}
            />
          </Route>

        </Route>

      </Route>


      {/* Unknown routes */}

      <Route
        path="*"
        element={
          <Navigate
            to={user ? "/tickets" : "/login"}
            replace
          />
        }
      />

    </Routes>
  );
}
