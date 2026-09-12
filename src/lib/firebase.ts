import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

// Helper to safely read env variables in both Vite (import.meta.env) and Next/Webpack (process.env)
function getEnvVar(viteKey: string, nextKey: string, defaultValue = ""): string {
  const meta = typeof import.meta !== "undefined" ? (import.meta as any) : null;
  if (meta && meta.env && meta.env[viteKey]) {
    return meta.env[viteKey] as string;
  }
  if (typeof process !== "undefined" && process.env && process.env[nextKey]) {
    return process.env[nextKey] as string;
  }
  return defaultValue;
}

const firebaseConfig = {
  apiKey: getEnvVar("VITE_FIREBASE_API_KEY", "NEXT_PUBLIC_FIREBASE_API_KEY", "AIzaSyDummyKeyForDevelopment12345678"),
  authDomain: getEnvVar("VITE_FIREBASE_AUTH_DOMAIN", "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", "goamoments-erp.firebaseapp.com"),
  projectId: getEnvVar("VITE_FIREBASE_PROJECT_ID", "NEXT_PUBLIC_FIREBASE_PROJECT_ID", "goamoments-erp"),
  storageBucket: getEnvVar("VITE_FIREBASE_STORAGE_BUCKET", "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", "goamoments-erp.appspot.com"),
  messagingSenderId: getEnvVar("VITE_FIREBASE_MESSAGING_SENDER_ID", "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", "123456789012"),
  appId: getEnvVar("VITE_FIREBASE_APP_ID", "NEXT_PUBLIC_FIREBASE_APP_ID", "1:123456789012:web:abcdef123456"),
};

export const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

export default app;
