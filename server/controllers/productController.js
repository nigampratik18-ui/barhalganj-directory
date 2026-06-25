// server/controllers/productController.js
// PHASE 3: Shop owner manages their own shop's products (add, view, edit, delete).

const { db } = require("../config/firebase");

/**
 * SHOP OWNER: Add a new product to their own shop.
 * req.shop is set by requireShopOwnership middleware.
 */
async function addProduct(req, res) {
  try {
    const { name, price, image, inStock } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: "Product name and price are required" });
    }

    const productRef = db.collection("products").doc();
    await productRef.set({
      productId: productRef.id,
      shopId: req.shop.id,
      name,
      price,
      image: image || "",
      inStock: inStock !== undefined ? inStock : true,
      createdAt: new Date().toISOString(),
    });

    res.json({ success: true, message: "Product added", productId: productRef.id });
  } catch (err) {
    console.error("addProduct error:", err);
    res.status(500).json({ error: "Failed to add product" });
  }
}

/**
 * SHOP OWNER: Get all products for their own shop.
 */
async function getMyProducts(req, res) {
  try {
    const snapshot = await db.collection("products").where("shopId", "==", req.shop.id).get();
    const products = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, products });
  } catch (err) {
    console.error("getMyProducts error:", err);
    res.status(500).json({ error: "Failed to fetch products" });
  }
}

/**
 * Internal helper: verifies the product belongs to req.shop before edit/delete.
 */
async function getOwnedProductRef(req, res) {
  const { productId } = req.params;
  const productRef = db.collection("products").doc(productId);
  const productDoc = await productRef.get();

  if (!productDoc.exists) {
    res.status(404).json({ error: "Product not found" });
    return null;
  }
  if (productDoc.data().shopId !== req.shop.id) {
    res.status(403).json({ error: "You do not own this product" });
    return null;
  }
  return productRef;
}

/**
 * SHOP OWNER: Edit a product (name, price, image, inStock) — only if owned.
 */
async function updateProduct(req, res) {
  try {
    const productRef = await getOwnedProductRef(req, res);
    if (!productRef) return; // error already sent

    const { name, price, image, inStock } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (price !== undefined) updates.price = price;
    if (image !== undefined) updates.image = image;
    if (inStock !== undefined) updates.inStock = inStock;

    await productRef.update(updates);
    res.json({ success: true, message: "Product updated" });
  } catch (err) {
    console.error("updateProduct error:", err);
    res.status(500).json({ error: "Failed to update product" });
  }
}

/**
 * SHOP OWNER: Delete a product — only if owned.
 */
async function deleteProduct(req, res) {
  try {
    const productRef = await getOwnedProductRef(req, res);
    if (!productRef) return;

    await productRef.delete();
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    console.error("deleteProduct error:", err);
    res.status(500).json({ error: "Failed to delete product" });
  }
}

module.exports = { addProduct, getMyProducts, updateProduct, deleteProduct };
