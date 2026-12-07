
import { auth } from "./firebase.js";

// ========================================
// TAALIM ENGLISH MOROCCO
// REPLY CENTER
// ========================================

const OWNER_EMAIL = "taalimenglishschool@taalimenglish.com";

// Replace this after deploying the Apps Script web app.
const REPLY_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwnq0cebk9JtmFbz7ubOWwLvmXfi1bR_kNfnBC7L6CEwBh0vL6cwFI4ZnhBW6tUThE2/exec";

// ========================================
// HTML ELEMENTS
// ========================================

const replyForm = document.getElementById("ReplyForm");

const recipientEmail = document.getElementById("RecipientEmail");
const replySubject = document.getElementById("ReplySubject");
const replyMessage = document.getElementById("ReplyMessage");

const sendReplyButton = document.getElementById("SendReplyButton");
const replyStatus = document.getElementById("ReplyStatus");

// ========================================
// REQUEST STATE
// ========================================

let pendingReplyRequest = null;

// ========================================
// STATUS MESSAGE
// ========================================

function showReplyStatus(message, success = false) {

    if (!replyStatus) return;

    replyStatus.textContent = message;

    replyStatus.style.color = success
        ? "#16803c"
        : "#c92335";
}

// ========================================
// HIDDEN FORM FIELD
// ========================================

function createHiddenField(form, name, value) {

    const field = document.createElement("input");

    field.type = "hidden";
    field.name = name;
    field.value = value;

    form.appendChild(field);
}

// ========================================
// RECEIVE APPS SCRIPT RESPONSE
// ========================================

window.addEventListener("message", event => {

    if (!pendingReplyRequest) return;

    // Only accept a response from our specific iframe.
    if (
        event.source !==
        pendingReplyRequest.frame.contentWindow
    ) {
        return;
    }

    const result = event.data;

    if (
        !result ||
        result.type !== "TAALIM_REPLY_RESULT" ||
        result.requestId !== pendingReplyRequest.requestId
    ) {
        return;
    }

    clearTimeout(pendingReplyRequest.timeout);

    const form = pendingReplyRequest.form;
    const frame = pendingReplyRequest.frame;

    pendingReplyRequest = null;

    form.remove();
    frame.remove();

    sendReplyButton.disabled = false;
    sendReplyButton.textContent = "Send Reply";

    if (result.ok) {

        showReplyStatus(
            result.message || "Reply sent successfully!",
            true
        );

        replyMessage.value = "";

    } else {

        showReplyStatus(
            result.message || "Could not send your reply."
        );
    }
});

// ========================================
// SEND REPLY
// ========================================

replyForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (pendingReplyRequest) {

        showReplyStatus(
            "A reply is already being processed."
        );

        return;
    }

    const recipient = recipientEmail.value.trim();
    const subject = replySubject.value.trim();
    const message = replyMessage.value.trim();

    // Validate form fields.
    if (!recipient || !subject || !message) {

        showReplyStatus(
            "Please complete the recipient, subject, and message."
        );

        return;
    }

    // Validate owner session.
    if (
        !auth.currentUser ||
        auth.currentUser.email !== OWNER_EMAIL
    ) {

        showReplyStatus(
            "Your owner session is invalid. Please log in again."
        );

        return;
    }

    // Validate configured endpoint.
    if (
        !REPLY_WEB_APP_URL.startsWith(
            "https://script.google.com/"
        )
    ) {

        showReplyStatus(
            "The Reply Center endpoint has not been configured yet."
        );

        return;
    }

    sendReplyButton.disabled = true;
    sendReplyButton.textContent = "Sending...";

    showReplyStatus(
        "Verifying your account and sending your reply..."
    );

    let frame;
    let form;

    try {

        // Get a fresh Firebase authentication token.
        const idToken = await auth.currentUser.getIdToken(true);

        const requestId =
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
                ? window.crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

        const frameName =
            `taalimReplyFrame_${requestId.replace(/-/g, "")}`;

        // Create hidden iframe for the Apps Script response.
        frame = document.createElement("iframe");

        frame.name = frameName;
        frame.title = "Taalim Reply Center response";
        frame.style.display = "none";

        // Create hidden POST form.
        form = document.createElement("form");

        form.method = "POST";
        form.action = REPLY_WEB_APP_URL;
        form.target = frameName;
        form.style.display = "none";

        // Send required values to Apps Script.
        createHiddenField(form, "idToken", idToken);
        createHiddenField(form, "recipient", recipient);
        createHiddenField(form, "subject", subject);
        createHiddenField(form, "message", message);
        createHiddenField(form, "requestId", requestId);

        document.body.append(frame, form);

        // Stop waiting if no response arrives.
        const timeout = setTimeout(() => {

            if (!pendingReplyRequest) return;

            pendingReplyRequest = null;

            form.remove();
            frame.remove();

            sendReplyButton.disabled = false;
            sendReplyButton.textContent = "Send Reply";

            showReplyStatus(
                "The request timed out. Check your email's Sent folder before trying again."
            );

        }, 60000);

        pendingReplyRequest = {
            requestId,
            frame,
            form,
            timeout
        };

        // Submit the request.
        form.submit();

    } catch (error) {

        console.error(
            "Reply Center error:",
            error
        );

        if (pendingReplyRequest) {

            clearTimeout(
                pendingReplyRequest.timeout
            );

            pendingReplyRequest = null;
        }

        if (form) form.remove();
        if (frame) frame.remove();

        sendReplyButton.disabled = false;
        sendReplyButton.textContent = "Send Reply";

        showReplyStatus(
            error.message ||
            "Something went wrong. Please try again."
        );
    }
});

// ========================================
// INITIAL STATUS
// ========================================

showReplyStatus("Ready to send replies.");
