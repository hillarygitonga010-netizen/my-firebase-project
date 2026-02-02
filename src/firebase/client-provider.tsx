/**
 * This provider is responsible for ensuring that Firebase is initialized
 * only once on the client-side.
 *
 * It is used in the root layout of the application to wrap the entire app.
 *
 * It is not intended to be used directly by other components.
 *
 * It also renders the FirebaseErrorListener component, which is used to
 * listen for Firestore permission errors and log them to the console.
 */
'use client';

import { initializeFirebase, useFirebase } from '@/firebase';
import { FirebaseProvider } from '@/firebase/provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { app, auth, firestore } = initializeFirebase();

  return (
    <FirebaseProvider app={app} auth={auth} firestore={firestore}>
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
}
