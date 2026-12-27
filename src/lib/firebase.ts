import "client-only";

import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const appName = "krishihaat";
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function getFirebaseAuth() {
  const { apiKey, authDomain, projectId, appId } = firebaseConfig;
  if (![apiKey, authDomain, projectId, appId].every(value => value?.trim())) {
    throw new Error("Firebase Authentication is missing its public web configuration.");
  }

  const app = getApps().find(candidate => candidate.name === appName)
    ?? initializeApp(firebaseConfig, appName);

  return getAuth(app);
}
