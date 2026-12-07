
import emailjs from "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/+esm";

import { db } from "./firebase.js";

import {
    addDoc,
    collection,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ========================================
// TAALIM ENGLISH MOROCCO — CONTACT SYSTEM
// Firestore + EmailJS
// ========================================

// EmailJS configuration
const EMAILJS_PUBLIC_KEY = "1alaY2yuZdJySrZg5";

const OWNER_SERVICE_ID = "taalim_english_contact";
const OWNER_TEMPLATE_ID = "taalimenglish_for_owners";

const VISITOR_SERVICE_ID = "TE_contactvisitor";
const VISITOR_TEMPLATE_ID = "taalimenglish_forvisitor";

// Initialize EmailJS
emailjs.init({
    publicKey: EMAILJS_PUBLIC_KEY
});

// ========================================
// FORM ELEMENTS
// ========================================

const contactForm = document.getElementById("ContactForm");
const fullNameInput = document.getElementById("FullName");
const emailInput = document.getElementById("Email");
const subjectInput = document.getElementById("Subject");
const messageInput = document.getElementById("Message");

const sendButton = document.getElementById("SendMessageButton");
const contactStatus = document.getElementById("ContactStatus");

// ========================================
// STATUS MESSAGE
// ========================================

function showStatus(message, type) {
    contactStatus.textContent = message;
    contactStatus.className = `contact-status ${type}`;
    contactStatus.style.display = "block";
}

// ========================================
// FORM SUBMISSION
// ========================================

contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    // Basic validation
    if (!fullName || !email || !subject || !message) {
        showStatus(
            "Please complete all fields before sending your message.",
            "error"
        );
        return;
    }

    if (!emailInput.checkValidity()) {
        showStatus("Please enter a valid email address.", "error");
        emailInput.focus();
        return;
    }

    if (message.length > 5000) {
        showStatus(
            "Your message is too long. Please keep it under 5,000 characters.",
            "error"
        );
        return;
    }

    // Disable button while processing
    sendButton.disabled = true;

    const originalButtonText = sendButton.textContent;
    sendButton.textContent = "Sending Message...";

    contactStatus.style.display = "none";

    // Shared EmailJS template information
    const templateParams = {
        full_name: fullName,
        email: email,
        to_email: email,
        subject: subject,
        message: message,
        reply_to: email
    };

    let savedToFirestore = false;
    let ownerEmailSent = false;
    let visitorEmailSent = false;

    try {

        // STEP 1: Save the contact submission in Firestore

        try {
            await addDoc(collection(db, "contactMessages"), {
                fullName: fullName,
                email: email,
                subject: subject,
                message: message,
                status: "unread",
                createdAt: serverTimestamp()
            });

            savedToFirestore = true;

        } catch (firestoreError) {
            console.error(
                "Firestore contact save failed:",
                firestoreError
            );
        }

        // STEP 2: Notify the owner through EmailJS

        try {
            await emailjs.send(
                OWNER_SERVICE_ID,
                OWNER_TEMPLATE_ID,
                templateParams
            );

            ownerEmailSent = true;

        } catch (ownerError) {
            console.error(
                "Owner notification email failed:",
                ownerError
            );
        }

        // STEP 3: Send confirmation to the visitor

        if (savedToFirestore || ownerEmailSent) {
            try {
                await emailjs.send(
                    VISITOR_SERVICE_ID,
                    VISITOR_TEMPLATE_ID,
                    templateParams
                );

                visitorEmailSent = true;

            } catch (visitorError) {
                console.error(
                    "Visitor confirmation email failed:",
                    visitorError
                );
            }
        }

        // STEP 4: Report the actual result

        if (savedToFirestore && ownerEmailSent && visitorEmailSent) {

            showStatus(
                "Your message has been received successfully! A confirmation email is on its way. Thank you for contacting Taalim English Morocco!",
                "success"
            );

            contactForm.reset();

        } else if (savedToFirestore && ownerEmailSent) {

            showStatus(
                "Your message has been saved and delivered to our support team, but we couldn't send your confirmation email.",
                "success"
            );

            contactForm.reset();

        } else if (savedToFirestore) {

            showStatus(
                "Your message has been safely saved for our support team, but an email notification could not be sent.",
                "success"
            );

            contactForm.reset();

        } else if (ownerEmailSent) {

            showStatus(
                "Your message reached our support team by email, but we couldn't save it to our dashboard. Please contact support if needed.",
                "error"
            );

            contactForm.reset();

        } else {

            showStatus(
                "We couldn't process your message right now. Please try again in a moment.",
                "error"
            );
        }

    } finally {

        // STEP 5: Restore the button

        sendButton.disabled = false;
        sendButton.textContent = originalButtonText;
    }
});

// ========================================
// FOOTER YEAR
// ========================================

const currentYear = document.getElementById("CurrentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
