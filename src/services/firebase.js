import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDveZkK78RjTvyBDMFamj6VU_Xc02EKXjU",
  authDomain: "goalify-9ae28.firebaseapp.com",
  projectId: "goalify-9ae28",
  storageBucket: "goalify-9ae28.firebasestorage.app",
  messagingSenderId: "328565874957",
  appId: "1:328565874957:web:f60041ed8ddda6aa081044",
  measurementId: "G-JLCM8NVYBM"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
