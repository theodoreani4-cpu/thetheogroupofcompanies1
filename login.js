
// ==========================================
// THEO GROUP LOGIN SYSTEM
// ==========================================

const API_URL = "http://127.0.0.1:8000/api/login";

const loginForm = document.getElementById("loginForm");
const messageBox = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");


// ==========================================
// DISPLAY LOGIN MESSAGES
// ==========================================

function showLoginMessage(message, type) {
    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = type;
}


// ==========================================
// LOGIN FORM SUBMISSION
// ==========================================

loginForm?.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Validate fields

    if (!email || !password) {
        showLoginMessage(
            "Please enter your email address and password.",
            "error"
        );
        return;
    }

    // Disable button while processing

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    try {

        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        // Handle errors

        if (!response.ok) {

            throw new Error(
                result.detail || "Login failed. Please try again."
            );

        }

        // Successful login

        showLoginMessage(
            "Login successful. Opening your dashboard...",
            "success"
        );

        // Redirect to dashboard

        window.location.href = "dashboard.html";

    } catch (error) {

        showLoginMessage(
            error.message || "Unable to connect to THEO GROUP server.",
            "error"
        );

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Login";

    }

});


// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

const showPassword = document.getElementById("showPassword");

showPassword?.addEventListener("change", function () {

    const password = document.getElementById("password");

    password.type = this.checked ? "text" : "password";

});


// ==========================================
// AUTOMATIC COPYRIGHT YEAR
// ==========================================

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}
