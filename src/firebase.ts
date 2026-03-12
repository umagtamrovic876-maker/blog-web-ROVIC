import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyAewq8P3jqEQIqtCpX3E3uihB7Ch4afnE4",
  authDomain: "name1-name2-dd3f8.firebaseapp.com",
  databaseURL: "https://name1-name2-dd3f8-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "name1-name2-dd3f8",
  storageBucket: "name1-name2-dd3f8.firebasestorage.app",
  messagingSenderId: "889405031267",
  appId: "1:889405031267:web:e39edef4931da5684a8956",
  measurementId: "G-W57561DMD5"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const auth = getAuth(app);

// Initialize Analytics correctly considering SSR scenarios
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
