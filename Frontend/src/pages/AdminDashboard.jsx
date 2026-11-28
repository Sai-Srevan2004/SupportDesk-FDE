
import { Link } from "react-router-dom";
import {
  Ticket,
  Users,
  UserCheck,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const dashboardItems = [
  {
    title: "Manage Tickets",
    description: "View, edit, delete, and assign support tickets.",
    icon: Ticket,
    path: "/tickets",
  },
  {
    title: "Manage Users",
    description: "View customers, agents, and administrators.",
    icon: Users,
    path: "/admin/users",
  },
  {
    title: "Assign Tickets",
    description: "Manage ticket assignments to support agents.",
    icon: UserCheck,
    path: "/admin/assignments",
  },
];

export default function AdminDashboard() {
  return (
    <section className="admin-dashboard">
      <div className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">ADMINISTRATION</p>
          <h1>Admin Dashboard</h1>
          <p>Manage your SupportDesk application from one place.</p>
        </div>

        <div className="admin-shield">
          <ShieldCheck size={32} />
        </div>
      </div>

      <div className="admin-dashboard-grid">
        {dashboardItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              to={item.path}
              className="admin-dashboard-card"
              key={item.title}
            >
              <div className="admin-card-icon">
                <Icon size={24} />
              </div>

              <h2>{item.title}</h2>

              <p>{item.description}</p>

              <span className="admin-card-link">
                Open <ArrowRight size={16} />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
