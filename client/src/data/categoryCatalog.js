// client/src/data/categoryCatalog.js
// PHASE 5 MAJOR UPDATE: Predefined catalog per shop category — used for:
//   1. Sub-category tags a shop owner can pick during Manage Shop
//   2. Sample/common products a shop owner can "quick add" with one click
//      in Manage Products (instead of typing everything manually)

export const CATEGORIES = [
  { key: "medical", label: "Medical", emoji: "💊", color: "#e53935" },
  { key: "grocery", label: "Grocery", emoji: "🛒", color: "#43a047" },
  { key: "electronics", label: "Electronics", emoji: "🔌", color: "#1e88e5" },
  { key: "mobile", label: "Mobile Shop", emoji: "📱", color: "#8e24aa" },
  { key: "restaurant", label: "Restaurants", emoji: "🍽️", color: "#fb8c00" },
  { key: "clothing", label: "Clothing", emoji: "👗", color: "#d81b60" },
  { key: "hardware", label: "Hardware", emoji: "🔧", color: "#6d4c41" },
];

export const CATEGORY_CATALOG = {
  medical: {
    subCategories: ["Pharmacy", "Clinic", "Diagnostic Lab", "Ayurvedic Store", "Surgical Supplies"],
    sampleProducts: [
      { name: "Paracetamol 500mg", price: 25 },
      { name: "Hand Sanitizer 100ml", price: 60 },
      { name: "Surgical Mask (Pack of 5)", price: 50 },
      { name: "Digital Thermometer", price: 150 },
      { name: "First Aid Kit", price: 300 },
      { name: "Cough Syrup 100ml", price: 85 },
    ],
  },
  grocery: {
    subCategories: ["Kirana Store", "Supermarket", "Dairy", "Fruits & Vegetables", "Bakery"],
    sampleProducts: [
      { name: "Rice 5kg", price: 350 },
      { name: "Wheat Flour (Atta) 5kg", price: 220 },
      { name: "Sugar 1kg", price: 45 },
      { name: "Cooking Oil 1L", price: 140 },
      { name: "Toor Dal 1kg", price: 130 },
      { name: "Milk 1L", price: 60 },
      { name: "Bread Loaf", price: 40 },
    ],
  },
  electronics: {
    subCategories: ["Home Appliances", "Computer & Laptop", "TV & Audio", "Repair Service", "Accessories"],
    sampleProducts: [
      { name: "LED Bulb 9W", price: 99 },
      { name: "Extension Board", price: 250 },
      { name: "USB Cable", price: 120 },
      { name: "Table Fan", price: 800 },
      { name: "Iron Box", price: 650 },
    ],
  },
  mobile: {
    subCategories: ["Mobile Sales", "Mobile Repair", "Recharge & Bill Pay", "Accessories", "Mobile Insurance"],
    sampleProducts: [
      { name: "Screen Guard", price: 99 },
      { name: "Back Cover", price: 149 },
      { name: "Charger (Type-C)", price: 299 },
      { name: "Earphones", price: 199 },
      { name: "Power Bank 10000mAh", price: 899 },
    ],
  },
  restaurant: {
    subCategories: ["Pure Veg", "Multi-Cuisine", "Fast Food", "Sweets & Bakery", "Tea & Snacks"],
    sampleProducts: [
      { name: "Veg Thali", price: 120 },
      { name: "Paneer Butter Masala", price: 160 },
      { name: "Masala Dosa", price: 70 },
      { name: "Cold Coffee", price: 60 },
      { name: "Samosa (2 pcs)", price: 30 },
    ],
  },
  clothing: {
    subCategories: ["Men's Wear", "Women's Wear", "Kids Wear", "Footwear", "Tailoring"],
    sampleProducts: [
      { name: "Cotton Shirt", price: 499 },
      { name: "Jeans", price: 799 },
      { name: "Saree", price: 1200 },
      { name: "Kids T-Shirt", price: 299 },
      { name: "Sandals", price: 399 },
    ],
  },
  hardware: {
    subCategories: ["Building Material", "Paints", "Plumbing", "Electrical Fittings", "Tools"],
    sampleProducts: [
      { name: "Cement Bag 50kg", price: 380 },
      { name: "Paint 1L", price: 280 },
      { name: "PVC Pipe (per ft)", price: 35 },
      { name: "Hammer", price: 150 },
      { name: "Wire Roll 90m", price: 1100 },
    ],
  },
};

export function getCategoryMeta(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[0];
}
