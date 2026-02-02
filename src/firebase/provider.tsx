/**
 * This file contains the Firebase provider and hooks.
 * It is used to provide the Firebase app, auth, and firestore instances to the
 * rest of the application.
 *
 * It is not intended to be used directly by other components.
 * It is used by the `FirebaseClientProvider` to wrap the entire app.
 */
'use client';

import { createContext, useContext, useMemo } from 'react';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { DocumentReference, Query } from 'firebase/firestore';

type FirebaseContextValue = {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
};

const FirebaseContext = createContext<FirebaseContextValue | undefined>(
  undefined
);

type FirebaseProviderProps = {
  children: React.ReactNode;
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
};

export function FirebaseProvider({
  children,
  app,
  auth,
  firestore,
}: FirebaseProviderProps) {
  const value = useMemo(
    () => ({
      app,
      auth,
      firestore,
    }),
    [app, auth, firestore]
  );

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}

export function useFirebaseApp() {
  return useFirebase().app;
}

export function useAuth() {
  return useFirebase().auth;
}

export function useFirestore() {
  return useFirebase().firestore;
}

/**
 * A hook that memoizes a Firestore query or document reference.
 * This is useful to prevent re-renders when the query or reference changes.
 *
 * @param factory A function that returns a Firestore query or document reference.
 * @param deps An array of dependencies that will cause the factory to be re-run.
 * @returns A memoized Firestore query or document reference.
 */
export function useMemoFirebase<T extends DocumentReference | Query>(
  factory: () => T,
  deps: React.DependencyList
) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}
