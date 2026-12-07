
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";


// ======================================
// ELEMENTS
// ======================================

const HeaderUsername = document.getElementById("HeaderUsername");
const WelcomeName = document.getElementById("WelcomeName");

const AccountInitial = document.getElementById("AccountInitial");
const AccountFullName = document.getElementById("AccountFullName");
const AccountEmail = document.getElementById("AccountEmail");

const LogoutButton = document.getElementById("LogoutButton");
const CurrentYear = document.getElementById("CurrentYear");


// ======================================
// CURRENT YEAR
// ======================================

if (CurrentYear) {
    CurrentYear.textContent = new Date().getFullYear();
}


// ======================================
// AUTHENTICATION CHECK
// ======================================

onAuthStateChanged(auth, async (user) => {

    // If nobody is logged in, return to login page.
    if (!user) {
        window.location.replace("login.html");
        return;
    }

    try {

        // Retrieve the member's Firestore profile.
        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (!userSnapshot.exists()) {
            alert("Your account profile could not be found. Please contact support.");
            await signOut(auth);
            window.location.replace("login.html");
            return;
        }

        const userData = userSnapshot.data();

        const fullName = userData.fullName || user.displayName || "Member";
        const username = userData.username || fullName;
        const email = user.email || "No email available";

        // ======================================
        // DISPLAY MEMBER INFORMATION
        // ======================================

        if (HeaderUsername) {
            HeaderUsername.textContent = username;
        }

        if (WelcomeName) {
            WelcomeName.textContent = fullName;
        }

        if (AccountFullName) {
            AccountFullName.textContent = fullName;
        }

        if (AccountEmail) {
            AccountEmail.textContent = email;
        }

        if (AccountInitial) {
            AccountInitial.textContent = fullName.charAt(0).toUpperCase();
        }

    } catch (error) {

        console.error("Homepage profile error:", error);

        alert("We couldn't load your account information. Please refresh the page.");

    }

});


// ======================================
// LOG OUT
// ======================================

if (LogoutButton) {

    LogoutButton.addEventListener("click", async () => {

        LogoutButton.disabled = true;
        LogoutButton.textContent = "Logging out...";

        try {

            await signOut(auth);

            window.location.replace("login.html");

        } catch (error) {

            console.error("Logout error:", error);

            alert("Something went wrong while logging out. Please try again.");

            LogoutButton.disabled = false;
            LogoutButton.textContent = "Log Out";

        }

    });

}
