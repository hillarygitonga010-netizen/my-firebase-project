// A one-time script to grant a user admin privileges.
// Run this script from your project's root directory using `node setAdmin.js`

// =======================================================================
// ========================= INSTRUCTIONS ================================
// =======================================================================

// 1. **SET YOUR ADMIN EMAIL**:
//    Replace 'your-email@example.com' with the email of the user
//    you want to make an admin.
const ADMIN_EMAIL = "hillarygitonga010@gmail.com";

// 2. **GET YOUR SERVICE ACCOUNT KEY**:
//    a. Go to your Firebase project settings -> Service accounts.
//    b. Click "Generate new private key". A JSON file will download.
//    c. Place this file in the ROOT of your project.
//    d. RENAME the file to 'serviceAccountKey.json'.
//    (This file is in .gitignore, so it won't be committed to your repo)

// 3. **RUN THE SCRIPT**:
//    Open your terminal in the project's root directory and run:
//    node setAdmin.js

// 4. **LOG OUT & LOG BACK IN**:
//    This is CRUCIAL. After the script runs successfully, you must
//    log out of the web app and log back in to get the new admin role.

// =======================================================================
// ====================== END OF INSTRUCTIONS ============================
// =======================================================================


const admin = require("firebase-admin");

try {
    const serviceAccount = require("./serviceAccountKey.json");

    if (ADMIN_EMAIL === "your-email@example.com") {
        console.error("\n❌ ERROR: Please edit setAdmin.js and set the ADMIN_EMAIL variable.\n");
        process.exit(1);
    }

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });

    admin.auth().getUserByEmail(ADMIN_EMAIL)
        .then(user => {
            return admin.auth().setCustomUserClaims(user.uid, { admin: true });
        })
        .then(() => {
            console.log(`\n✅ Success! ${ADMIN_EMAIL} has been made an admin.`);
            console.log("➡️  Next Step: You MUST log out and log back into the web application for the change to take effect.\n");
            process.exit(0);
        })
        .catch(error => {
            if (error.code === 'auth/user-not-found') {
                 console.error(`\n❌ ERROR: User with email "${ADMIN_EMAIL}" not found in Firebase Authentication.`);
            } else {
                 console.error("\n❌ An error occurred:", error.message);
            }
            console.log("   Please check the email address and try again.\n");
            process.exit(1);
        });

} catch (error) {
    if (error.code === 'MODULE_NOT_FOUND') {
        console.error("\n❌ ERROR: 'serviceAccountKey.json' not found in the project root.");
        console.error("   Please follow step 2 in the instructions at the top of this script.\n");
    } else {
        console.error("\n❌ An unexpected error occurred:", error.message);
    }
    process.exit(1);
}
