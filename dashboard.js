
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot,
    updateDoc,
    doc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// ========================================
// TAALIM ENGLISH MOROCCO
// OWNER DASHBOARD SYSTEM
// ========================================

const OWNER_EMAIL = "taalimenglishschool@taalimenglish.com";

// ========================================
// HTML ELEMENTS
// ========================================

const logoutButton = document.getElementById("LogoutButton");

const notificationMessage = document.getElementById("NotificationMessage");
const notificationCount = document.getElementById("NotificationCount");

const contactMessageList = document.getElementById("ContactMessageList");
const contactMessageDetails = document.getElementById("ContactMessageDetails");

const contactMessageCount = document.getElementById("ContactMessageCount");
const totalMessages = document.getElementById("TotalMessages");

const recipientEmail = document.getElementById("RecipientEmail");
const replySubject = document.getElementById("ReplySubject");
const replyMessage = document.getElementById("ReplyMessage");

const userSearch = document.getElementById("UserSearch");
const usersList = document.getElementById("UsersList");
const userCount = document.getElementById("UserCount");
const totalMembers = document.getElementById("TotalMembers");

const replyForm = document.getElementById("ReplyForm");

// ========================================
// DASHBOARD STATE
// ========================================

let contactMessages = [];
let selectedMessageId = null;
let unsubscribeMessages = null;

let registeredUsers = [];
let selectedUserId = null;
let unsubscribeUsers = null;

// ========================================
// HELPER FUNCTIONS
// ========================================

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function formatDate(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") {
        return "Date unavailable";
    }

    return timestamp.toDate().toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function getInitial(name) {
    return (name || "?").trim().charAt(0).toUpperCase();
}

// ========================================
// CONTACT LOADING AND EMPTY STATES
// ========================================

function showContactLoading() {
    contactMessageList.replaceChildren();

    const empty = createElement("div", "contact-empty");

    empty.append(
        createElement("span", "", "✉"),
        createElement("h3", "", "Loading Messages..."),
        createElement("p", "", "Connecting to your contact inbox.")
    );

    contactMessageList.appendChild(empty);
}

function showContactEmpty() {
    contactMessageList.replaceChildren();

    const empty = createElement("div", "contact-empty");

    empty.append(
        createElement("span", "", "✉"),
        createElement("h3", "", "No Messages Yet"),
        createElement(
            "p",
            "",
            "New contact submissions will appear here."
        )
    );

    contactMessageList.appendChild(empty);
}

// ========================================
// CONTACT NOTIFICATIONS
// ========================================

function updateNotifications() {
    const unreadMessages = contactMessages.filter(
        message => message.status === "unread"
    );

    const unreadCount = unreadMessages.length;

    notificationCount.textContent = `${unreadCount} New`;

    if (unreadCount === 0) {
        notificationMessage.textContent =
            "You're all caught up! No unread contact messages.";

        return;
    }

    if (unreadCount === 1) {
        notificationMessage.textContent =
            `${unreadMessages[0].fullName} sent you a new message.`;
    } else {
        notificationMessage.textContent =
            `You have ${unreadCount} unread contact messages.`;
    }
}

// ========================================
// CONTACT MESSAGE LIST
// ========================================

function renderContactMessages() {
    contactMessageList.replaceChildren();

    contactMessageCount.textContent =
        `${contactMessages.length} Messages`;

    totalMessages.textContent = contactMessages.length;

    updateNotifications();

    if (contactMessages.length === 0) {
        showContactEmpty();
        showContactDetailsEmpty();
        return;
    }

    contactMessages.forEach(message => {
        const item = createElement(
            "div",
            "contact-message-item" +
            (message.id === selectedMessageId ? " active" : "")
        );

        const avatar = createElement(
            "div",
            "contact-avatar",
            getInitial(message.fullName)
        );

        const details = createElement("div", "contact-details");

        const name = createElement(
            "h4",
            "",
            message.fullName || "Unknown Visitor"
        );

        const email = createElement(
            "p",
            "",
            message.email || "No email provided"
        );

        const preview = createElement(
            "p",
            "contact-message-preview",
            message.message || ""
        );

        const date = createElement(
            "span",
            "contact-date",
            formatDate(message.createdAt)
        );

        details.append(name, email, preview);

        item.append(avatar, details, date);

        if (message.status === "unread") {
            item.appendChild(
                createElement("span", "contact-unread")
            );
        }

        item.addEventListener("click", () => {
            selectContactMessage(message.id);
        });

        contactMessageList.appendChild(item);
    });
}

// ========================================
// EMPTY MESSAGE DETAILS
// ========================================

function showContactDetailsEmpty() {
    contactMessageDetails.replaceChildren();

    const empty = createElement("div", "contact-detail-empty");

    empty.append(
        createElement("div", "detail-icon", "📨"),
        createElement("h3", "", "Select a Message"),
        createElement(
            "p",
            "",
            "Choose a contact submission from the list to view the sender's information and message."
        )
    );

    contactMessageDetails.appendChild(empty);
}

// ========================================
// SELECT CONTACT MESSAGE
// ========================================

async function selectContactMessage(messageId) {
    const message = contactMessages.find(
        item => item.id === messageId
    );

    if (!message) return;

    selectedMessageId = messageId;

    renderContactMessages();
    renderContactDetails(message);

    if (message.status === "unread") {
        try {
            await updateDoc(
                doc(db, "contactMessages", messageId),
                {
                    status: "read"
                }
            );

        } catch (error) {
            console.error("Could not mark message as read:", error);
        }
    }
}

// ========================================
// CONTACT MESSAGE DETAILS
// ========================================

function renderContactDetails(message) {
    contactMessageDetails.replaceChildren();

    const container = createElement(
        "div",
        "contact-detail-content"
    );

    container.appendChild(
        createElement(
            "h3",
            "",
            message.subject || "No Subject"
        )
    );

    // Sender information
    const senderRow = createElement("div", "contact-info-row");

    senderRow.append(
        createElement("span", "", "SENDER"),
        createElement(
            "strong",
            "",
            message.fullName || "Unknown Visitor"
        )
    );

    const emailRow = createElement("div", "contact-info-row");

    emailRow.appendChild(
        createElement("span", "", "EMAIL ADDRESS")
    );

    const emailLink = createElement(
        "a",
        "",
        message.email || "No email provided"
    );

    if (message.email) {
        emailLink.href = `mailto:${message.email}`;
    }

    emailRow.appendChild(emailLink);

    // Date received
    const dateRow = createElement("div", "contact-info-row");

    dateRow.append(
        createElement("span", "", "DATE RECEIVED"),
        createElement(
            "strong",
            "",
            formatDate(message.createdAt)
        )
    );

    // Message content
    const fullMessage = createElement(
        "div",
        "contact-full-message"
    );

    fullMessage.append(
        createElement("h4", "", "MESSAGE"),
        createElement("p", "", message.message || "")
    );

    // Action buttons
    const actions = createElement(
        "div",
        "contact-detail-actions"
    );

    const replyButton = createElement(
        "button",
        "contact-action-button contact-reply-button",
        "Reply to Sender"
    );

    replyButton.type = "button";

    replyButton.addEventListener("click", () => {
        recipientEmail.value = message.email || "";

        replySubject.value = message.subject
            ? `Re: ${message.subject}`
            : "";

        replyForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        replyMessage.focus();
    });

    actions.appendChild(replyButton);

    // Manual read/unread toggle
    const readButton = createElement(
        "button",
        "contact-action-button contact-read-button",
        message.status === "read"
            ? "Mark as Unread"
            : "Mark as Read"
    );

    readButton.type = "button";

    readButton.addEventListener("click", async () => {
        const newStatus =
            message.status === "read" ? "unread" : "read";

        readButton.disabled = true;

        try {
            await updateDoc(
                doc(db, "contactMessages", message.id),
                {
                    status: newStatus
                }
            );

        } catch (error) {
            console.error("Could not update message status:", error);

            readButton.disabled = false;

            alert("Could not update the message status. Please try again.");
        }
    });

    actions.appendChild(readButton);

    container.append(
        senderRow,
        emailRow,
        dateRow,
        fullMessage,
        actions
    );

    contactMessageDetails.appendChild(container);
}

// ========================================
// FIRESTORE CONTACT MESSAGE LISTENER
// ========================================

function listenForContactMessages() {
    showContactLoading();

    const messagesQuery = query(
        collection(db, "contactMessages"),
        orderBy("createdAt", "desc")
    );

    unsubscribeMessages = onSnapshot(
        messagesQuery,

        (snapshot) => {
            contactMessages = snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
            }));

            const selectedStillExists = contactMessages.some(
                message => message.id === selectedMessageId
            );

            if (!selectedStillExists) {
                selectedMessageId = null;
            }

            renderContactMessages();

            if (selectedMessageId) {
                const selectedMessage = contactMessages.find(
                    message => message.id === selectedMessageId
                );

                if (selectedMessage) {
                    renderContactDetails(selectedMessage);
                }
            }
        },

        (error) => {
            console.error(
                "Contact messages listener failed:",
                error
            );

            contactMessageList.replaceChildren();

            const errorBox = createElement("div", "contact-empty");

            errorBox.append(
                createElement("span", "", "⚠"),
                createElement("h3", "", "Unable to Load Messages"),
                createElement(
                    "p",
                    "",
                    "Check your Firebase permissions and internet connection."
                )
            );

            contactMessageList.appendChild(errorBox);

            notificationMessage.textContent =
                "Your contact inbox could not be loaded.";
        }
    );
}

// ========================================
// USER MANAGEMENT — LOADING STATE
// ========================================

function showUsersLoading() {
    usersList.replaceChildren();

    const loading = createElement(
        "div",
        "users-empty"
    );

    loading.append(
        createElement("span", "", "👥"),
        createElement("h3", "", "Loading Members..."),
        createElement(
            "p",
            "",
            "Connecting to the member directory."
        )
    );

    usersList.appendChild(loading);
}

// ========================================
// USER MANAGEMENT — EMPTY STATE
// ========================================

function showUsersEmpty(message = "No registered members yet.") {
    usersList.replaceChildren();

    const empty = createElement(
        "div",
        "users-empty"
    );

    empty.append(
        createElement("span", "", "👥"),
        createElement("h3", "", "No Members Found"),
        createElement("p", "", message)
    );

    usersList.appendChild(empty);
}

// ========================================
// USER MANAGEMENT — RENDER USERS
// ========================================

function renderUsers() {
    usersList.replaceChildren();

    const searchTerm = (userSearch.value || "")
        .trim()
        .toLowerCase();

    const filteredUsers = registeredUsers.filter(user => {
        const name = (user.fullName || "").toLowerCase();
        const username = (user.username || "").toLowerCase();
        const email = (
            user.officialEmail || user.email || ""
        ).toLowerCase();

        return (
            name.includes(searchTerm) ||
            username.includes(searchTerm) ||
            email.includes(searchTerm)
        );
    });

    // Update member counters
    userCount.textContent =
        `${filteredUsers.length} Members`;

    totalMembers.textContent = registeredUsers.length;

    if (registeredUsers.length === 0) {
        showUsersEmpty();
        return;
    }

    if (filteredUsers.length === 0) {
        showUsersEmpty(
            "Try searching with another name, username, or email address."
        );
        return;
    }

    filteredUsers.forEach(user => {
        const displayName =
            user.fullName || user.username || "Unnamed Member";

        const username = user.username
            ? `@${user.username}`
            : "No username";

        const email =
            user.officialEmail || user.email || "No email available";

        const item = createElement(
            "div",
            "user-item" +
            (user.uid === selectedUserId ? " active" : "")
        );

        item.tabIndex = 0;
        item.setAttribute("role", "button");
        item.setAttribute(
            "aria-label",
            `Select ${displayName} as email recipient`
        );

        const avatar = createElement(
            "div",
            "user-avatar",
            getInitial(displayName)
        );

        const details = createElement(
            "div",
            "user-details"
        );

        details.append(
            createElement("h4", "", displayName),
            createElement("p", "", username),
            createElement("p", "", email)
        );

        const selectIcon = createElement(
            "span",
            "user-select-icon",
            "→"
        );

        item.append(
            avatar,
            details,
            selectIcon
        );

        item.addEventListener("click", () => {
            selectUser(user.uid);
        });

        item.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectUser(user.uid);
            }
        });

        usersList.appendChild(item);
    });
}

// ========================================
// USER MANAGEMENT — SELECT MEMBER
// ========================================

function selectUser(userId) {
    const user = registeredUsers.find(
        member => member.uid === userId
    );

    if (!user) return;

    const email = user.officialEmail || user.email || "";

    if (!email) {
        alert("This member does not have an email address.");
        return;
    }

    selectedUserId = userId;

    // Fill the Reply Center recipient field.
    recipientEmail.value = email;

    // Refresh selected member styling.
    renderUsers();

    // Scroll to the Reply Center.
    replyForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    replySubject.focus();
}

// ========================================
// USER MANAGEMENT — FIRESTORE LISTENER
// ========================================

function listenForUsers() {
    showUsersLoading();

    const usersQuery = query(
        collection(db, "users"),
        orderBy("createdAt", "desc")
    );

    unsubscribeUsers = onSnapshot(
        usersQuery,

        snapshot => {
            registeredUsers = snapshot.docs.map(document => ({
                id: document.id,
                ...document.data()
            }));

            // Use the document ID as a fallback UID.
            registeredUsers = registeredUsers.map(user => ({
                ...user,
                uid: user.uid || user.id
            }));

            // Keep the selected user only if they still exist.
            const selectedStillExists = registeredUsers.some(
                user => user.uid === selectedUserId
            );

            if (!selectedStillExists) {
                selectedUserId = null;
            }

            renderUsers();
        },

        error => {
            console.error(
                "User directory listener failed:",
                error
            );

            usersList.replaceChildren();

            const errorBox = createElement(
                "div",
                "users-empty"
            );

            errorBox.append(
                createElement("span", "", "⚠"),
                createElement("h3", "", "Unable to Load Members"),
                createElement(
                    "p",
                    "",
                    "Check your Firestore permissions and internet connection."
                )
            );

            usersList.appendChild(errorBox);
        }
    );
}

// ========================================
// USER SEARCH
// ========================================

userSearch.addEventListener("input", () => {
    renderUsers();
});

// ========================================
// OWNER LOGOUT
// ========================================

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Logging Out...";

    try {
        if (unsubscribeMessages) {
            unsubscribeMessages();
        }

        if (unsubscribeUsers) {
            unsubscribeUsers();
        }

        await signOut(auth);

        window.location.replace("login.html");

    } catch (error) {
        console.error("Logout failed:", error);

        alert("Could not log out. Please try again.");

        logoutButton.disabled = false;
        logoutButton.textContent = "Log Out";
    }
});

// ========================================
// AUTHENTICATION AND OWNER PROTECTION
// ========================================

onAuthStateChanged(auth, user => {

    if (!user) {
        window.location.replace("login.html");
        return;
    }

    if (user.email !== OWNER_EMAIL) {
        window.location.replace("home.html");
        return;
    }

    // The authenticated owner can access the dashboard.
    listenForContactMessages();

    // Load registered members.
    listenForUsers();
});
