import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions'; // <-- IDINAGDAG ITO

// Ang iyong Firebase config ay dapat nasa .env file
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// I-export ang mga kailangan nating services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app); // <-- IDINAGDAG ITO

// I-export na rin natin ang collection path para consistent
export const ORDERS_COLLECTION_PATH = `artifacts/${firebaseConfig.projectId}/public/data/orders`;