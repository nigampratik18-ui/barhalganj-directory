// client/src/pages/Admin/UserManagement.jsx
// PHASE 5: Admin can block/unblock shop owner accounts.

import { useEffect, useState } from "react";
import { getAllUsersAdmin, setUserBlocked } from "../../services/api";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getAllUsersAdmin();
        setUsers(res.data.users || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load users");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleToggleBlock(user) {
    try {
      await setUserBlocked(user.uid, !user.blocked);
      setUsers((prev) => prev.map((u) => (u.uid === user.uid ? { ...u, blocked: !u.blocked } : u)));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update user");
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;

  return (
    <div>
      <h1>Shop Owners</h1>
      {error && <p className="error-text">{error}</p>}

      {users.length === 0 ? (
        <p className="text-muted">No shop owners yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Mobile</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.uid}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.mobile}</td>
                <td>
                  <span className={`badge ${u.blocked ? "badge-rejected" : "badge-approved"}`}>
                    {u.blocked ? "Blocked" : "Active"}
                  </span>
                </td>
                <td>
                  <button
                    className={u.blocked ? "btn btn-primary" : "btn btn-danger"}
                    style={{ padding: "6px 12px" }}
                    onClick={() => handleToggleBlock(u)}
                  >
                    {u.blocked ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
