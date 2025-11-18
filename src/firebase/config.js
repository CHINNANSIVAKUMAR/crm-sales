import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA-QA6O3q4V3Ck718OAmr2in3sZPlMwdNI",
  authDomain: "crm-sales-web.firebaseapp.com",
  projectId: "crm-sales-web",
  storageBucket: "crm-sales-web.firebasestorage.app",
  messagingSenderId: "580187567844",
  appId: "1:580187567844:web:8a72ffb4cad53a83fa5ef1",
  measurementId: "G-D3G9QQ2XH9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
