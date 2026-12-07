
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const signupForm = document.getElementById("SignupForm");

const fullNameInput = document.getElementById("FullName");
const usernameInput = document.getElementById("Username");
const emailInput = document.getElementById("Email");
const recoveryEmailInput = document.getElementById("RecoveryEmail");
const passwordInput = document.getElementById("Password");
const confirmPasswordInput = document.getElementById("ConfirmPassword");
const termsInput = document.getElementById("Terms");

const createAccountButton = document.getElementById("CreateAccountButton");

const statusMessage = document.createElement("div");

statusMessage.id = "SignupStatus";
statusMessage.setAttribute("role", "status");

statusMessage.style.cssText = `
    display: none;
    padding: 14px;
    border-radius: 10px;
    margin-top: 15px;
    font-size: 13px;
    line-height: 1.6;
`;

signupForm.insertBefore(statusMessage, createAccountButton);

function showMessage(message, type) {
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

function restoreButton() {
    createAccountButton.disabled = false;

    createAccountButton.innerHTML = `
        Create My Account
        <span>→</span>
    `;
}

signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = fullNameInput.value.trim();
    const username = usernameInput.value.trim();
    const officialEmail = emailInput.value.trim().toLowerCase();
    const recoveryEmail = recoveryEmailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (fullName.length < 2) {
        showMessage("Please enter your full name.", "error");
        return;
    }

    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
        showMessage(
            "Username must contain 3–20 letters, numbers or underscores.",
            "error"
        );
        return;
    }

    if (!/^[^\s@]+@taalimenglish\.com$/i.test(officialEmail)) {
        showMessage(
            "Your official email must use the @taalimenglish.com domain.",
            "error"
        );
        return;
    }

    if (!/^[^\s@]+@gmail\.com$/i.test(recoveryEmail)) {
        showMessage(
            "Your recovery email must use the @gmail.com domain.",
            "error"
        );
        return;
    }

    if (password.length < 8) {
        showMessage(
            "Your password must contain at least 8 characters.",
            "error"
        );
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Your passwords do not match.", "error");
        return;
    }

    if (!termsInput.checked) {
        showMessage(
            "Please accept the Terms and Conditions and Privacy Policy.",
            "error"
        );
        return;
    }

    let userCredential = null;

    try {
        createAccountButton.disabled = true;
        createAccountButton.textContent = "Creating your account...";
        statusMessage.style.display = "none";

        // Firebase Authentication now uses the official Taalim email.
        userCredential = await createUserWithEmailAndPassword(
            auth,
            officialEmail,
            password
        );

        const user = userCredential.user;

        await updateProfile(user, {
            displayName: fullName
        });

        // Save the member's profile and recovery Gmail.
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            fullName,
            username,
            usernameLowercase: username.toLowerCase(),

            email: officialEmail,
            officialEmail,
            recoveryEmail,

            createdAt: serverTimestamp()
        });

        showMessage(
            "Your account has been created successfully! Redirecting to login...",
            "success"
        );

        signupForm.reset();

        setTimeout(() => {
            window.location.replace("login.html?registered=1");
        }, 2200);

    } catch (error) {
        console.error("Signup error:", error);

        let message = "Something went wrong. Please try again.";

        switch (error.code) {
            case "auth/email-already-in-use":
                message = "This official Taalim email already has an account.";
                break;

            case "auth/invalid-email":
                message = "Please enter a valid email address.";
                break;

            case "auth/weak-password":
                message = "Please choose a stronger password.";
                break;

            case "auth/operation-not-allowed":
                message = "Email and Password authentication is not enabled.";
                break;

            case "auth/network-request-failed":
                message = "Network error. Please check your connection.";
                break;

            case "permission-denied":
            case "firestore/permission-denied":
                message = userCredential
                    ? "Your authentication account was created, but Firebase rejected the profile save. Please contact support before trying to register again."
                    : "Firebase rejected the profile save. Please check your Firestore security rules.";
                break;

            default:
                message = error.message || message;
        }

        showMessage(message, "error");
        restoreButton();
    }
});
