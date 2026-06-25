// client/src/pages/Admin/AllShopsAdmin.jsx
// PHASE 5: Full shop management — change status, toggle Featured/Verified
// (Advertisement Management from planning).

import { useEffect, useState } from "react";
import { getAllShopsAdmin, updateShopStatus, toggleFeatured, toggleVerified } from "../../services/api";

export default function AllShopsAdmin() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await getAllShopsAdmin();
      setShops(res.data.shops || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load shops");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(shopId, status) {
    try {
      await updateShopStatus(shopId, status);
      setShops((prev) => prev.map((s) => (s.id === shopId ? { ...s, status } : s)));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update status");
    }
  }

  async function handleFeaturedToggle(shop) {
    try {
      await toggleFeatured(shop.id, !shop.isFeatured);
      setShops((prev) => prev.map((s) => (s.id === shop.id ? { ...s, isFeatured: !s.isFeatured } : s)));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update featured status");
    }
  }

  async function handleVerifiedToggle(shop) {
    try {
      await toggleVerified(shop.id, !shop.isVerified);
      setShops((prev) => prev.map((s) => (s.id === shop.id ? { ...s, isVerified: !s.isVerified } : s)));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update verified status");
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;

  const filteredShops = filter === "all" ? shops : shops.filter((s) => s.status === filter);

  return (
    <div>
      <h1>All Shops</h1>
      {error && <p className="error-text">{error}</p>}

      <div className="category-scroll" style={{ paddingTop: 0 }}>
        {["all", "approved", "pending", "rejected"].map((f) => (
          <div
            key={f}
            className={`category-chip ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
            style={{ textTransform: "capitalize" }}
          >
            {f}
          </div>
        ))}
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Shop</th><th>Category</th><th>Status</th><th>Featured</th><th>Verified</th><th>Delivery</th><th>Views</th>
          </tr>
        </thead>
        <tbody>
          {filteredShops.map((shop) => (
            <tr key={shop.id}>
              <td>{shop.shopName}</td>
              <td style={{ textTransform: "capitalize" }}>{shop.category}</td>
              <td>
                <select
                  value={shop.status}
                  onChange={(e) => handleStatusChange(shop.id, e.target.value)}
                  style={{ width: "auto", padding: "4px 8px", margin: 0, fontSize: 13 }}
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </td>
              <td>
                <input type="checkbox" checked={!!shop.isFeatured} onChange={() => handleFeaturedToggle(shop)} />
              </td>
              <td>
                <input type="checkbox" checked={!!shop.isVerified} onChange={() => handleVerifiedToggle(shop)} />
              </td>
              <td>{shop.homeDelivery ? "🚲 Yes" : "—"}</td>
              <td>{shop.totalViews || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {filteredShops.length === 0 && (
        <div className="empty-state"><p>No shops in this filter.</p></div>
      )}
    </div>
  );
}
