// server/routes/productRoutes.js
// PHASE 3: All routes require login + shop ownership verification.
// shopId is expected in the request body (sent automatically by the frontend).

const express = require("express");
const router = express.Router();
const {
  addProduct,
  getMyProducts,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { verifyAuth, requireShopOwnership } = require("../middleware/authMiddleware");

router.post("/", verifyAuth, requireShopOwnership, addProduct);
router.get("/mine", verifyAuth, requireShopOwnership, getMyProducts);
router.put("/:productId", verifyAuth, requireShopOwnership, updateProduct);
router.delete("/:productId", verifyAuth, requireShopOwnership, deleteProduct);

module.exports = router;
