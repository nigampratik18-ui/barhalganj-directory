// client/src/pages/Home.jsx
// PHASE 5 MAJOR UPDATE: Adds a "Home Delivery" section (shops offering home
// delivery). Category chips are now colorful cards using the shared catalog.
// Search bar, "shops near you", featured shops, and latest offers remain
// from Phase 4.

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ShopCard from "../components/common/ShopCard";
import { getAllShops, getFeaturedShops, getLatestOffers, getHomeDeliveryShops } from "../services/api";
import { useLocation } from "../hooks/useLocation";
import { CATEGORIES } from "../data/categoryCatalog";

export default function Home() {
  const navigate = useNavigate();
  const { coords, status, requestLocation } = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [featuredShops, setFeaturedShops] = useState([]);
  const [nearbyShops, setNearbyShops] = useState([]);
  const [deliveryShops, setDeliveryShops] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ask for location once when homepage first loads
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [featuredRes, offersRes, deliveryRes] = await Promise.all([
          getFeaturedShops(),
          getLatestOffers(),
          getHomeDeliveryShops(),
        ]);
        setFeaturedShops(featuredRes.data.shops || []);
        setOffers(offersRes.data.offers || []);
        setDeliveryShops(deliveryRes.data.shops || []);
      } catch (err) {
        console.error("Failed to load homepage data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  // Once we have the user's coordinates, fetch nearby shops sorted by distance
  useEffect(() => {
    if (status === "granted" && coords) {
      getAllShops({ lat: coords.lat, lng: coords.lng })
        .then((res) => setNearbyShops((res.data.shops || []).slice(0, 8)))
        .catch((err) => console.error("Failed to load nearby shops:", err));
    }
  }, [status, coords]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/shops?search=${encodeURIComponent(searchTerm)}`);
  }

  return (
    <div>
      {/* Hero + Search */}
      <div className="hero">
        <h1>Find Everything in Barhalganj 🏘️</h1>
        <p>Medical stores, groceries, electronics, restaurants & more — all in one place.</p>
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            placeholder="Search shops..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Search</button>
        </form>

        {status === "idle" || status === "requesting" ? (
          <p style={{ fontSize: 13, marginTop: 14, opacity: 0.9 }}>
            📍 Allow location to see shops nearest to you
          </p>
        ) : status === "denied" ? (
          <p style={{ fontSize: 13, marginTop: 14, opacity: 0.9 }}>
            Location access denied — showing all shops instead.{" "}
            <button onClick={requestLocation} className="hero-link-btn">
              Try again
            </button>
          </p>
        ) : null}
      </div>

      <div className="container">
        {/* Categories — colorful cards */}
        <h2 className="section-title" style={{ marginTop: 32 }}>Browse by Category</h2>
        <div className="category-grid">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.key}
              className="category-card"
              style={{ "--cat-color": cat.color }}
              onClick={() => navigate(`/shops?category=${cat.key}`)}
            >
              <span className="category-card-emoji">{cat.emoji}</span>
              <span className="category-card-label">{cat.label}</span>
            </div>
          ))}
        </div>

        {/* Nearby Shops (only if location granted) */}
        {status === "granted" && nearbyShops.length > 0 && (
          <>
            <h2 className="section-title" style={{ marginTop: 36 }}>📍 Shops Near You</h2>
            <div className="grid grid-4">
              {nearbyShops.map((shop) => (
                <ShopCard key={shop.id} shop={shop} />
              ))}
            </div>
          </>
        )}

        {/* Home Delivery */}
        <h2 className="section-title" style={{ marginTop: 36 }}>🚲 Shops with Home Delivery</h2>
        {loading ? (
          <p className="text-muted">Loading...</p>
        ) : deliveryShops.length === 0 ? (
          <p className="text-muted">No shops offering home delivery yet.</p>
        ) : (
          <div className="grid grid-4">
            {deliveryShops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}

        {/* Featured Shops */}
        <h2 className="section-title" style={{ marginTop: 36 }}>⭐ Featured Shops</h2>
        {loading ? (
          <p className="text-muted">Loading...</p>
        ) : featuredShops.length === 0 ? (
          <p className="text-muted">No featured shops yet.</p>
        ) : (
          <div className="grid grid-4">
            {featuredShops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}

        {/* Latest Offers */}
        <h2 className="section-title" style={{ marginTop: 36 }}>🔥 Latest Offers</h2>
        {offers.length === 0 ? (
          <p className="text-muted">No active offers right now. Check back soon!</p>
        ) : (
          <div className="grid grid-3" style={{ marginBottom: 48 }}>
            {offers.map((offer) => (
              <div key={offer.id} className="card offer-card">
                <span className="badge badge-featured">{offer.discountPercent}% OFF</span>
                <h3 style={{ margin: "10px 0 4px" }}>{offer.title}</h3>
                <p className="text-muted" style={{ margin: 0 }}>
                  Valid till {new Date(offer.validTill).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
