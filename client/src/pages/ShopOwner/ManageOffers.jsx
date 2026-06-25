// client/src/pages/ShopOwner/ManageOffers.jsx
// PHASE 3: Shop owner can only see/add/edit/delete offers for THEIR OWN shop.
// The backend enforces this via requireShopOwnership middleware — this page
// always passes the logged-in owner's shopId, so there's no way to touch
// another shop's offers even if someone tampers with the frontend.

import { useEffect, useState } from "react";
import { getMyShop, getMyOffers, addOffer, updateOffer, deleteOffer } from "../../services/api";

export default function ManageOffers() {
  const [shopId, setShopId] = useState(null);
  const [offers, setOffers] = useState([]);
  const [form, setForm] = useState({ title: "", discountPercent: "", validFrom: "", validTill: "" });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const shopRes = await getMyShop();
        const id = shopRes.data.shop.id;
        setShopId(id);
        const offersRes = await getMyOffers(id);
        setOffers(offersRes.data.offers || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load offers");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(offer) {
    setEditingId(offer.id);
    setForm({
      title: offer.title,
      discountPercent: offer.discountPercent,
      validFrom: offer.validFrom?.slice(0, 10) || "",
      validTill: offer.validTill?.slice(0, 10) || "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ title: "", discountPercent: "", validFrom: "", validTill: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.title || !form.discountPercent || !form.validFrom || !form.validTill) {
      setError("All fields are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        discountPercent: Number(form.discountPercent),
        validFrom: new Date(form.validFrom).toISOString(),
        validTill: new Date(form.validTill).toISOString(),
      };
      if (editingId) {
        await updateOffer(shopId, editingId, payload);
        setOffers((prev) => prev.map((o) => (o.id === editingId ? { ...o, ...payload } : o)));
      } else {
        const res = await addOffer(shopId, payload);
        setOffers((prev) => [...prev, { id: res.data.offerId, ...payload, status: "active" }]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save offer");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(offerId) {
    if (!window.confirm("Delete this offer?")) return;
    try {
      await deleteOffer(shopId, offerId);
      setOffers((prev) => prev.filter((o) => o.id !== offerId));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete offer");
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;

  return (
    <div>
      <h1>Manage Offers</h1>
      <p className="text-muted">These offers belong only to your shop and will appear publicly once the public website (Phase 4) is built.</p>
      {error && <p className="error-text">{error}</p>}

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Edit Offer" : "Add New Offer"}</h3>
        <label>Offer Title</label>
        <input name="title" value={form.title} onChange={handleChange} placeholder="20% off on all medicines" />

        <label>Discount (%)</label>
        <input name="discountPercent" type="number" value={form.discountPercent} onChange={handleChange} placeholder="20" />

        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label>Valid From</label>
            <input name="validFrom" type="date" value={form.validFrom} onChange={handleChange} />
          </div>
          <div style={{ flex: 1 }}>
            <label>Valid Till</label>
            <input name="validTill" type="date" value={form.validTill} onChange={handleChange} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Offer" : "Add Offer"}
          </button>
          {editingId && <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>}
        </div>
      </form>

      {offers.length === 0 ? (
        <p className="text-muted">No offers added yet.</p>
      ) : (
        <div className="grid grid-3">
          {offers.map((offer) => (
            <div key={offer.id} className="card">
              <span className={`badge ${offer.status === "active" ? "badge-instock" : "badge-outstock"}`}>
                {offer.status}
              </span>
              <h3 style={{ margin: "10px 0 4px" }}>{offer.title}</h3>
              <p style={{ margin: "0 0 4px" }}>{offer.discountPercent}% OFF</p>
              <p className="text-muted" style={{ margin: "0 0 10px" }}>
                {new Date(offer.validFrom).toLocaleDateString()} – {new Date(offer.validTill).toLocaleDateString()}
              </p>
              <button className="btn btn-outline" style={{ marginRight: 6, padding: "6px 10px" }} onClick={() => startEdit(offer)}>Edit</button>
              <button className="btn btn-danger" style={{ padding: "6px 10px" }} onClick={() => handleDelete(offer.id)}>Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
