import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "codehive-6f812.firebaseapp.com",
  projectId: "codehive-6f812",
  storageBucket: "codehive-6f812.firebasestorage.app",
  messagingSenderId: "1077778442410",
  appId: "1:1077778442410:web:a861b401cd36f6e43dc8d3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();