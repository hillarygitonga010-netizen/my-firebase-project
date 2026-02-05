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

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// Setup CORS for allowing requests from your web app
const corsHandler = cors({origin: true});

// Helper function to get M-Pesa API access token
const getAccessToken = async (consumerKey: string, consumerSecret: string) => {
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");
  
  const url = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    });
    return response.data.access_token;
  } catch (error: any) {
    console.error("Error getting M-Pesa access token. This is often caused by the Firebase project being on the 'Spark' (free) plan, which blocks outbound network requests. Please upgrade to the 'Blaze' (pay-as-you-go) plan to enable this functionality.", error.message);
    if (error.response) {
        console.error("Safaricom API Error Response:", JSON.stringify(error.response.data, null, 2));
    }
    throw new Error("Could not get M-Pesa access token. Check function logs for details.");
  }
};


// 1. createStkPush Cloud Function
export const createStkPush = functions.https.onRequest((req, res) => {
  corsHandler(req, res, async () => {
    // Defensively check for required environment variables
    const mpesaConfig = functions.config().mpesa;
    if (!mpesaConfig || !mpesaConfig.consumer_key || !mpesaConfig.consumer_secret || !mpesaConfig.shortcode || !mpesaConfig.passkey) {
        console.error("M-Pesa environment variables not set. Please run 'firebase functions:config:set mpesa.key=value' for each required key.");
        res.status(500).json({ error: "Server configuration error. Please contact support." });
        return;
    }
    
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const {phone, amount, plan, uid} = req.body;

    if (!phone || !amount || !uid) {
      res.status(400).json({error: "Missing required fields: phone, amount, uid."});
      return;
    }

    const { consumer_key: consumerKey, consumer_secret: consumerSecret, shortcode: shortCode, passkey } = mpesaConfig;

    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3);
    const password = Buffer.from(`${shortCode}${passkey}${timestamp}`).toString("base64");

    // This should be your publically accessible callback URL
    const callbackUrl = `https://us-central1-${process.env.GCLOUD_PROJECT}.cloudfunctions.net/stkCallback`;
    console.log("Using Callback URL:", callbackUrl);

    try {
      const accessToken = await getAccessToken(consumerKey, consumerSecret);
      const stkUrl = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest";
      
      const response = await axios.post(stkUrl, {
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
      }, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      const {MerchantRequestID, CheckoutRequestID, ResponseCode, ResponseDescription} = response.data;

      if (ResponseCode === "0") {
        // Store transaction details in Firestore
        await db.collection("payments").doc(CheckoutRequestID).set({
          userId: uid,
          phone,
          amount,
          plan,
          checkoutRequestID: CheckoutRequestID,
          merchantRequestID: MerchantRequestID,
          status: "pending",
          timestamp,
        });
        res.status(200).json({message: "STK push initiated successfully."});
      } else {
        throw new Error(ResponseDescription);
      }

    } catch (error: any) {
      console.error("STK Push failed:", error.message);
      if (error.response) {
          console.error("Safaricom API Error Response:", JSON.stringify(error.response.data, null, 2));
      }
      res.status(500).json({error: `Failed to initiate STK push. Reason: ${error.message}`});
    }
  });
});


// 2. stkCallback Cloud Function
export const stkCallback = functions.https.onRequest(async (req, res) => {
    console.log("STK Callback received:", JSON.stringify(req.body, null, 2));

    const callbackData = req.body.Body.stkCallback;
    const {ResultCode, ResultDesc, CheckoutRequestID, CallbackMetadata} = callbackData;

    const paymentRef = db.collection("payments").doc(CheckoutRequestID);

    try {
        if (ResultCode === 0) {
            // Payment was successful
            await paymentRef.update({
                status: "success",
                resultCode: ResultCode,
                resultDesc: ResultDesc,
                callbackMetadata: CallbackMetadata.Item,
            });

            // Get user and upgrade their account
            const paymentDoc = await paymentRef.get();
            const userId = paymentDoc.data()?.userId;
            if (userId) {
                const userRef = db.collection("users").doc(userId);
                await userRef.update({
                    isPremium: true,
                    plan: "Pro",
                });
                console.log(`User ${userId} successfully upgraded to premium.`);
            }
        } else {
            // Payment failed or was cancelled
            await paymentRef.update({
                status: "failed",
                resultCode: ResultCode,
                resultDesc: ResultDesc,
            });
             console.error(`Payment failed for CheckoutRequestID ${CheckoutRequestID}. Reason: ${ResultDesc}`);
        }
        res.status(200).send("Callback processed successfully.");
    } catch (error) {
        console.error("Error processing callback:", error);
        res.status(500).send("Error processing callback.");
    }
});
