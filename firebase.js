
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDKTFg04y0Wqh_SAGFQJndfrZUjAAalPIo",
    authDomain: "taalim-english-morocco-school.firebaseapp.com",
    projectId: "taalim-english-morocco-school",
    storageBucket: "taalim-english-morocco-school.firebasestorage.app",
    messagingSenderId: "19570614753",
    appId: "1:19570614753:web:e940f9e874f5135355f2a0",
    measurementId: "G-08RJW7565F"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
