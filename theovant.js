
const API_BASE_URL = "http://127.0.0.1:8000";

const enquiryForm = document.getElementById("enquiryForm");
const submitButton = document.getElementById("submitButton");
const formMessage = document.getElementById("formMessage");
const enquiryHistory = document.getElementById("enquiryHistory");
const refreshButton = document.getElementById("refreshButton");

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

// Handle API requests
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        let message = data.detail || `Request failed (${response.status})`;

        if (Array.isArray(message)) {
            message = message.map(error => error.msg).join(", ");
        }

        throw new Error(message);
    }

    return data;
}

// Display messages
function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
}

// Submit a THEO VANT enquiry
enquiryForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    showMessage("Please wait while your enquiry is submitted.", "");

    const payload = {
        full_name: document.getElementById("full_name").value.trim(),
        email: document.getElementById("email").value.trim(),
        organization:
            document.getElementById("organization").value.trim() || null,
        service_type: document.getElementById("service_type").value,
        budget: document.getElementById("budget").value || null,
        subject: document.getElementById("subject").value.trim(),
        message: document.getElementById("message").value.trim()
    };

    try {
        const result = await apiRequest(
            "/api/subsidiaries/THEO_VANT/enquiries",
            {
                method: "POST",
                body: JSON.stringify(payload)
            }
        );

        showMessage(
            `${result.message} Your enquiry reference is #${result.enquiry_id}.`,
            "success"
        );

        enquiryForm.reset();

        await loadEnquiries();

    } catch (error) {
        console.error("THEO VANT submission error:", error);

        if (error.message.toLowerCase().includes("sign in")) {
            showMessage(
                "Please sign in to your THEO GROUP customer account before submitting an enquiry.",
                "error"
            );
        } else {
            showMessage(error.message, "error");
        }
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Enquiry";
    }
});

// Safely create text elements
function createTextElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}

// Load the customer's enquiry history
async function loadEnquiries() {
    enquiryHistory.replaceChildren(
        createTextElement("p", "Loading your enquiries...", "history-message")
    );

    try {
        const result = await apiRequest(
            "/api/customer/subsidiaries/THEO_VANT/enquiries"
        );

        enquiryHistory.replaceChildren();

        if (!result.enquiries || result.enquiries.length === 0) {
            enquiryHistory.appendChild(
                createTextElement(
                    "p",
                    "You have not submitted any THEO VANT enquiries yet.",
                    "history-message"
                )
            );
            return;
        }

        result.enquiries.forEach(enquiry => {
            const card = document.createElement("article");
            card.className = "history-card";

            const heading = createTextElement("h3", enquiry.subject);

            const category = createTextElement(
                "p",
                `Category: ${enquiry.service_type}`
            );

            const reference = createTextElement(
                "p",
                `Enquiry reference: #${enquiry.id}`
            );

            const status = createTextElement(
                "span",
                String(enquiry.status).replaceAll("_", " "),
                "status"
            );

            const date = createTextElement(
                "p",
                `Submitted: ${new Date(enquiry.created_at).toLocaleString()}`
            );

            card.append(
                heading,
                category,
                reference,
                status,
                date
            );

            enquiryHistory.appendChild(card);
        });

    } catch (error) {
        console.error("Could not load THEO VANT enquiries:", error);

        enquiryHistory.replaceChildren(
            createTextElement(
                "p",
                error.message.toLowerCase().includes("sign in")
                    ? "Please sign in to view your enquiries."
                    : `Unable to load enquiries: ${error.message}`,
                "history-message"
            )
        );
    }
}

// Refresh button
refreshButton.addEventListener("click", loadEnquiries);

// Load enquiry history when the page opens
loadEnquiries();
