/**
 * Import function triggers from their respective submodules:
 *
 * import {onCall} from "firebase-functions/v2/https";
 * import {onDocumentWritten} from "firebase-functions/v2/firestore";
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import axios from "axios";
import * as cors from "cors";
import * as dayjs from "dayjs";
import * as utc from "dayjs/plugin/utc";
import * as timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// Setup CORS for allowing requests from your web app
const corsHandler = cors({origin: true});

// Helper function to get M-Pesa API access token
const getAccessToken = async (consumerKey: string, consumerSecret: string) => {
  console.log("Attempting to get M-Pesa access token...");
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
  
  const url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });
    console.log("Successfully retrieved M-Pesa access token.");
    return response.data.access_token;
  } catch (error: any) {
    console.error("CRITICAL: Error getting M-Pesa access token.");
    if (!error.response) {
        // This block is highly indicative of a networking issue, e.g., Firebase Spark Plan limitations.
        console.error("The request to Safaricom failed without a response. This is common on the Firebase Spark plan, which blocks outbound network requests.");
        console.error("Error details:", error.message, "Error code:", error.code);
        throw new Error("Could not connect to M-Pesa API. Please check function logs and ensure your Firebase project is on the Blaze (pay-as-you-go) plan.");
    } else {
        // This block means we connected to Safaricom, but they returned an error.
        console.error("Safaricom API returned an error. Status:", error.response.status);
        console.error("Response:", JSON.stringify(error.response.data, null, 2));
        throw new Error(`M-Pesa API error: ${error.response.data.errorMessage || error.response.statusText}`);
    }
  }
};


// 1. createStkPush Cloud Function
export const createStkPush = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    console.log("createStkPush function invoked.");

    if (req.method !== "POST") {
      console.log(`Method Not Allowed: ${req.method}`);
      res.status(405).send("Method Not Allowed");
      return;
    }

    console.log("Request body:", JSON.stringify(req.body, null, 2));

    const mpesaConfig = functions.config().mpesa;
    if (!mpesaConfig || !mpesaConfig.consumer_key || !mpesaConfig.consumer_secret || !mpesaConfig.shortcode || !mpesaConfig.passkey) {
        console.error("FATAL: M-Pesa environment variables not set. Please run 'firebase functions:config:set mpesa.key=value' for each required key.");
        res.status(500).json({ error: "Server configuration error. M-Pesa credentials are not set. Please contact support." });
        return;
    }
    console.log("M-Pesa config found.");
    
    const {phone, amount, plan, uid} = req.body;

    if (!phone || !amount || !uid) {
        console.error("Bad Request: Missing required fields.", { phone: !!phone, amount: !!amount, uid: !!uid });
        res.status(400).json({error: "Missing required fields: phone, amount, uid."});
        return;
    }
    console.log("Request body validated.");

    const { consumer_key: consumerKey, consumer_secret: consumerSecret, shortcode: shortCode, passkey } = mpesaConfig;

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3);
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64");

    const callbackUrl = `https://us-central1-${process.env.GCLOUD_PROJECT}.cloudfunctions.net/stkCallback`;
    console.log("Using Callback URL:", callbackUrl);

    try {
      const accessToken = await getAccessToken(consumerKey, consumerSecret);
      const stkUrl = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
      
      const stkData = {
        BusinessShortCode: shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: phone,
        PartyB: shortCode,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: "HillTechPremium",
        TransactionDesc: `Premium Subscription for ${plan}`,
      };
      
      console.log("Attempting to initiate STK Push with data:", JSON.stringify(stkData, null, 2));
      const response = await axios.post(stkUrl, stkData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      const {MerchantRequestID, CheckoutRequestID, ResponseCode, ResponseDescription} = response.data;
      console.log("STK Push initiated. Safaricom Response:", JSON.stringify(response.data, null, 2));

      if (ResponseCode === "0") {
        console.log(`STK Push successful. Saving payment details to Firestore for CheckoutRequestID: ${CheckoutRequestID}`);
        await db.collection("payments").doc(CheckoutRequestID).set({
          userId: uid,
          phone,
          amount,
          plan,
          checkoutRequestID: CheckoutRequestID,
          merchantRequestID: MerchantRequestID,
          status: "pending",
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });
        res.status(200).json({message: "STK push initiated successfully. Please check your phone."});
      } else {
        console.error(`STK Push was accepted but returned a non-zero ResponseCode: ${ResponseCode} - ${ResponseDescription}`);
        throw new Error(ResponseDescription);
      }

    } catch (error: any) {
        console.error("STK Push failed:", error.message);
        // If the error doesn't have a 'response' object, it's likely a network error before we even reached Safaricom's servers
        if (!error.response) {
             console.error("The error indicates a network failure before receiving a response from the M-Pesa API.");
             console.error("This is very often caused by the Firebase project being on the 'Spark' (free) plan, which blocks all outbound network requests.");
             res.status(500).json({
                 error: "A server-side network error occurred. To enable payments, please upgrade your Firebase project to the Blaze (pay-as-you-go) plan.",
                 detail: error.message
             });
        } else {
            // An error with a 'response' object means Safaricom's API responded with an error status code.
            console.error("Underlying Safaricom API Error Response:", JSON.stringify(error.response.data, null, 2));
            res.status(500).json({
                error: `Failed to initiate STK push. M-Pesa API returned an error.`,
                detail: error.response.data.errorMessage || error.message
            });
        }
    }
  });
});


// 2. stkCallback Cloud Function
export const stkCallback = functions.https.onRequest(async (req, res) => {
    console.log("STK Callback received:", JSON.stringify(req.body, null, 2));

    const callbackData = req.body.Body.stkCallback;
    
    if (!callbackData || !callbackData.CheckoutRequestID) {
        console.log("Callback received without CheckoutRequestID. Ignoring.");
        res.status(200).send("Callback processed (ignored).");
        return;
    }

    const {ResultCode, ResultDesc, CheckoutRequestID, CallbackMetadata} = callbackData;

    const paymentRef = db.collection("payments").doc(CheckoutRequestID);

    try {
        if (ResultCode === 0) {
            console.log(`Payment successful for ${CheckoutRequestID}. Updating Firestore.`);
            await paymentRef.update({
                status: "success",
                resultCode: ResultCode,
                resultDesc: ResultDesc,
                callbackMetadata: CallbackMetadata?.Item,
            });

            const paymentDoc = await paymentRef.get();
            const paymentData = paymentDoc.data();
            
            if (paymentData && paymentData.userId) {
                const userRef = db.collection("users").doc(paymentData.userId);
                await userRef.update({
                    isPremium: true,
                    plan: "Pro",
                    // Also upgrade their trial system upon successful payment
                    maxDailyTrials: 10,
                    dailyTrials: 10,
                });
                console.log(`User ${paymentData.userId} successfully upgraded to premium.`);
            } else {
                 console.error(`Could not find user ID on payment document for ${CheckoutRequestID}. Cannot upgrade account.`);
            }
        } else {
            console.log(`Payment failed for ${CheckoutRequestID}. ResultCode: ${ResultCode}, Desc: ${ResultDesc}`);
            await paymentRef.update({
                status: "failed",
                resultCode: ResultCode,
                resultDesc: ResultDesc,
            });
             console.error(`Payment failed for CheckoutRequestID ${CheckoutRequestID}. Reason: ${ResultDesc}`);
        }
        res.status(200).send("Callback processed successfully.");
    } catch (error) {
        console.error(`Error processing callback for ${CheckoutRequestID}:`, error);
        res.status(500).send("Error processing callback.");
    }
});


// 3. useTrial Callable Function
export const useTrial = functions.https.onCall(async (_, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError("unauthenticated", "You must be logged in to use a trial.");
    }

    const uid = context.auth.uid;
    const userRef = db.collection("users").doc(uid);
    const today = dayjs().tz("Africa/Nairobi").startOf("day");

    return db.runTransaction(async (transaction) => {
        const userDoc = await transaction.get(userRef);

        if (!userDoc.exists) {
            throw new functions.https.HttpsError("not-found", "User document not found.");
        }

        const userData = userDoc.data()!;
        let { dailyTrials, maxDailyTrials, lastTrialDate } = userData;
        const lastTrialDay = lastTrialDate ? dayjs(lastTrialDate.toDate()).tz("Africa/Nairobi").startOf("day") : null;
        
        // Initialize trial fields if they don't exist
        maxDailyTrials = maxDailyTrials ?? 2;
        
        // Reset trials if it's a new day
        if (!lastTrialDay || lastTrialDay.isBefore(today)) {
            dailyTrials = maxDailyTrials;
        }

        dailyTrials = dailyTrials ?? maxDailyTrials;

        if (dailyTrials <= 0) {
            throw new functions.https.HttpsError("permission-denied", "You are out of daily trials. Please upgrade or try again tomorrow.");
        }
        
        const oldValue = dailyTrials;
        const newValue = dailyTrials - 1;

        transaction.update(userRef, {
            dailyTrials: newValue,
            lastTrialDate: admin.firestore.FieldValue.serverTimestamp(),
        });
        
        // Log the trial usage
        const logRef = db.collection("trialLogs").doc();
        transaction.set(logRef, {
            uid,
            action: "trialUsed",
            oldValue,
            newValue,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });

        return { success: true, remainingTrials: newValue };
    });
});


// 4. grantUpgradedTrials Callable Function
export const grantUpgradedTrials = functions.https.onCall(async (data, context) => {
    // 1. Authentication & Authorization check
    if (!context.auth || context.auth.token.admin !== true) {
        throw new functions.https.HttpsError(
            "permission-denied",
            "You must be an admin to perform this action."
        );
    }
    
    // 2. Input Validation
    const { uid } = data;
    if (!uid) {
        throw new functions.https.HttpsError(
            "invalid-argument",
            "The function must be called with a 'uid' for the target user."
        );
    }

    const userRef = db.collection("users").doc(uid);
    
    try {
        const resultMessage = await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);

            if (!userDoc.exists) {
                // This error will be caught by the outer catch block
                throw new functions.https.HttpsError("not-found", "The specified user does not exist.");
            }

            const userData = userDoc.data()!;
            const oldValue = userData.maxDailyTrials ?? 2;
            
            // Idempotency check: if already upgraded, do nothing and return a specific message.
            if (oldValue === 10) {
                return `User ${uid} is already upgraded. No action taken.`;
            }
            
            // Update user document and create an audit log entry.
            transaction.update(userRef, {
                dailyTrials: 10,
                maxDailyTrials: 10,
            });

            const logRef = db.collection("trialLogs").doc();
            transaction.set(logRef, {
                uid: context.auth!.uid,      // The admin performing the action
                targetUid: uid,             // The user being upgraded
                action: "upgrade",
                oldValue: oldValue,
                newValue: 10,
                timestamp: admin.firestore.FieldValue.serverTimestamp(),
            });

            return `User ${uid} has been successfully upgraded to 10 daily trials.`;
        });
        
        console.log(resultMessage);
        return { success: true, message: resultMessage };

    } catch (error: any) {
        console.error(`Error in grantUpgradedTrials for user ${uid}:`, error);
        
        // Re-throw HttpsError so it's sent to the client correctly
        if (error instanceof functions.https.HttpsError) {
          throw error;
        }

        // For any other unexpected errors, throw a generic internal error
        throw new functions.https.HttpsError("internal", "An unexpected error occurred while upgrading trials. Please check function logs.");
    }
});


// 5. beforeUserSignIn Auth Blocking Function
export const beforeUserSignIn = functions.auth.user().beforeSignIn(async (user) => {
  const userRef = db.collection("users").doc(user.uid);
  
  try {
    const userDoc = await userRef.get();
    
    if (userDoc.exists && userDoc.data()?.status === "Blocked") {
      throw new functions.https.HttpsError(
        "permission-denied",
        "Your account has been blocked by an administrator. Please contact support."
      );
    }
    return; // Allow login
  } catch (error: any) {
    if (error instanceof functions.https.HttpsError) {
      throw error;
    }
    console.error(`Error checking user status for ${user.uid}:`, error);
    throw new functions.https.HttpsError(
      "internal",
      "An unexpected error occurred during login. Please try again."
    );
  }
});


// 6. toggleUserBlock Callable Function
export const toggleUserBlock = functions.https.onCall(async (data, context) => {
    // 1. Authentication & Authorization check
    if (!context.auth || context.auth.token.admin !== true) {
        throw new functions.https.HttpsError(
            "permission-denied",
            "You must be an admin to perform this action."
        );
    }

    // 2. Input Validation
    const { targetUid, newStatus } = data;
    if (!targetUid || (newStatus !== 'Blocked' && newStatus !== 'Active')) {
        throw new functions.https.HttpsError(
            "invalid-argument",
            "The function must be called with a 'targetUid' and a 'newStatus' of 'Blocked' or 'Active'."
        );
    }
    
    if (targetUid === context.auth.uid) {
        throw new functions.https.HttpsError(
            "invalid-argument",
            "Admins cannot block themselves."
        );
    }

    const userRef = db.collection("users").doc(targetUid);
    const adminUid = context.auth.uid;
    const action = newStatus === 'Blocked' ? 'blocked' : 'unblocked';

    try {
        // First, check if the user exists before proceeding
        const userDoc = await userRef.get();
        if (!userDoc.exists) {
            throw new functions.https.HttpsError("not-found", "The specified user to block or unblock does not exist.");
        }

        // Update status and log in one atomic transaction
        await db.runTransaction(async (transaction) => {
            const logRef = db.collection("blockLogs").doc();
            transaction.update(userRef, { status: newStatus });
            transaction.set(logRef, {
                uid: targetUid,
                action: action,
                adminUid: adminUid,
                timestamp: admin.firestore.FieldValue.serverTimestamp(),
            });
        });

        console.log(`User ${targetUid} status updated to ${newStatus}. Log entry created.`);

        // After successfully blocking, revoke refresh tokens to invalidate current sessions.
        // This is done outside the transaction as it's an Auth action, not Firestore.
        if (newStatus === 'Blocked') {
            await admin.auth().revokeRefreshTokens(targetUid);
            console.log(`Refresh tokens revoked for user ${targetUid}.`);
        }
        
        return { success: true, message: `User has been successfully ${action}.` };

    } catch (error: any) {
        console.error(`Error in toggleUserBlock for user ${targetUid} by admin ${adminUid}:`, error);

        // Re-throw HttpsError so it's sent to the client correctly
        if (error instanceof functions.https.HttpsError) {
          throw error;
        }

        // For any other unexpected errors, throw a generic internal error
        throw new functions.https.HttpsError("internal", "An unexpected error occurred. Please check the function logs for details.");
    }
});
