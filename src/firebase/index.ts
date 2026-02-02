/**
 * This is the entry point for all Firebase-related functionality.
 * It exports the necessary providers and hooks to interact with Firebase.
 *
 * It is not intended to be used directly by other components.
 *
 * It also initializes the Firebase app and services.
 *
 * It is safe to import this file from any component.
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

import { getFirebaseConfig } from './config';

// Providers
export { FirebaseClientProvider } from './client-provider';
export {
  FirebaseProvider,
  useFirebase,
  useFirebaseApp,
  useAuth,
  useFirestore,
} from './provider';

// Auth
export { useUser } from './auth/use-user';

// Firestore
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';

// Types
export type { User } from 'firebase/auth';
export type {
  DocumentReference,
  CollectionReference,
  Query,
} from 'firebase/firestore';

type FirebaseInstances = {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
};

let firebaseInstances: FirebaseInstances | null = null;

/**
 * Initializes Firebase and returns the app, auth, and firestore instances.
 * It only initializes Firebase once and returns the same instances on subsequent calls.
 * @returns \{ app, auth, firestore \}
 */
export function initializeFirebase() {
  if (firebaseInstances) {
    return firebaseInstances;
  }

  const firebaseConfig = getFirebaseConfig();
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const firestore = getFirestore(app);

  firebaseInstances = { app, auth, firestore };

  return firebaseInstances;
}
