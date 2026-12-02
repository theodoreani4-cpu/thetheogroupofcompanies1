
/* =====================================
   PETROVEX | THEO GROUP
   Frontend JavaScript
===================================== */

// Backend API address
const API_BASE_URL = "http://127.0.0.1:8000";

// Select page elements
const menuBtn = document.getElementById("menuBtn");
const navigation = document.querySelector(".topbar nav");
const petrovexForm = document.getElementById("petrovexForm");
const serviceType = document.getElementById("serviceType");
const formMessage = document.getElementById("formMessage");

// Current year
document.getElementById("year").textContent =
    new Date().getFullYear();


// =====================================
// MOBILE NAVIGATION
// =====================================

if (menuBtn && navigation) {
    menuBtn.addEventListener("click", () => {
        navigation.classList.toggle("active");
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("active");
        });
    });
}


// =====================================
// SERVICE SELECTION
// =====================================

function selectService(service) {

    if (serviceType) {
        serviceType.value = service;
    }

    document.getElementById("request").scrollIntoView({
        behavior: "smooth"
    });
}


// =====================================
// MESSAGE DISPLAY
// =====================================

function showMessage(message, type = "success") {

    if (!formMessage) return;

    formMessage.textContent = message;

    formMessage.style.color =
        type === "success" ? "#126b4c" : "#b42318";
}


// =====================================
// FORM SUBMISSION
// =====================================

if (petrovexForm) {

    petrovexForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const submitButton =
            petrovexForm.querySelector(".submit-btn");

        const fullName =
            document.getElementById("fullName").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const service =
            document.getElementById("serviceType").value;

        const subject =
            document.getElementById("subject").value.trim();

        const message =
            document.getElementById("message").value.trim();

        // Validate fields
        if (
            !fullName ||
            !email ||
            !service ||
            !subject ||
            !message
        ) {
            showMessage("Please complete all required fields.", "error");
            return;
        }

        // Prepare request
        const enquiryData = {
            subsidiary: "PETROVEX",
            full_name: fullName,
            email: email,
            service_type: service,
            subject: subject,
            message: message
        };

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/subsidiaries/PETROVEX/enquiries`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    credentials: "include",

                    body: JSON.stringify(enquiryData)
                }
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    result.detail ||
                    "Unable to submit your enquiry."
                );
            }

            showMessage(
                result.message || "Your PETROVEX enquiry was submitted successfully."
            );

            petrovexForm.reset();

        } catch (error) {

            console.error("PETROVEX enquiry error:", error);

            showMessage(
                error.message ||
                "Could not connect to the server. Please try again.",
                "error"
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Submit Enquiry";

        }

    });

}
