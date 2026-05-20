import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBSQhcfMdMybewzBtg3p1Txe4n2ZHOAa3U",
  authDomain: "public-transport-in-the-city.firebaseapp.com",
  projectId: "public-transport-in-the-city",
  storageBucket: "public-transport-in-the-city.firebasestorage.app",
  messagingSenderId: "99370090223",
  appId: "1:99370090223:web:6eb5983705380785e4e51a",
  measurementId: "G-0KRYV3KWM1"
};

const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
