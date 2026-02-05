const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

// Helper to get today's date
function todayDateString() {
  return new Date().toISOString().split('T')[0];
}

// Grant Trials - Admin only
exports.grantTrials = functions.https.onCall(async (data, context) => {
  if (!context.auth?.token.admin) {
    throw new functions.https.HttpsError('permission-denied', 'Only admin can grant trials');
  }

  const uid = data.uid;
  if (!uid) throw new functions.https.HttpsError('invalid-argument', 'Missing UID');

  const userRef = admin.firestore().collection('users').doc(uid);

  return admin.firestore().runTransaction(async (tx) => {
    const doc = await tx.get(userRef);
    if (!doc.exists) throw new functions.https.HttpsError('not-found', 'User does not exist');

    const oldMax = doc.data().maxDailyTrials || 2;
    tx.update(userRef, {
      maxDailyTrials: 10,
      dailyTrials: 10,
      lastTrialDate: todayDateString(),
    });

    // Log the action
    const logRef = admin.firestore().collection('trialLogs').doc();
    tx.set(logRef, {
      uid,
      adminUid: context.auth.uid,
      action: 'grantTrials',
      oldValue: oldMax,
      newValue: 10,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { message: 'Trials granted successfully' };
  });
});

// Block/Unblock User - Admin only
exports.setUserBlocked = functions.https.onCall(async (data, context) => {
  if (!context.auth?.token.admin) {
    throw new functions.https.HttpsError('permission-denied', 'Only admin can block/unblock users');
  }

  const uid = data.uid;
  const blocked = data.blocked; // true or false
  if (uid === undefined || blocked === undefined) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing parameters');
  }

  const userRef = admin.firestore().collection('users').doc(uid);

  return admin.firestore().runTransaction(async (tx) => {
    const doc = await tx.get(userRef);
    if (!doc.exists) throw new functions.https.HttpsError('not-found', 'User does not exist');

    tx.update(userRef, { blocked, lastBlockedDate: admin.firestore.FieldValue.serverTimestamp() });

    // Log the action
    const logRef = admin.firestore().collection('blockLogs').doc();
    tx.set(logRef, {
      uid,
      adminUid: context.auth.uid,
      action: blocked ? 'blocked' : 'unblocked',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { message: blocked ? 'User blocked' : 'User unblocked' };
  });
});

// Deduct a trial - Regular user
exports.useTrial = functions.https.onCall(async (data, context) => {
  if (!context.auth?.uid) throw new functions.https.HttpsError('unauthenticated', 'Login required');

  const uid = context.auth.uid;
  const userRef = admin.firestore().collection('users').doc(uid);
  const today = todayDateString();

  return admin.firestore().runTransaction(async (tx) => {
    const doc = await tx.get(userRef);
    if (!doc.exists) throw new functions.https.HttpsError('not-found', 'User does not exist');

    if (doc.data().blocked) {
      throw new functions.https.HttpsError('permission-denied', 'Your account is blocked');
    }

    let dailyTrials = doc.data().dailyTrials || doc.data().maxDailyTrials || 2;
    const lastDate = doc.data().lastTrialDate || '';

    // Reset trials if a new day
    if (lastDate !== today) {
      dailyTrials = doc.data().maxDailyTrials || 2;
    }

    if (dailyTrials <= 0) {
      throw new functions.https.HttpsError('resource-exhausted', 'No trials remaining for today');
    }

    // Deduct 1 trial
    tx.update(userRef, { dailyTrials: dailyTrials - 1, lastTrialDate: today });

    // Log trial usage
    const logRef = admin.firestore().collection('trialLogs').doc();
    tx.set(logRef, {
      uid,
      action: 'trialUsed',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { message: 'Trial used successfully', remaining: dailyTrials - 1 };
  });
});

