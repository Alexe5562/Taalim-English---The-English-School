import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const dashboardFirebaseConfig = {
    apiKey: "AIzaSyD-3h3qA8__tG3m4e_cj_JFXjGXwxpQi7k",
    authDomain: "taalim-english---replies.firebaseapp.com",
    projectId: "taalim-english---replies",
    storageBucket: "taalim-english---replies.firebasestorage.app",
    messagingSenderId: "158616039432",
    appId: "1:158616039432:web:0600d66341e1a2702b21bd",
    measurementId: "G-STTY8QZ7T5"
};

const dashboardApp = initializeApp(
    dashboardFirebaseConfig,
    "TaalimEnglishDashboard"
);

const dashboardDB = getFirestore(dashboardApp);

export { dashboardApp, dashboardDB };
