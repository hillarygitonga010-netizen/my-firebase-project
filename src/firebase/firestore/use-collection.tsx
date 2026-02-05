/**
 * A React hook that listens to a Firestore collection and returns the data.
 * It uses the `useCollection` hook from `react-firebase-hooks/firestore`.
 *
 * Note: This hook is a wrapper around `useCollection` and is not meant to be
 * used directly.
 */
'use client';

import { useCollection as useFirebaseCollection } from 'react-firebase-hooks/firestore';
import type { CollectionReference, DocumentData, Query } from 'firebase/firestore';

import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCollection<T = DocumentData>(ref: CollectionReference<T> | Query<T> | null | undefined) {
  const [snapshot, loading, error] = useFirebaseCollection(ref);

  if (error) {
    const permissionError = new FirestorePermissionError({
      path: ref ? (ref as Query).path : 'unknown',
      operation: 'list',
    });
    errorEmitter.emit('permission-error', permissionError);
  }

  const data = snapshot?.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));

  return { data, loading, error, snapshot };
}
