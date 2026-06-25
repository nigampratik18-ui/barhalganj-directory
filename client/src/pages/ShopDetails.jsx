// client/src/pages/ShopDetails.jsx
// PHASE 4: Full shop details page — photo, description, contact (WhatsApp +
// call), Google Maps link, opening hours, active offers, and products.

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getShopById } from "../services/api";

export default function ShopDetails() {
  const { shopId } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadShop() {
      try {
        const res = await getShopById(shopId);
        setShop(res.data.shop);
        setProducts(res.data.products || []);
        setOffers(res.data.offers || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load shop details");
      } finally {
        setLoading(false);
      }
    }
    loadShop();
  }, [shopId]);

  if (loading) return <div className="container" style={{ paddingTop: 30 }}>Loading...</div>;
  if (error) return <div className="container" style={{ paddingTop: 30 }}><p className="error-text">{error}</p></div>;
  if (!shop) return null;

  const whatsappLink = `https://wa.me/91${shop.phone}?text=${encodeURIComponent(
    `Hi, I found your shop "${shop.shopName}" on Barhalganj Directory.`
  )}`;
  const mapsLink = shop.location
    ? `https://www.google.com/maps?q=${shop.location.lat},${shop.location.lng}`
    : null;

  return (
    <div className="container" style={{ paddingTop: 20, paddingBottom: 40 }}>
      <img
        src={shop.photos?.[0] || "https://placehold.co/800x300?text=Shop+Photo"}
        alt={shop.shopName}
        style={{ width: "100%", maxHeight: 280, objectFit: "cover", borderRadius: 10, marginBottom: 16 }}
      />

      <div style={{ marginBottom: 8 }}>
        {shop.isVerified && <span className="badge badge-verified">✓ Verified</span>}
        {shop.isFeatured && <span className="badge badge-featured">★ Featured</span>}
        {shop.homeDelivery && <span className="badge badge-delivery">🚲 Home Delivery</span>}
      </div>

      <h1 style={{ margin: "0 0 4px" }}>{shop.shopName}</h1>
      <p className="text-muted" style={{ textTransform: "capitalize", marginBottom: 16 }}>
        {shop.category}{shop.subCategory ? ` • ${shop.subCategory}` : ""}
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 24 }}>
        <a href={whatsappLink} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
          💬 WhatsApp
        </a>
        <a href={`tel:${shop.phone}`} className="btn btn-outline">📞 Call {shop.phone}</a>
        {mapsLink && (
          <a href={mapsLink} target="_blank" rel="noreferrer" className="btn btn-outline">
            🗺️ View on Map
          </a>
        )}
      </div>

      {shop.description && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>About</h3>
          <p style={{ margin: 0 }}>{shop.description}</p>
        </div>
      )}

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Details</h3>
        <p><strong>Address:</strong> {shop.address}</p>
        {shop.openingHours?.open && (
          <p><strong>Hours:</strong> {shop.openingHours.open} – {shop.openingHours.close}</p>
        )}
      </div>

      {offers.length > 0 && (
        <>
          <h2>🔥 Current Offers</h2>
          <div className="grid grid-3" style={{ marginBottom: 24 }}>
            {offers.map((offer) => (
              <div key={offer.id} className="card">
                <span className="badge badge-featured">{offer.discountPercent}% OFF</span>
                <h3 style={{ margin: "10px 0 4px" }}>{offer.title}</h3>
                <p className="text-muted" style={{ margin: 0 }}>
                  Valid till {new Date(offer.validTill).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </>
      )}

      <h2>Available Products</h2>
      {products.length === 0 ? (
        <p className="text-muted">No products listed yet.</p>
      ) : (
        <div className="grid grid-4">
          {products.map((product) => (
            <div key={product.id} className="card">
              <img
                src={product.image || "https://placehold.co/200x140?text=Product"}
                alt={product.name}
                style={{ width: "100%", height: 110, objectFit: "cover", borderRadius: 6, marginBottom: 8 }}
              />
              <h4 style={{ margin: "0 0 4px" }}>{product.name}</h4>
              <p style={{ margin: "0 0 6px", fontWeight: 700 }}>₹{product.price}</p>
              <span className={`badge ${product.inStock ? "badge-instock" : "badge-outstock"}`}>
                {product.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
