const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.grantTrial = functions.https.onCall(async (data, context) => {
  if (!context.auth || !context.auth.token.admin) {
    throw new functions.https.HttpsError(
      "permission-denied",
      "ADMIN ONLY"
    );
  }

  const userId = data.userId;

  await admin.firestore().doc(`users/${userId}`).update({
    trial: {
      status: "active",
      endsAt: admin.firestore.Timestamp.fromDate(
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      ),
      grantedBy: context.auth.uid
    }
  });

  return { success: true };
});
const admin = require("firebase-admin");

admin.initializeApp();

const UID = "PASTE_YOUR_ADMIN_UID_HERE";

admin.auth().setCustomUserClaims(UID, { admin: true })
  .then(() => {
    console.log("✅ ADMIN PERMISSION GRANTED");
    process.exit(0);
  })
  .catch(err => {
    console.error("❌ ERROR:", err);
    process.exit(1);
  });
  firebase logout && firebase login
  4/0ASc3gC30vOYQmq8NoMMkc1iuRDXUzkNK2R_vRF9GUOlYQI_QlHu4hDJnCoPQLYECc9iTqw