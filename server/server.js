// server/server.js
// Main entry point for the Barhalganj Directory backend.
// PHASE 5: Admin Panel routes added — shop approvals, owner management,
// analytics, featured/verified toggles.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { db } = require("./config/firebase");
const authRoutes = require("./routes/authRoutes");
const shopRoutes = require("./routes/shopRoutes");
const productRoutes = require("./routes/productRoutes");
const offerRoutes = require("./routes/offerRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);
app.use(express.json({ limit: "10mb" })); // raised for base64 image uploads (photo/product images)

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "Barhalganj Directory API is running" });
});

// Firebase connection test route — confirms Firestore is reachable
app.get("/api/test-firebase", async (req, res) => {
  try {
    await db.collection("_connection_test").limit(1).get();
    res.json({ success: true, message: "Firebase connected successfully" });
  } catch (err) {
    console.error("Firebase connection test failed:", err);
    res.status(500).json({ success: false, error: "Firebase connection failed" });
  }
});

// Phase 2: Auth routes (Email OTP register/login/logout)
app.use("/api/auth", authRoutes);

// Phase 3/4: Shop, Product, Offer routes (owner + public)
app.use("/api/shops", shopRoutes);
app.use("/api/products", productRoutes);
app.use("/api/offers", offerRoutes);

// Phase 5: Admin Panel routes
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

app.listen(PORT, () => {
  console.log(`Barhalganj Directory server running on http://localhost:${PORT}`);
});
