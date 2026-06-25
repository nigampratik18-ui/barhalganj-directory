// client/src/pages/Admin/ShopApprovals.jsx
// PHASE 5: Admin reviews pending shops and approves or rejects them.

import { useEffect, useState } from "react";
import { getPendingShops, updateShopStatus } from "../../services/api";

export default function ShopApprovals() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const res = await getPendingShops();
      setShops(res.data.shops || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load pending shops");
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(shopId, status) {
    setActingId(shopId);
    setError("");
    try {
      await updateShopStatus(shopId, status);
      setShops((prev) => prev.filter((s) => s.id !== shopId));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update shop status");
    } finally {
      setActingId(null);
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;

  return (
    <div>
      <h1>Shop Approvals</h1>
      <p className="text-muted">New shops wait here until you approve them — they won't appear on the public site otherwise.</p>
      {error && <p className="error-text">{error}</p>}

      {shops.length === 0 ? (
        <div className="empty-state"><p>No pending shops right now. 🎉</p></div>
      ) : (
        <div className="grid grid-3">
          {shops.map((shop) => (
            <div key={shop.id} className="card">
              <img
                src={shop.photos?.[0] || "https://placehold.co/280x140?text=No+Photo"}
                alt={shop.shopName}
                style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, marginBottom: 10 }}
              />
              <h3 style={{ margin: "0 0 4px" }}>{shop.shopName}</h3>
              <p className="text-muted" style={{ margin: "0 0 4px", textTransform: "capitalize" }}>
                {shop.category} {shop.subCategory && `• ${shop.subCategory}`}
              </p>
              <p className="text-muted" style={{ margin: "0 0 10px" }}>{shop.address}</p>
              <p style={{ margin: "0 0 10px", fontSize: 13 }}>📞 {shop.phone}</p>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={actingId === shop.id}
                  onClick={() => handleDecision(shop.id, "approved")}
                >
                  ✓ Approve
                </button>
                <button
                  className="btn btn-danger"
                  style={{ flex: 1 }}
                  disabled={actingId === shop.id}
                  onClick={() => handleDecision(shop.id, "rejected")}
                >
                  ✕ Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
