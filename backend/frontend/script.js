
const API_URL = "http://127.0.0.1:8000/api/register";

const registrationForm = document.getElementById("registrationForm");
const messageBox = document.getElementById("message");
const submitButton = document.getElementById("registerButton");

function showMessage(message, type) {
    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = `message ${type}`;
}

registrationForm?.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const termsAccepted = document.getElementById("terms").checked;

    if (!fullName || !email || !phone || !password || !confirmPassword) {
        showMessage("Please complete all required fields.", "error");
        return;
    }

    if (password.length < 12) {
        showMessage("Your password must contain at least 12 characters.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Your passwords do not match.", "error");
        return;
    }

    if (!termsAccepted) {
        showMessage("Please accept the Terms and Privacy Policy.", "error");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Creating account...";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                full_name: fullName,
                email: email,
                phone: phone,
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail || "Registration failed. Please try again."
            );
        }

        showMessage(
            "Your account has been created. Email verification is still required.",
            "success"
        );

        registrationForm.reset();

    } catch (error) {
        showMessage(
            error.message || "Unable to connect to the server.",
            "error"
        );

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Create Account";
    }
});