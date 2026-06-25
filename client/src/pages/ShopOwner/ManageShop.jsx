// client/src/pages/ShopOwner/ManageShop.jsx
// PHASE 5 MAJOR UPDATE: Photos can be uploaded OR added via URL (ImageInput
// component). Added sub-category dropdown (from the predefined catalog) and
// a Home Delivery toggle.

import { useEffect, useState } from "react";
import { getMyShop, updateMyShop } from "../../services/api";
import { CATEGORY_CATALOG } from "../../data/categoryCatalog";
import ImageInput from "../../components/common/ImageInput";

export default function ManageShop() {
  const [shop, setShop] = useState(null);
  const [form, setForm] = useState({
    description: "", address: "", phone: "", openHour: "", closeHour: "",
    subCategory: "", homeDelivery: false,
  });
  const [photos, setPhotos] = useState([]);
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await getMyShop();
        const s = res.data.shop;
        setShop(s);
        setForm({
          description: s.description || "",
          address: s.address || "",
          phone: s.phone || "",
          openHour: s.openingHours?.open || "",
          closeHour: s.openingHours?.close || "",
          subCategory: s.subCategory || "",
          homeDelivery: !!s.homeDelivery,
        });
        setPhotos(s.photos || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load shop");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  function addPhotoFromInput(url) {
    if (url && !photos.includes(url)) {
      setPhotos((prev) => [...prev, url]);
    }
    setNewPhotoUrl("");
  }

  function removePhoto(index) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Geolocation not supported on this device");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setShop((prev) => ({
          ...prev,
          location: { lat: position.coords.latitude, lng: position.coords.longitude },
        }));
        setMessage("Location captured. Don't forget to click Save.");
      },
      () => setError("Could not get your location. Please allow location access.")
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await updateMyShop(shop.id, {
        description: form.description,
        address: form.address,
        phone: form.phone,
        photos,
        openingHours: { open: form.openHour, close: form.closeHour },
        location: shop.location || null,
        subCategory: form.subCategory,
        homeDelivery: form.homeDelivery,
      });
      setMessage("Shop details updated successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update shop");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;
  if (!shop) return null;

  const subCategoryOptions = CATEGORY_CATALOG[shop.category]?.subCategories || [];

  return (
    <div>
      <h1>Manage Shop</h1>
      {error && <p className="error-text">{error}</p>}
      {message && <p className="success-text">{message}</p>}

      <form onSubmit={handleSave} className="card">
        <label>Shop Photos</label>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
          {photos.map((photo, i) => (
            <div key={i} style={{ position: "relative" }}>
              <img src={photo} alt="" style={{ width: 90, height: 90, objectFit: "cover", borderRadius: 8 }} />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                className="image-remove-btn"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <ImageInput
          value={newPhotoUrl}
          onChange={(url) => {
            setNewPhotoUrl(url);
            if (url) addPhotoFromInput(url);
          }}
          storagePath={`shops/${shop.id}`}
          label="Add a Photo (upload or paste URL)"
        />

        <label>Sub-Category</label>
        <select name="subCategory" value={form.subCategory} onChange={handleChange}>
          <option value="">— Select —</option>
          {subCategoryOptions.map((sc) => (
            <option key={sc} value={sc}>{sc}</option>
          ))}
        </select>

        <label className="toggle-row">
          <input type="checkbox" name="homeDelivery" checked={form.homeDelivery} onChange={handleChange} />
          <span>🚲 This shop offers Home Delivery</span>
        </label>

        <label>Description</label>
        <textarea
          name="description"
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Tell customers about your shop..."
        />

        <label>Address</label>
        <input name="address" value={form.address} onChange={handleChange} />

        <label>Contact Number</label>
        <input name="phone" value={form.phone} onChange={handleChange} />

        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label>Opening Time</label>
            <input name="openHour" type="time" value={form.openHour} onChange={handleChange} />
          </div>
          <div style={{ flex: 1 }}>
            <label>Closing Time</label>
            <input name="closeHour" type="time" value={form.closeHour} onChange={handleChange} />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <button type="button" className="btn btn-outline" onClick={useMyLocation}>
            📍 {shop.location ? "Update" : "Set"} Shop Location (GPS)
          </button>
          {shop.location && (
            <p className="text-muted" style={{ marginTop: 6 }}>
              Saved: {shop.location.lat.toFixed(5)}, {shop.location.lng.toFixed(5)}
            </p>
          )}
        </div>

        <button className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
