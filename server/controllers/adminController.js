// server/controllers/adminController.js
// PHASE 5: Admin Panel backend logic.
// All routes using these functions are protected by verifyAuth + requireAdmin
// middleware (declared in routes/adminRoutes.js).

const { db } = require("../config/firebase");

/**
 * Get all shops with status = "pending" (awaiting admin approval)
 */
async function getPendingShops(req, res) {
  try {
    const snapshot = await db.collection("shops").where("status", "==", "pending").get();
    const shops = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, shops });
  } catch (err) {
    console.error("getPendingShops error:", err);
    res.status(500).json({ error: "Failed to fetch pending shops" });
  }
}

/**
 * Get ALL shops (any status) for the admin's full shop management view.
 */
async function getAllShopsAdmin(req, res) {
  try {
    const snapshot = await db.collection("shops").get();
    const shops = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, shops });
  } catch (err) {
    console.error("getAllShopsAdmin error:", err);
    res.status(500).json({ error: "Failed to fetch shops" });
  }
}

/**
 * Approve or reject a pending shop.
 * body: { status: "approved" | "rejected" }
 */
async function updateShopStatus(req, res) {
  try {
    const { shopId } = req.params;
    const { status } = req.body;

    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ error: "Status must be 'approved', 'rejected' or 'pending'" });
    }

    const shopRef = db.collection("shops").doc(shopId);
    const shopDoc = await shopRef.get();
    if (!shopDoc.exists) {
      return res.status(404).json({ error: "Shop not found" });
    }

    await shopRef.update({ status });
    res.json({ success: true, message: `Shop ${status}` });
  } catch (err) {
    console.error("updateShopStatus error:", err);
    res.status(500).json({ error: "Failed to update shop status" });
  }
}

/**
 * Toggle a shop's Featured status (Advertisement Management)
 */
async function toggleFeatured(req, res) {
  try {
    const { shopId } = req.params;
    const { isFeatured } = req.body;

    const shopRef = db.collection("shops").doc(shopId);
    const shopDoc = await shopRef.get();
    if (!shopDoc.exists) {
      return res.status(404).json({ error: "Shop not found" });
    }

    await shopRef.update({ isFeatured: !!isFeatured });
    res.json({ success: true, message: `Shop featured status set to ${!!isFeatured}` });
  } catch (err) {
    console.error("toggleFeatured error:", err);
    res.status(500).json({ error: "Failed to update featured status" });
  }
}

/**
 * Toggle a shop's Verified badge.
 */
async function toggleVerified(req, res) {
  try {
    const { shopId } = req.params;
    const { isVerified } = req.body;

    const shopRef = db.collection("shops").doc(shopId);
    const shopDoc = await shopRef.get();
    if (!shopDoc.exists) {
      return res.status(404).json({ error: "Shop not found" });
    }

    await shopRef.update({ isVerified: !!isVerified });
    res.json({ success: true, message: `Shop verified status set to ${!!isVerified}` });
  } catch (err) {
    console.error("toggleVerified error:", err);
    res.status(500).json({ error: "Failed to update verified status" });
  }
}

/**
 * Get all shop owner users, for the Shop Owner Management screen.
 */
async function getAllUsers(req, res) {
  try {
    const snapshot = await db.collection("users").where("role", "==", "shopOwner").get();
    const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, users });
  } catch (err) {
    console.error("getAllUsers error:", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
}

/**
 * Block or unblock a shop owner's account.
 * body: { blocked: true | false }
 */
async function setUserBlocked(req, res) {
  try {
    const { uid } = req.params;
    const { blocked } = req.body;

    const userSnap = await db.collection("users").where("uid", "==", uid).get();
    if (userSnap.empty) {
      return res.status(404).json({ error: "User not found" });
    }

    await userSnap.docs[0].ref.update({ blocked: !!blocked });
    res.json({ success: true, message: `User ${blocked ? "blocked" : "unblocked"}` });
  } catch (err) {
    console.error("setUserBlocked error:", err);
    res.status(500).json({ error: "Failed to update user status" });
  }
}

/**
 * Get overall analytics: total shops, total users, most viewed shops.
 */
async function getAnalytics(req, res) {
  try {
    const [shopsSnap, usersSnap] = await Promise.all([
      db.collection("shops").get(),
      db.collection("users").get(),
    ]);

    const shops = shopsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const totalShops = shops.length;
    const approvedShops = shops.filter((s) => s.status === "approved").length;
    const pendingShops = shops.filter((s) => s.status === "pending").length;
    const rejectedShops = shops.filter((s) => s.status === "rejected").length;
    const homeDeliveryShops = shops.filter((s) => s.homeDelivery === true).length;
    const totalUsers = usersSnap.size;

    const categoryBreakdown = {};
    shops.forEach((s) => {
      categoryBreakdown[s.category] = (categoryBreakdown[s.category] || 0) + 1;
    });

    const mostViewedShops = [...shops]
      .sort((a, b) => (b.totalViews || 0) - (a.totalViews || 0))
      .slice(0, 10)
      .map((s) => ({ id: s.id, shopName: s.shopName, totalViews: s.totalViews || 0 }));

    res.json({
      success: true,
      analytics: {
        totalShops,
        approvedShops,
        pendingShops,
        rejectedShops,
        homeDeliveryShops,
        totalUsers,
        categoryBreakdown,
        mostViewedShops,
      },
    });
  } catch (err) {
    console.error("getAnalytics error:", err);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
}

module.exports = {
  getPendingShops,
  getAllShopsAdmin,
  updateShopStatus,
  toggleFeatured,
  toggleVerified,
  getAllUsers,
  setUserBlocked,
  getAnalytics,
};
