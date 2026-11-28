
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  Headset,
  Plus,
  Ticket,
  LogOut,
  UserRound,
  LayoutDashboard,
  Users,
  UserCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";


export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const roleLabel = {
    customer: "Customer",
    agent: "Support Agent",
    admin: "Administrator",
  };

  const navLinkClass = ({ isActive }) =>
    `nav-link${isActive ? " active" : ""}`;

  return (
    <header className="navbar">

      {/* Application logo */}
      <Link
        className="brand"
        to="/tickets"
        aria-label="SupportDesk home"
      >
        <span className="brand-icon">
          <Headset size={21} />
        </span>

        <span>
          Support<span className="brand-accent">Desk</span>
        </span>
      </Link>


      {/* Role-based navigation */}
      <nav className="nav-links" aria-label="Main navigation">

        {/* Customer navigation */}
        {user?.role === "customer" && (
          <>
            <NavLink
              to="/tickets"
              end
              className={navLinkClass}
            >
              <Ticket size={17} />
              My Tickets
            </NavLink>

            <NavLink
              to="/tickets/new"
              className={navLinkClass}
            >
              <Plus size={17} />
              Create Ticket
            </NavLink>
          </>
        )}


        {/* Agent navigation */}
        {user?.role === "agent" && (
          <NavLink
            to="/tickets"
            end
            className={navLinkClass}
          >
            <Ticket size={17} />
            Assigned Tickets
          </NavLink>
        )}


        {/* Admin navigation */}
        {user?.role === "admin" && (
          <>
            <NavLink
              to="/admin"
              end
              className={navLinkClass}
            >
              <LayoutDashboard size={17} />
              Dashboard
            </NavLink>

            <NavLink
              to="/tickets"
              className={navLinkClass}
            >
              <Ticket size={17} />
              All Tickets
            </NavLink>

            <NavLink
              to="/admin/users"
              className={navLinkClass}
            >
              <Users size={17} />
              Users
            </NavLink>

            <NavLink
              to="/admin/assignments"
              className={navLinkClass}
            >
              <UserCheck size={17} />
              Assignments
            </NavLink>

            <NavLink
              to="/tickets/new"
              className={navLinkClass}
            >
              <Plus size={17} />
              Create Ticket
            </NavLink>
          </>
        )}

      </nav>


      {/* Logged-in user information */}
      <div className="nav-user">

        <div className="user-info">
          <UserRound size={18} />

          <div>
            <span className="user-name">
              {user?.name}
            </span>

            <span className="user-role">
              {roleLabel[user?.role] || user?.role}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Logout
        </button>

      </div>

    </header>
  );
}
