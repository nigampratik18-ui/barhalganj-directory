// server/routes/adminRoutes.js
// PHASE 5: All routes here require login AND admin role.

const express = require("express");
const router = express.Router();
const {
  getPendingShops,
  getAllShopsAdmin,
  updateShopStatus,
  toggleFeatured,
  toggleVerified,
  getAllUsers,
  setUserBlocked,
  getAnalytics,
} = require("../controllers/adminController");
const { verifyAuth, requireAdmin } = require("../middleware/authMiddleware");

router.use(verifyAuth, requireAdmin);

router.get("/shops/pending", getPendingShops);
router.get("/shops", getAllShopsAdmin);
router.put("/shops/:shopId/status", updateShopStatus);
router.put("/shops/:shopId/featured", toggleFeatured);
router.put("/shops/:shopId/verified", toggleVerified);

router.get("/users", getAllUsers);
router.put("/users/:uid/block", setUserBlocked);

router.get("/analytics", getAnalytics);

module.exports = router;
