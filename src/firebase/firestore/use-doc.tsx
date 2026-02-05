/**
 * A React hook that listens to a Firestore document and returns the data.
 * It uses the `useDocument` hook from `react-firebase-hooks/firestore`.
 *
 * Note: This hook is a wrapper around `useDocument` and is not meant to be
 * used directly.
 */
'use client';

import { useDocument as useFirebaseDocument } from 'react-firebase-hooks/firestore';
import type { DocumentReference, DocumentData } from 'firebase/firestore';

import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useDoc<T = DocumentData>(ref: DocumentReference<T> | null | undefined) {
  const [snapshot, loading, error] = useFirebaseDocument(ref);

  if (error) {
    const permissionError = new FirestorePermissionError({
      path: ref ? ref.path : 'unknown',
      operation: 'get',
    });
    errorEmitter.emit('permission-error', permissionError);
  }

  const data = snapshot?.exists()
    ? { id: snapshot.id, ...snapshot.data() }
    : undefined;

  return { data, loading, error, snapshot };
}
