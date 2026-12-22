import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      const res = await fetch(`/user/admin/users`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          navigate("/login");
          return;
        }
        if (res.status === 403) {
          navigate("/");
          return;
        }
        throw new Error(data.error || "Unable to load users");
      }
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateUserRole = async (userId, role) => {
    try {
      const res = await fetch(`/user/admin/users/${userId}/role`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to update role");
      }
      setUsers((prev) => prev.map((user) => (user._id === userId ? { ...user, role } : user)));
    } catch (err) {
      setError(err.message || "Unable to update user role");
    }
  };

  const removeUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const res = await fetch(`/user/admin/users/${userId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to delete user");
      }
      setUsers((prev) => prev.filter((user) => user._id !== userId));
    } catch (err) {
      setError(err.message || "Unable to delete user");
    }
  };

  return (
    <main className="container">
      <h1 className="page-heading">Admin Dashboard</h1>
      <section className="section-card">
        <p>
          Manage users, roles, and subscription state. Only administrators can access this page.
        </p>
      </section>

      {error && <div className="alert-box">{error}</div>}

      <section className="section-card">
        <div className="form-row" style={{ marginBottom: 16 }}>
          <button className="small-button" onClick={() => navigate("/")}>Back to Drive</button>
          <button className="small-button" onClick={fetchUsers}>Refresh</button>
        </div>

        {loading ? (
          <p>Loading users...</p>
        ) : (
          <div className="section-grid">
            {users.length === 0 ? (
              <p>No users found.</p>
            ) : (
              users.map((user) => (
                <div key={user._id} className="section-card" style={{ padding: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: "700" }}>{user.name}</p>
                      <p style={{ margin: "6px 0 0", color: "#4b5563" }}>{user.email}</p>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                      <span className={`status-pill ${user.role}`}>{user.role}</span>
                      <span className={`status-pill ${user.subscriptionStatus}`}>{user.subscriptionStatus}</span>
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                      <button
                        className="small-button"
                        onClick={() => updateUserRole(user._id, user.role === "admin" ? "user" : "admin")}
                      >
                        Set {user.role === "admin" ? "User" : "Admin"}
                      </button>
                      <button className="small-button" onClick={() => removeUser(user._id)}>
                        Delete
                      </button>
                    </div>
                    <div style={{ display: "grid", gap: 6, padding: 12, background: "#f8fafc", borderRadius: 12 }}>
                      <span style={{ fontSize: "0.9rem", color: "#334155" }}><strong>Plan:</strong> {user.subscriptionPlan}</span>
                      <span style={{ fontSize: "0.9rem", color: "#334155" }}><strong>Created:</strong> {new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminPanel;
