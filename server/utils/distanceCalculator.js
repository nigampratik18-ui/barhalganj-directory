// server/utils/distanceCalculator.js
// PHASE 4: Calculates distance between two lat/lng points using the
// Haversine formula. Used for the "Allow Location -> show nearby shops" feature.

function toRad(value) {
  return (value * Math.PI) / 180;
}

/**
 * Returns distance in kilometers between two coordinates.
 */
function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10; // round to 1 decimal place
}

/**
 * Takes a list of shops (each with location.lat/lng) and a user's lat/lng,
 * returns the list sorted by nearest first, with a `distanceKm` field added.
 * Shops without a saved location are pushed to the end.
 */
function sortShopsByDistance(shops, userLat, userLng) {
  return shops
    .map((shop) => {
      const lat = shop.location?.lat;
      const lng = shop.location?.lng;
      const distanceKm =
        lat != null && lng != null
          ? calculateDistanceKm(userLat, userLng, lat, lng)
          : null;
      return { ...shop, distanceKm };
    })
    .sort((a, b) => {
      if (a.distanceKm == null) return 1;
      if (b.distanceKm == null) return -1;
      return a.distanceKm - b.distanceKm;
    });
}

module.exports = { calculateDistanceKm, sortShopsByDistance };
