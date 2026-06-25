// client/src/components/common/ShopCard.jsx
// PHASE 5 UPDATE: Shows a Home Delivery badge when applicable.

import { Link } from "react-router-dom";

export default function ShopCard({ shop }) {
  const photo = shop.photos?.[0] || "https://placehold.co/300x180?text=Shop+Photo";

  return (
    <Link to={`/shops/${shop.id}`} className="shop-card">
      <img src={photo} alt={shop.shopName} />
      <div className="shop-card-body">
        <div style={{ marginBottom: 6 }}>
          {shop.isVerified && <span className="badge badge-verified">✓ Verified</span>}
          {shop.isFeatured && <span className="badge badge-featured">★ Featured</span>}
          {shop.homeDelivery && <span className="badge badge-delivery">🚲 Delivery</span>}
        </div>
        <h3 style={{ margin: "0 0 4px", fontSize: 16 }}>{shop.shopName}</h3>
        <p className="text-muted" style={{ margin: "0 0 4px", textTransform: "capitalize" }}>
          {shop.category}{shop.subCategory ? ` • ${shop.subCategory}` : ""}
        </p>
        <p className="text-muted" style={{ margin: 0 }}>
          {shop.address}
        </p>
        {shop.distanceKm != null && (
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--primary)", fontWeight: 600 }}>
            📍 {shop.distanceKm} km away
          </p>
        )}
      </div>
    </Link>
  );
}
