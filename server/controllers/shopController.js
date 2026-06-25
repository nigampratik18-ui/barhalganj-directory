// server/controllers/shopController.js
// PHASE 5 UPDATE: Adds homeDelivery filtering + a dedicated "Home Delivery"
// shops endpoint for the homepage, and allows subCategory + homeDelivery to
// be updated from Manage Shop. Public browsing functions (from Phase 4) and
// shop owner functions (from Phase 3) remain.

const { db } = require("../config/firebase");
const { sortShopsByDistance } = require("../utils/distanceCalculator");

/**
 * PUBLIC: Get all approved shops, with optional category filter,
 * optional search by name, optional homeDelivery filter, and optional
 * nearby sorting if lat/lng given.
 * Query params: ?category=medical&search=sharma&lat=25.31&lng=82.97&homeDelivery=true
 */
async function getAllShops(req, res) {
  try {
    const { category, search, lat, lng, homeDelivery } = req.query;

    let query = db.collection("shops").where("status", "==", "approved");
    if (category) {
      query = query.where("category", "==", category);
    }

    const snapshot = await query.get();
    let shops = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (homeDelivery === "true") {
      shops = shops.filter((shop) => shop.homeDelivery === true);
    }

    if (search) {
      const term = search.toLowerCase();
      shops = shops.filter((shop) => shop.shopName.toLowerCase().includes(term));
    }

    if (lat && lng) {
      shops = sortShopsByDistance(shops, parseFloat(lat), parseFloat(lng));
    }

    res.json({ success: true, shops });
  } catch (err) {
    console.error("getAllShops error:", err);
    res.status(500).json({ error: "Failed to fetch shops" });
  }
}

/**
 * PUBLIC: Get single shop details by ID (with its products + active offers),
 * and increment its view count (used for shop owner's "Total Views" stat).
 */
async function getShopById(req, res) {
  try {
    const { shopId } = req.params;
    const shopRef = db.collection("shops").doc(shopId);
    const shopDoc = await shopRef.get();

    if (!shopDoc.exists) {
      return res.status(404).json({ error: "Shop not found" });
    }

    const shop = shopDoc.data();

    // Increment view count (fire and forget — don't block the response)
    shopRef.update({ totalViews: (shop.totalViews || 0) + 1 }).catch((e) =>
      console.error("Failed to increment views:", e)
    );

    const productsSnap = await db.collection("products").where("shopId", "==", shopId).get();
    const products = productsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    const now = new Date();
    const offersSnap = await db
      .collection("offers")
      .where("shopId", "==", shopId)
      .where("status", "==", "active")
      .get();
    const offers = offersSnap.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((offer) => new Date(offer.validTill) >= now);

    res.json({ success: true, shop: { id: shopDoc.id, ...shop }, products, offers });
  } catch (err) {
    console.error("getShopById error:", err);
    res.status(500).json({ error: "Failed to fetch shop details" });
  }
}

/**
 * PUBLIC: Get featured shops (for homepage "Featured Shops" section).
 */
async function getFeaturedShops(req, res) {
  try {
    const snapshot = await db
      .collection("shops")
      .where("status", "==", "approved")
      .where("isFeatured", "==", true)
      .get();

    const shops = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, shops });
  } catch (err) {
    console.error("getFeaturedShops error:", err);
    res.status(500).json({ error: "Failed to fetch featured shops" });
  }
}

/**
 * PUBLIC: Get shops that offer home delivery (for homepage "Home Delivery" section).
 */
async function getHomeDeliveryShops(req, res) {
  try {
    const snapshot = await db
      .collection("shops")
      .where("status", "==", "approved")
      .where("homeDelivery", "==", true)
      .get();

    const shops = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, shops });
  } catch (err) {
    console.error("getHomeDeliveryShops error:", err);
    res.status(500).json({ error: "Failed to fetch home delivery shops" });
  }
}

/**
 * SHOP OWNER: Get their own shop's full details (for the dashboard).
 */
async function getMyShop(req, res) {
  try {
    const snapshot = await db.collection("shops").where("ownerId", "==", req.user.uid).get();
    if (snapshot.empty) {
      return res.status(404).json({ error: "No shop found for this account" });
    }
    const shopDoc = snapshot.docs[0];
    res.json({ success: true, shop: { id: shopDoc.id, ...shopDoc.data() } });
  } catch (err) {
    console.error("getMyShop error:", err);
    res.status(500).json({ error: "Failed to fetch your shop" });
  }
}

/**
 * SHOP OWNER: Update their own shop's details — photos, description,
 * timings, contact, location, sub-category, and home delivery availability.
 * Protected by requireShopOwnership middleware, so req.shop is already
 * verified to belong to req.user.
 */
async function updateShop(req, res) {
  try {
    const { description, address, photos, openingHours, phone, location, subCategory, homeDelivery } = req.body;

    const updates = {};
    if (description !== undefined) updates.description = description;
    if (address !== undefined) updates.address = address;
    if (photos !== undefined) updates.photos = photos;
    if (openingHours !== undefined) updates.openingHours = openingHours;
    if (phone !== undefined) updates.phone = phone;
    if (location !== undefined) updates.location = location;
    if (subCategory !== undefined) updates.subCategory = subCategory;
    if (homeDelivery !== undefined) updates.homeDelivery = !!homeDelivery;

    await db.collection("shops").doc(req.shop.id).update(updates);
    res.json({ success: true, message: "Shop updated successfully" });
  } catch (err) {
    console.error("updateShop error:", err);
    res.status(500).json({ error: "Failed to update shop" });
  }
}

module.exports = {
  getAllShops,
  getShopById,
  getFeaturedShops,
  getHomeDeliveryShops,
  getMyShop,
  updateShop,
};
