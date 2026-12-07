
import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Website owner account
const OWNER_EMAIL = "taalimenglishschool@taalimenglish.com";

// Login elements
const loginForm = document.getElementById("LoginForm");
const emailInput = document.getElementById("Email");
const passwordInput = document.getElementById("Password");
const loginButton = document.getElementById("LoginButton");

// Status message
const statusMessage = document.createElement("div");

statusMessage.id = "LoginStatus";
statusMessage.setAttribute("role", "status");

statusMessage.style.cssText = `
    display: none;
    padding: 14px;
    border-radius: 10px;
    margin-top: 15px;
    font-size: 13px;
    line-height: 1.6;
`;

loginForm.insertBefore(statusMessage, loginButton);

// Display messages
function showMessage(message, type = "error") {
    statusMessage.style.display = "block";
    statusMessage.textContent = message;

    if (type === "success") {
        statusMessage.style.background = "#e9f8ef";
        statusMessage.style.color = "#18753b";
        statusMessage.style.border = "1px solid #b7e5c6";
    } else {
        statusMessage.style.background = "#fff0f0";
        statusMessage.style.color = "#bd1424";
        statusMessage.style.border = "1px solid #f2c4c4";
    }
}

// Restore button
function restoreButton() {
    loginButton.disabled = false;

    loginButton.innerHTML = `
        Log In to My Account
        <span>→</span>
    `;
}

// Login process
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Please enter your official Taalim email and password.");
        return;
    }

    // All accounts must use their official Taalim email.
    if (!/^[^\s@]+@taalimenglish\.com$/i.test(email)) {
        showMessage(
            "Please log in using your official @taalimenglish.com email address."
        );
        return;
    }

    try {
        loginButton.disabled = true;
        loginButton.textContent = "Signing you in...";

        statusMessage.style.display = "none";

        // Authenticate directly with the official Taalim email.
        const userCredential = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        const user = userCredential.user;

        // Identify the website owner.
        const isOwner = user.email?.toLowerCase() === OWNER_EMAIL;

        // Choose destination.
        const destination = isOwner
            ? "dashboard.html"
            : "home.html";

        const welcomeName = user.displayName || "there";

        showMessage(
            isOwner
                ? `Welcome back, ${welcomeName}! Opening your Owner Dashboard...`
                : `Welcome back, ${welcomeName}! Redirecting...`,
            "success"
        );

        // Redirect.
        setTimeout(() => {
            window.location.replace(destination);
        }, 1200);

    } catch (error) {
        console.error("Login error:", error);

        let message = "Unable to log in. Please try again.";

        switch (error.code) {
            case "auth/invalid-credential":
                message = "Incorrect email or password.";
                break;

            case "auth/user-disabled":
                message = "This account has been disabled.";
                break;

            case "auth/too-many-requests":
                message = "Too many attempts. Please wait before trying again.";
                break;

            case "auth/network-request-failed":
                message = "Network error. Please check your connection.";
                break;

            case "auth/invalid-email":
                message = "Please enter a valid email address.";
                break;

            default:
                message = "Unable to log in. Please try again.";
        }

        showMessage(message);
        restoreButton();
    }
});
