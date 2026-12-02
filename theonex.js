
/* =====================================
   THEONEX | THEO GROUP
   Frontend JavaScript
===================================== */

const API_BASE_URL = "http://127.0.0.1:8000";

// Elements
const menuBtn = document.getElementById("menuBtn");
const navigation = document.getElementById("navigation");
const theonexForm = document.getElementById("theonexForm");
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
        type === "success" ? "#2457d6" : "#b42318";

}


// =====================================
// PROJECT ENQUIRY SUBMISSION
// =====================================

if (theonexForm) {

    theonexForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const submitButton =
            theonexForm.querySelector(".submit-btn");

        const fullName =
            document.getElementById("fullName").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const service =
            document.getElementById("serviceType").value;

        const budget =
            document.getElementById("budget").value;

        const subject =
            document.getElementById("subject").value.trim();

        const message =
            document.getElementById("message").value.trim();


        // Validate
        if (
            !fullName ||
            !email ||
            !service ||
            !subject ||
            !message
        ) {

            showMessage(
                "Please complete all required fields.",
                "error"
            );

            return;

        }


        // Prepare data
        const enquiryData = {

            subsidiary: "THEONEX",

            full_name: fullName,

            email: email,

            service_type: service,

            budget: budget,

            subject: subject,

            message: message

        };


        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";


        try {

            const response = await fetch(
                `${API_BASE_URL}/api/subsidiaries/THEONEX/enquiries`,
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
                    "Unable to submit your project enquiry."
                );

            }


            showMessage(
                result.message ||
                "Your THEONEX enquiry was submitted successfully."
            );

            theonexForm.reset();


        } catch (error) {

            console.error("THEONEX enquiry error:", error);

            showMessage(
                error.message ||
                "Unable to connect to the server. Please try again.",
                "error"
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Submit Project Enquiry";

        }

    });

}
