import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const hasValue = (value) => typeof value === 'string' && value.trim().length > 0
const looksLikePlaceholder = (value) => value?.includes('your_') || value?.includes('YOUR_')

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const isFirebaseConfigured = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.storageBucket,
  firebaseConfig.messagingSenderId,
  firebaseConfig.appId,
].every((value) => hasValue(value) && !looksLikePlaceholder(value))

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Firestore
export const db = getFirestore(app)

export default app
