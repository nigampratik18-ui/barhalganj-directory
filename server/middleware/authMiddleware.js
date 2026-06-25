// server/middleware/authMiddleware.js
// PHASE 5 UPDATE: Adds requireAdmin — restricts a route to admin-only access.
// requireShopOwnership (Phase 3) confirms the logged-in shop owner actually
// owns the shop referenced in the request, before letting them edit shop
// details, products, or offers — the core security rule from planning.

const { db } = require("../config/firebase");

async function verifyAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];

    const sessionDoc = await db.collection("sessions").doc(token).get();
    if (!sessionDoc.exists) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }

    const session = sessionDoc.data();
    if (new Date() > new Date(session.expiresAt)) {
      await db.collection("sessions").doc(token).delete();
      return res.status(401).json({ error: "Session expired, please login again" });
    }

    req.user = { uid: session.uid, role: session.role, email: session.email };
    req.token = token;
    next();
  } catch (err) {
    console.error("Auth verification error:", err);
    res.status(500).json({ error: "Authentication failed" });
  }
}

/**
 * Restricts a route to admin-only access. Use AFTER verifyAuth.
 */
function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Admin access only" });
  }
  next();
}

/**
 * Checks that the logged-in shop owner actually owns the shop referenced
 * by req.params.shopId, req.body.shopId, or req.query.shopId. Attaches the
 * verified shop to req.shop for use in the controller.
 * Must be used AFTER verifyAuth.
 *
 * NOTE: GET requests (e.g. getMyProducts, getMyOffers) send shopId as a
 * query parameter since GET requests don't have a body — that's why
 * req.query.shopId is checked too, not just req.params and req.body.
 */
async function requireShopOwnership(req, res, next) {
  try {
    const shopId = req.params.shopId || req.body.shopId || req.query.shopId;
    if (!shopId) {
      return res.status(400).json({ error: "shopId is required" });
    }

    const shopDoc = await db.collection("shops").doc(shopId).get();
    if (!shopDoc.exists) {
      return res.status(404).json({ error: "Shop not found" });
    }

    const shop = shopDoc.data();
    if (shop.ownerId !== req.user.uid) {
      return res.status(403).json({ error: "You do not own this shop" });
    }

    req.shop = { id: shopDoc.id, ...shop };
    next();
  } catch (err) {
    console.error("Ownership check error:", err);
    res.status(500).json({ error: "Ownership verification failed" });
  }
}

module.exports = { verifyAuth, requireAdmin, requireShopOwnership };
