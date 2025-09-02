// Firebase configuration
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace with your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyCRqGX_Q0ddoJCtOh1zSFW4Hcz4o3OD8c0",
  authDomain: "studybuddy-8ec79.firebaseapp.com",
  projectId: "studybuddy-8ec79",
  storageBucket: "studybuddy-8ec79.firebasestorage.app",
  messagingSenderId: "993594149916",
  appId: "1:993594149916:web:577d567c883c08bee963d9",
  measurementId: "G-NWYW68QZ5F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;