import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Validate config in development
if (process.env.NODE_ENV === "development") {
  const missingKeys = Object.entries(firebaseConfig)
    .filter(([key, value]) => !value && key !== "measurementId")
    .map(([key]) => key);
  
  if (missingKeys.length > 0) {
    console.warn(`Missing Firebase configuration keys: ${missingKeys.join(", ")}. Using fallback values which may break functionality.`);
    
    // Inject fallbacks for build process if keys are missing
    firebaseConfig.apiKey = firebaseConfig.apiKey || "AIzaSyDummyKeyForBuildProcessToPass";
    firebaseConfig.authDomain = firebaseConfig.authDomain || "dummy.firebaseapp.com";
    firebaseConfig.projectId = firebaseConfig.projectId || "dummy-project";
    firebaseConfig.storageBucket = firebaseConfig.storageBucket || "dummy.appspot.com";
    firebaseConfig.messagingSenderId = firebaseConfig.messagingSenderId || "123456789";
    firebaseConfig.appId = firebaseConfig.appId || "1:123456789:web:abcdef";
  }
}

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
