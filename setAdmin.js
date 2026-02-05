// This script sets a custom user claim on a Firebase user to grant them admin privileges.
// This is a secure, server-side operation and is the standard way to manage user roles.

// --- INSTRUCTIONS ---
// 1. Install 'firebase-admin':
//    Run `npm install firebase-admin` in your terminal at the project root.
//
// 2. Get Service Account Key:
//    - Go to your Firebase Project Settings > Service accounts.
//    - Click "Generate new private key". A JSON file will be downloaded.
//    - Place this file in your project's root directory and rename it to "serviceAccountKey.json".
//      (This file is included in .gitignore and should NOT be committed to your repository).
//
// 3. Find User UID:
//    - Go to Firebase Console > Authentication > Users.
//    - Copy the "User UID" for the user you want to make an admin.
//
// 4. Set the UID below:
//    - Replace "PUT_USER_UID_HERE" with the UID you copied.
//
// 5. Run the script:
//    - Run `node setAdmin.js` in your terminal from the project root.
//
// 6. CRUCIAL: Log out and log back into the web app for the new role to take effect.
// --------------------


// --- CONFIGURATION ---
const uid = "PUT_USER_UID_HERE"; // <<< PASTE THE USER'S UID HERE
// ---------------------


const admin = require('firebase-admin');
const fs = require('fs');

const serviceAccountPath = './serviceAccountKey.json';

if (!fs.existsSync(serviceAccountPath)) {
  console.error("❌ ERROR: Service account key file not found!");
  console.error(`Please download your service account key from the Firebase Console and save it as 'serviceAccountKey.json' in the project root.`);
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

if (!uid || uid === "PUT_USER_UID_HERE") {
    console.error("❌ ERROR: User UID is not set.");
    console.error("Please edit `setAdmin.js` and replace 'PUT_USER_UID_HERE' with the actual User UID from the Firebase Authentication console.");
    process.exit(1);
}


// Initialize Firebase Admin SDK
try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
} catch(error) {
    console.error("❌ ERROR: Failed to initialize Firebase Admin SDK.", error.message);
    console.log("This can happen if the service account key is invalid or if initializeApp has already been called elsewhere.");
    process.exit(1);
}


// Set admin custom claim for the specified user
admin.auth().setCustomUserClaims(uid, { admin: true })
  .then(() => {
    console.log(`✅ Success! Custom claim 'admin: true' has been set for user UID: ${uid}`);
    console.log("➡️  Next Step: Log out and log back into the web app for the changes to take effect.");
    process.exit(0);
  })
  .catch(error => {
    console.error("❌ ERROR: Failed to set custom claim:", error.message);
    if(error.code === 'auth/user-not-found'){
        console.error(`No user found with the UID '${uid}'. Please double-check the UID in the Firebase Console.`);
    }
    process.exit(1);
  });
