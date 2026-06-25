// client/src/pages/ShopOwner/Dashboard.jsx
// PHASE 5 UPDATE: Shows Home Delivery badge too.

import { useEffect, useState } from "react";
import { getMyShop, getMyProducts } from "../../services/api";

export default function Dashboard() {
  const [shop, setShop] = useState(null);
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const shopRes = await getMyShop();
        const myShop = shopRes.data.shop;
        setShop(myShop);

        const productsRes = await getMyProducts(myShop.id);
        setProductCount((productsRes.data.products || []).length);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-muted">Loading...</p>;
  if (error) return <p className="error-text">{error}</p>;
  if (!shop) return null;

  const profileFields = [shop.description, shop.photos?.length > 0, shop.openingHours?.open, shop.location];
  const profileCompletion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);

  return (
    <div>
      <h1>Welcome, {shop.shopName}</h1>

      <div style={{ marginBottom: 16 }}>
        <span className={`badge badge-${shop.status}`}>{shop.status}</span>
        {shop.isVerified && <span className="badge badge-verified">✓ Verified</span>}
        {shop.isFeatured && <span className="badge badge-featured">★ Featured</span>}
        {shop.homeDelivery && <span className="badge badge-delivery">🚲 Home Delivery</span>}
      </div>

      {shop.status === "pending" && (
        <div className="card" style={{ background: "#fef3c7", borderColor: "#f9a825", marginBottom: 20 }}>
          Your shop is awaiting admin approval. It won't be visible publicly until approved.
        </div>
      )}
      {shop.status === "rejected" && (
        <div className="card" style={{ background: "#fee2e2", borderColor: "#dc2626", marginBottom: 20 }}>
          Your shop was rejected by the admin. Please update your details or contact support.
        </div>
      )}

      <div className="grid grid-3">
        <div className="stat-card">
          <div className="stat-number">{shop.totalViews || 0}</div>
          <div className="stat-label">Total Views</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{productCount}</div>
          <div className="stat-label">Products Listed</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{profileCompletion}%</div>
          <div className="stat-label">Profile Completion</div>
        </div>
      </div>
    </div>
  );
}
