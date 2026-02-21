import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
// Replace these placeholders with your actual values from the Firebase Console
const firebaseConfig = {

  apiKey: "AIzaSyCPUOq3uLWKif2gpY3XRB5VswfSecDIY90",
  authDomain: "adaptlearn-a82c5.firebaseapp.com",
  databaseURL: "https://adaptlearn-a82c5-default-rtdb.firebaseio.com",
  projectId: "adaptlearn-a82c5",
  storageBucket: "adaptlearn-a82c5.firebasestorage.app",
  messagingSenderId: "970033459861",
  appId: "1:970033459861:web:484f43253f77ba06ed219c",
  measurementId: "G-7LW4C4EPBK"

};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getDatabase(app);

export default app;
