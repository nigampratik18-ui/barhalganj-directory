// server/routes/shopRoutes.js
// PHASE 5: Adds /home-delivery public route.
// IMPORTANT: specific paths like /featured, /home-delivery, and /owner/me
// must be declared BEFORE the generic /:shopId route, otherwise Express
// would treat those words as a shopId.

const express = require("express");
const router = express.Router();
const {
  getAllShops,
  getShopById,
  getFeaturedShops,
  getHomeDeliveryShops,
  getMyShop,
  updateShop,
} = require("../controllers/shopController");
const { verifyAuth, requireShopOwnership } = require("../middleware/authMiddleware");

// Public routes
router.get("/", getAllShops);                       // GET /api/shops?category=&search=&lat=&lng=&homeDelivery=
router.get("/featured", getFeaturedShops);           // GET /api/shops/featured
router.get("/home-delivery", getHomeDeliveryShops);  // GET /api/shops/home-delivery

// Shop owner routes
router.get("/owner/me", verifyAuth, getMyShop);
router.put("/:shopId", verifyAuth, requireShopOwnership, updateShop);

// Public route (must come after the specific paths above)
router.get("/:shopId", getShopById);                 // GET /api/shops/:shopId

module.exports = router;
