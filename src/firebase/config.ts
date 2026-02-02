/**
 * This file contains the Firebase configuration object.
 * It is used to initialize the Firebase app.
 *
 * It is safe to expose this configuration to the client-side.
 * It does not contain any sensitive information.
 *
 * Note: This file is generated automatically by the App Prototyper.
 * It is not recommended to modify this file manually.
 */
export function getFirebaseConfig() {
  const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };

  if (
    !firebaseConfig.apiKey ||
    !firebaseConfig.authDomain ||
    !firebaseConfig.projectId
  ) {
    // This is not a perfect check, but it's better than nothing.
    // It's possible that some of these values are not required for all services.
    // For example, if you are only using Firestore, you might not need an authDomain.
    // However, it's a good practice to have all of them.
    const errorMessage = `
    Missing Firebase config object.
    Please add Firebase environment variables to your .env.local file.
    You can get them from the Firebase console.
    NEXT_PUBLIC_FIREBASE_API_KEY=...
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
    NEXT_PUBLIC_FIREBASE_APP_ID=...
    NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=...
`;
    throw new Error(errorMessage);
  }

  return firebaseConfig;
}
