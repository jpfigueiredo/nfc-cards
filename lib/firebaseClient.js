// lib/firebaseClient.js - optional (not required for Option A)
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

let firebaseApp;
if (typeof window !== 'undefined') {
  firebaseApp = initializeApp(firebaseConfig);
}

export const db = typeof window !== 'undefined' ? getFirestore(firebaseApp) : null;
export const storage = typeof window !== 'undefined' ? getStorage(firebaseApp) : null;
