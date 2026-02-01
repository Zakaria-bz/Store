// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyB0qZ_j-3Hn-Mx9ImdGWwByIZ75vd3ekxw",
    authDomain: "my-store-dashboard-b0cbb.firebaseapp.com",
    projectId: "my-store-dashboard-b0cbb",
    storageBucket: "my-store-dashboard-b0cbb.firebasestorage.app",
    messagingSenderId: "51898080618",
    appId: "1:51898080618:web:a39ffc35dc4156b911d913"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Services
export const db = getFirestore(app);
export const auth = getAuth(app);
