
import { useEffect, useState } from "react";
import { ArrowLeft, Users, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import {
  getUsers,
  updateUserRole,
  updateUserStatus,
} from "../api/users.js";

const roleOptions = ["customer", "agent", "admin"];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const data = await getUsers(roleFilter);
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  async function handleRoleChange(userId, role) {
    try {
      setUpdatingUserId(userId);
      setError("");

      const updatedUser = await updateUserRole(userId, role);

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? updatedUser : user
        )
      );
    } catch (err) {
      setError(err.message);
      await loadUsers();
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handleStatusChange(userId, isActive) {
    try {
      setUpdatingUserId(userId);
      setError("");

      const updatedUser = await updateUserStatus(userId, isActive);

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? updatedUser : user
        )
      );
    } catch (err) {
      setError(err.message);
      await loadUsers();
    } finally {
      setUpdatingUserId(null);
    }
  }

  return (
    <section className="user-management">
      <div className="user-management-header">
        <div>
          <Link to="/admin" className="back-link">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>

          <h1>User Management</h1>
          <p>Manage registered customers, agents, and administrators.</p>
        </div>

        <div className="user-management-icon">
          <Users size={28} />
        </div>
      </div>

      <div className="user-management-toolbar">
        <label htmlFor="role-filter">Filter by role</label>

        <select
          id="role-filter"
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
        >
          <option value="">All users</option>
          {roleOptions.map((role) => (
            <option value={role} key={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadUsers}
          disabled={loading}
          className="refresh-users-button"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div className="error-text" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>

                  <td>
                    <select
                      value={user.role}
                      disabled={updatingUserId === user.id}
                      onChange={(event) =>
                        handleRoleChange(user.id, event.target.value)
                      }
                    >
                      {roleOptions.map((role) => (
                        <option value={role} key={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <span
                      className={
                        user.is_active
                          ? "user-status active"
                          : "user-status inactive"
                      }
                    >
                      {user.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      disabled={updatingUserId === user.id}
                      onClick={() =>
                        handleStatusChange(user.id, !user.is_active)
                      }
                    >
                      {user.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
