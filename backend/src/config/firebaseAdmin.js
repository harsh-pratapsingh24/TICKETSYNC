// Firebase Admin is optional. It's only needed to verify ID tokens issued to
// the React app (src/config/firebase.js on the frontend). If the three
// FIREBASE_* env vars aren't set, verifyFirebaseToken() always returns null
// and the API simply falls back to local JWT auth (used by the static site).
const env = require("./env");

let adminApp = null;

function getFirebaseAdmin() { 
  if (adminApp) return adminApp;
  if (!env.FIREBASE_PROJECT_ID || !env.FIREBASE_CLIENT_EMAIL || !env.FIREBASE_PRIVATE_KEY) {
    return null;
  }
  // Required lazily so the module never has to be installed for local-auth-only setups.
  const admin = require("firebase-admin");
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: env.FIREBASE_PRIVATE_KEY,
      }),
    });
  }
  adminApp = admin;
  return adminApp;
}

/** Returns decoded Firebase token payload, or null if Firebase isn't configured or the token is invalid. */
async function verifyFirebaseToken(idToken) {
  const admin = getFirebaseAdmin();
  if (!admin) return null;
  try {
    return await admin.auth().verifyIdToken(idToken);
  } catch (err) {
    return null;
  }
}

module.exports = { getFirebaseAdmin, verifyFirebaseToken };
