// server/config/firebase.js
// Initializes Firebase Admin SDK using a service account JSON file.
// PHASE 4 UPDATE: Switched from pasting the private key into .env (error-prone
// on Windows — quotes/newlines often get mangled) to reading directly from
// serviceAccountKey.json, which you place in this server/ folder.
// This file is gitignored — never commit it or share it with anyone.

const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const serviceAccountPath = path.join(__dirname, "..", "serviceAccountKey.json");

if (!fs.existsSync(serviceAccountPath)) {
  console.error(
    "\n❌ serviceAccountKey.json not found in the server/ folder.\n" +
      "   Download it from Firebase Console → Project Settings → Service Accounts → Generate New Private Key,\n" +
      "   then place that file in the server/ folder and rename it to serviceAccountKey.json\n"
  );
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccountPath),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}

const db = admin.firestore();
const bucket = admin.storage().bucket();

module.exports = { admin, db, bucket };
