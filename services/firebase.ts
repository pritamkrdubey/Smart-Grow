
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCmn1JY1xW7RpHBI8H47DgnyjIKF0S4dBY",
  authDomain: "smartgrow-5b233.firebaseapp.com",
  databaseURL: "https://smartgrow-5b233-default-rtdb.firebaseio.com",
  projectId: "smartgrow-5b233",
  storageBucket: "smartgrow-5b233.firebasestorage.app",
  messagingSenderId: "655745447254",
  appId: "1:655745447254:web:e442afcaedc489cae5d2f7",
  measurementId: "G-SZ51VRJ68F"
};

// Initialize Firebase using Compat SDK for Auth to resolve import issues
const app = firebase.initializeApp(firebaseConfig);

export const auth = app.auth();
export const db = getDatabase(app as any); // Use modular database with compat app
export default app;
