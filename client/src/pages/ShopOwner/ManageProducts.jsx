// client/src/pages/ShopOwner/ManageProducts.jsx
// PHASE 5 MAJOR UPDATE: Product image can be uploaded OR pasted as a URL
// (ImageInput component). Added "Quick Add" — sample products from the
// predefined catalog for this shop's category, addable with one click.

import { useEffect, useState } from "react";
import { getMyShop, getMyProducts, addProduct, updateProduct, deleteProduct } from "../../services/api";
import { CATEGORY_CATALOG } from "../../data/categoryCatalog";
import ImageInput from "../../components/common/ImageInput";

export default function ManageProducts() {
  const [shopId, setShopId] = useState(null);
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", image: "" });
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
        setCategory(shopRes.data.shop.category);
        const productsRes = await getMyProducts(id);
        setProducts(productsRes.data.products || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load products");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({ name: product.name, price: product.price, image: product.image || "" });
  }

  function resetForm() {
    setEditingId(null);
    setForm({ name: "", price: "", image: "" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.price) {
      setError("Name and price are required");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(shopId, editingId, { name: form.name, price: Number(form.price), image: form.image });
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? { ...p, name: form.name, price: Number(form.price), image: form.image } : p))
        );
      } else {
        const res = await addProduct(shopId, { name: form.name, price: Number(form.price), image: form.image, inStock: true });
        setProducts((prev) => [...prev, { id: res.data.productId, name: form.name, price: Number(form.price), image: form.image, inStock: true }]);
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function quickAdd(sample) {
    setError("");
    try {
      const res = await addProduct(shopId, { name: sample.name, price: sample.price, image: "", inStock: true });
      setProducts((prev) => [...prev, { id: res.data.productId, name: sample.name, price: sample.price, image: "", inStock: true }]);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add product");
    }
  }

  async function handleDelete(productId) {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteProduct(shopId, productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete product");
    }
  }

  async function toggleStock(product) {
    try {
      await updateProduct(shopId, product.id, { inStock: !product.inStock });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, inStock: !p.inStock } : p)));
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update stock status");
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;

  const sampleProducts = CATEGORY_CATALOG[category]?.sampleProducts || [];
  const existingNames = new Set(products.map((p) => p.name));
  const availableSamples = sampleProducts.filter((s) => !existingNames.has(s.name));

  return (
    <div>
      <h1>Manage Products</h1>
      {error && <p className="error-text">{error}</p>}

      {availableSamples.length > 0 && (
        <div className="card" style={{ marginBottom: 24, background: "#f3f7ff" }}>
          <h3 style={{ marginTop: 0 }}>⚡ Quick Add — Common Products for Your Category</h3>
          <p className="text-muted" style={{ marginTop: -8 }}>Click to add instantly, then edit price/photo later.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {availableSamples.map((s) => (
              <button key={s.name} type="button" className="quick-add-chip" onClick={() => quickAdd(s)}>
                + {s.name} (₹{s.price})
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ marginTop: 0 }}>{editingId ? "Edit Product" : "Add New Product"}</h3>
        <label>Product Name</label>
        <input name="name" value={form.name} onChange={handleChange} placeholder="Paracetamol 500mg" />

        <label>Price (₹)</label>
        <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="25" />

        <ImageInput
          value={form.image}
          onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
          storagePath={`products/${shopId}`}
          label="Product Image (upload or paste URL)"
        />

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>
          )}
        </div>
      </form>

      {products.length === 0 ? (
        <p className="text-muted">No products added yet.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <img src={product.image || "https://placehold.co/50x50"} alt="" style={{ width: 44, height: 44, objectFit: "cover", borderRadius: 6 }} />
                </td>
                <td>{product.name}</td>
                <td>₹{product.price}</td>
                <td>
                  <span
                    className={`badge ${product.inStock ? "badge-instock" : "badge-outstock"}`}
                    style={{ cursor: "pointer" }}
                    onClick={() => toggleStock(product)}
                    title="Click to toggle"
                  >
                    {product.inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </td>
                <td>
                  <button className="btn btn-outline" style={{ marginRight: 6, padding: "6px 10px" }} onClick={() => startEdit(product)}>Edit</button>
                  <button className="btn btn-danger" style={{ padding: "6px 10px" }} onClick={() => handleDelete(product.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
