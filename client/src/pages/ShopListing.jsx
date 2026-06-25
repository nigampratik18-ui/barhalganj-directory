// client/src/pages/ShopListing.jsx
// PHASE 5 UPDATE: Added a "Home Delivery only" filter toggle, and category
// chips now use the shared colorful catalog.

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ShopCard from "../components/common/ShopCard";
import { getAllShops } from "../services/api";
import { useLocation } from "../hooks/useLocation";
import { CATEGORIES } from "../data/categoryCatalog";

export default function ShopListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { coords, status, requestLocation } = useLocation();

  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const homeDeliveryOnly = searchParams.get("homeDelivery") === "true";

  useEffect(() => {
    async function loadShops() {
      setLoading(true);
      try {
        const params = {};
        if (category) params.category = category;
        if (search) params.search = search;
        if (homeDeliveryOnly) params.homeDelivery = "true";
        if (status === "granted" && coords) {
          params.lat = coords.lat;
          params.lng = coords.lng;
        }
        const res = await getAllShops(params);
        setShops(res.data.shops || []);
      } catch (err) {
        console.error("Failed to load shops:", err);
      } finally {
        setLoading(false);
      }
    }
    loadShops();
  }, [category, search, homeDeliveryOnly, status, coords]);

  function updateParams(updates) {
    const params = {
      category,
      search,
      homeDelivery: homeDeliveryOnly ? "true" : "",
      ...updates,
    };
    Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
    setSearchParams(params);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParams({ search: searchInput });
  }

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 40 }}>
      <h1>All Shops</h1>

      <form onSubmit={handleSearchSubmit} className="search-bar" style={{ margin: "0 0 20px", maxWidth: 500 }}>
        <input
          placeholder="Search shops..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      <div className="category-scroll">
        <div className={`category-chip ${!category ? "active" : ""}`} onClick={() => updateParams({ category: "" })}>
          All
        </div>
        {CATEGORIES.map((cat) => (
          <div
            key={cat.key}
            className={`category-chip ${category === cat.key ? "active" : ""}`}
            onClick={() => updateParams({ category: cat.key })}
          >
            {cat.emoji} {cat.label}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        {status !== "granted" && (
          <button onClick={requestLocation} className="btn btn-outline">
            📍 Sort by nearest to me
          </button>
        )}
        <button
          className={homeDeliveryOnly ? "btn btn-primary" : "btn btn-outline"}
          onClick={() => updateParams({ homeDelivery: homeDeliveryOnly ? "" : "true" })}
        >
          🚲 Home Delivery Only
        </button>
      </div>

      {loading ? (
        <p className="text-muted">Loading shops...</p>
      ) : shops.length === 0 ? (
        <div className="empty-state">
          <p>No shops found. Try a different search or category.</p>
        </div>
      ) : (
        <div className="grid grid-4">
          {shops.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      )}
    </div>
  );
}
