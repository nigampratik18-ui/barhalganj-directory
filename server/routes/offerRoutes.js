// server/routes/offerRoutes.js
// PHASE 4: Adds a PUBLIC /latest route for the homepage. Shop owner routes
// remain scoped to their OWN shop via requireShopOwnership (from Phase 3).

const express = require("express");
const router = express.Router();
const {
  addOffer,
  getMyOffers,
  updateOffer,
  deleteOffer,
  getLatestOffers,
} = require("../controllers/offerController");
const { verifyAuth, requireShopOwnership } = require("../middleware/authMiddleware");

// Public route — latest offers across all shops (for homepage)
router.get("/latest", getLatestOffers);

// Shop owner routes — only affect their OWN shop's offers
router.post("/", verifyAuth, requireShopOwnership, addOffer);
router.get("/mine", verifyAuth, requireShopOwnership, getMyOffers);
router.put("/:offerId", verifyAuth, requireShopOwnership, updateOffer);
router.delete("/:offerId", verifyAuth, requireShopOwnership, deleteOffer);

module.exports = router;
