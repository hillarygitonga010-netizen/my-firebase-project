'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

/**
 * A client component that listens for Firestore permission errors and logs them
 * to the console. This is useful for debugging security rules.
 *
 * It is not intended to be used in production, but it is safe to leave it in
 * the codebase. It will only be active in development environments.
 *
 * It is used by the `FirebaseProvider` to listen for errors and is not meant to be
 * used directly.
 *
 * @returns {null} Nothing is rendered by this component.
 */
export function FirebaseErrorListener() {
  useEffect(() => {
    const handlePermissionError = (error: any) => {
      if (process.env.NODE_ENV === 'development') {
        throw error;
      } else {
        // In production, you might want to log this to a service like Sentry
        // or just log it to the console.
        console.error(error);
      }
    };

    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, []);

  return null;
}
