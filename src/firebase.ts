import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyDxN3sz8qHh07y6TJ4oJIF9EFwHsi1wKto",
  authDomain: "name1-name2-fd40f.firebaseapp.com",
  databaseURL: "https://name1-name2-fd40f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "name1-name2-fd40f",
  storageBucket: "name1-name2-fd40f.firebasestorage.app",
  messagingSenderId: "74859402556",
  appId: "1:74859402556:web:7c75770275a12283f0fa39",
  measurementId: "G-XGXSKDFDPB"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const auth = getAuth(app);

// Initialize Analytics correctly considering SSR scenarios
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
