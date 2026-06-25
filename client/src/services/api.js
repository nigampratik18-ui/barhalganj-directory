// client/src/services/api.js
// MAJOR UPDATE: Login is now email + password. Added Forgot Password flow.

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

// Attach session token (if present) to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("bd_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------- Auth ----------
export const sendOtp = (email) => api.post("/auth/send-otp", { email });
export const registerWithOtp = (data) => api.post("/auth/register", data);
export const loginWithPassword = (email, password) => api.post("/auth/login", { email, password });
export const forgotPasswordSendOtp = (email) => api.post("/auth/forgot-password/send-otp", { email });
export const resetPassword = (email, otp, newPassword) =>
  api.post("/auth/forgot-password/reset", { email, otp, newPassword });
export const logout = () => api.post("/auth/logout");
export const getCurrentUser = () => api.get("/auth/me");

// ---------- Shops (public) ----------
export const getAllShops = (params) => api.get("/shops", { params });
export const getFeaturedShops = () => api.get("/shops/featured");
export const getHomeDeliveryShops = () => api.get("/shops/home-delivery");
export const getShopById = (shopId) => api.get(`/shops/${shopId}`);

// ---------- Shop (owner) ----------
export const getMyShop = () => api.get("/shops/owner/me");
export const updateMyShop = (shopId, data) => api.put(`/shops/${shopId}`, data);

// ---------- Products (owner) ----------
export const addProduct = (shopId, data) => api.post("/products", { shopId, ...data });
export const getMyProducts = (shopId) => api.get("/products/mine", { params: { shopId } });
export const updateProduct = (shopId, productId, data) =>
  api.put(`/products/${productId}`, { shopId, ...data });
export const deleteProduct = (shopId, productId) =>
  api.delete(`/products/${productId}`, { data: { shopId } });

// ---------- Offers (public) ----------
export const getLatestOffers = () => api.get("/offers/latest");

// ---------- Offers (owner) ----------
export const addOffer = (shopId, data) => api.post("/offers", { shopId, ...data });
export const getMyOffers = (shopId) => api.get("/offers/mine", { params: { shopId } });
export const updateOffer = (shopId, offerId, data) =>
  api.put(`/offers/${offerId}`, { shopId, ...data });
export const deleteOffer = (shopId, offerId) =>
  api.delete(`/offers/${offerId}`, { data: { shopId } });

// ---------- Admin ----------
export const getPendingShops = () => api.get("/admin/shops/pending");
export const getAllShopsAdmin = () => api.get("/admin/shops");
export const updateShopStatus = (shopId, status) => api.put(`/admin/shops/${shopId}/status`, { status });
export const toggleFeatured = (shopId, isFeatured) =>
  api.put(`/admin/shops/${shopId}/featured`, { isFeatured });
export const toggleVerified = (shopId, isVerified) =>
  api.put(`/admin/shops/${shopId}/verified`, { isVerified });
export const getAllUsersAdmin = () => api.get("/admin/users");
export const setUserBlocked = (uid, blocked) => api.put(`/admin/users/${uid}/block`, { blocked });
export const getAnalytics = () => api.get("/admin/analytics");

export default api;
