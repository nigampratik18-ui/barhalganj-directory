// client/src/pages/Admin/AdminAnalytics.jsx
// PHASE 5: Admin overview — total shops, users, category breakdown,
// most-viewed shops, home delivery shop count.

import { useEffect, useState } from "react";
import { getAnalytics } from "../../services/api";
import { getCategoryMeta } from "../../data/categoryCatalog";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await getAnalytics();
        setData(res.data.analytics);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-muted">Loading...</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (!data) return null;

  return (
    <div>
      <h1>Analytics</h1>

      <div className="grid grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-number">{data.totalShops}</div>
          <div className="stat-label">Total Shops</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{data.approvedShops}</div>
          <div className="stat-label">Approved</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{data.pendingShops}</div>
          <div className="stat-label">Pending Approval</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{data.totalUsers}</div>
          <div className="stat-label">Total Shop Owners</div>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-number">{data.rejectedShops}</div>
          <div className="stat-label">Rejected</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">🚲 {data.homeDeliveryShops}</div>
          <div className="stat-label">Home Delivery Shops</div>
        </div>
      </div>

      <h2>Shops by Category</h2>
      <div className="grid grid-4" style={{ marginBottom: 28 }}>
        {Object.entries(data.categoryBreakdown || {}).map(([key, count]) => {
          const meta = getCategoryMeta(key);
          return (
            <div key={key} className="stat-card" style={{ borderTop: `4px solid ${meta.color}` }}>
              <div className="stat-number">{meta.emoji} {count}</div>
              <div className="stat-label">{meta.label}</div>
            </div>
          );
        })}
      </div>

      <h2>Most Viewed Shops</h2>
      {data.mostViewedShops.length === 0 ? (
        <p className="text-muted">No views yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr><th>Shop Name</th><th>Total Views</th></tr>
          </thead>
          <tbody>
            {data.mostViewedShops.map((s) => (
              <tr key={s.id}>
                <td>{s.shopName}</td>
                <td>{s.totalViews}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
