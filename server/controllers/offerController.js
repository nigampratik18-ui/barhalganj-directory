// server/controllers/offerController.js
// Each shop owner can ONLY add/edit/delete offers for their OWN shop.
// req.shop is set by requireShopOwnership middleware (verified before reaching here).
// PHASE 4 UPDATE: Added getLatestOffers — a PUBLIC endpoint that returns
// active offers across ALL approved shops, used on the homepage.

const { db } = require("../config/firebase");

/**
 * SHOP OWNER: Add a new offer for their own shop.
 */
async function addOffer(req, res) {
  try {
    const { title, discountPercent, validFrom, validTill } = req.body;
    if (!title || discountPercent === undefined || !validFrom || !validTill) {
      return res.status(400).json({ error: "Title, discountPercent, validFrom and validTill are required" });
    }

    const offerRef = db.collection("offers").doc();
    await offerRef.set({
      offerId: offerRef.id,
      shopId: req.shop.id, // tied to the verified owner's shop only
      title,
      discountPercent,
      validFrom,
      validTill,
      status: "active",
      createdAt: new Date().toISOString(),
    });

    res.json({ success: true, message: "Offer added", offerId: offerRef.id });
  } catch (err) {
    console.error("addOffer error:", err);
    res.status(500).json({ error: "Failed to add offer" });
  }
}

/**
 * SHOP OWNER: Get only their OWN shop's offers.
 */
async function getMyOffers(req, res) {
  try {
    const snapshot = await db.collection("offers").where("shopId", "==", req.shop.id).get();
    const offers = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, offers });
  } catch (err) {
    console.error("getMyOffers error:", err);
    res.status(500).json({ error: "Failed to fetch offers" });
  }
}

/**
 * Internal helper: confirms the offer belongs to req.shop before edit/delete.
 * This is the key check that stops a shop owner from touching another shop's offer.
 */
async function getOwnedOfferRef(req, res) {
  const { offerId } = req.params;
  const offerRef = db.collection("offers").doc(offerId);
  const offerDoc = await offerRef.get();

  if (!offerDoc.exists) {
    res.status(404).json({ error: "Offer not found" });
    return null;
  }
  if (offerDoc.data().shopId !== req.shop.id) {
    res.status(403).json({ error: "You do not own this offer" });
    return null;
  }
  return offerRef;
}

/**
 * SHOP OWNER: Edit an offer — only if it belongs to their own shop.
 */
async function updateOffer(req, res) {
  try {
    const offerRef = await getOwnedOfferRef(req, res);
    if (!offerRef) return;

    const { title, discountPercent, validFrom, validTill, status } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (discountPercent !== undefined) updates.discountPercent = discountPercent;
    if (validFrom !== undefined) updates.validFrom = validFrom;
    if (validTill !== undefined) updates.validTill = validTill;
    if (status !== undefined) updates.status = status;

    await offerRef.update(updates);
    res.json({ success: true, message: "Offer updated" });
  } catch (err) {
    console.error("updateOffer error:", err);
    res.status(500).json({ error: "Failed to update offer" });
  }
}

/**
 * SHOP OWNER: Delete an offer — only if it belongs to their own shop.
 */
async function deleteOffer(req, res) {
  try {
    const offerRef = await getOwnedOfferRef(req, res);
    if (!offerRef) return;

    await offerRef.delete();
    res.json({ success: true, message: "Offer deleted" });
  } catch (err) {
    console.error("deleteOffer error:", err);
    res.status(500).json({ error: "Failed to delete offer" });
  }
}

/**
 * PUBLIC: Get latest active offers across ALL approved shops (for homepage).
 * Also auto-expires any offers whose validTill date has passed.
 */
async function getLatestOffers(req, res) {
  try {
    const snapshot = await db.collection("offers").where("status", "==", "active").get();
    const now = new Date();

    const offers = [];
    for (const doc of snapshot.docs) {
      const offer = doc.data();
      if (new Date(offer.validTill) < now) {
        // Auto-expire stale offers (fire and forget)
        doc.ref.update({ status: "expired" }).catch((e) => console.error("Failed to expire offer:", e));
        continue;
      }
      offers.push({ id: doc.id, ...offer });
    }

    // Newest first
    offers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, offers });
  } catch (err) {
    console.error("getLatestOffers error:", err);
    res.status(500).json({ error: "Failed to fetch latest offers" });
  }
}

module.exports = { addOffer, getMyOffers, updateOffer, deleteOffer, getLatestOffers };
