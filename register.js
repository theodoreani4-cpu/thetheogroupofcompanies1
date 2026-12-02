
const API_BASE_URL = "http://127.0.0.1:8000";

document.getElementById("currentYear").textContent =
    new Date().getFullYear();


// SHOW AND HIDE PASSWORDS

document.getElementById("showPassword").addEventListener(
    "change",
    function () {

        const type = this.checked ? "text" : "password";

        document.getElementById("password").type = type;

        document.getElementById("confirmPassword").type = type;

    }
);


// REGISTRATION FORM

document.getElementById("registerForm").addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();

        const button = document.getElementById("registerButton");
        const status = document.getElementById("registerStatus");

        const fullName =
            document.getElementById("fullName").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const phone =
            document.getElementById("phone").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const acceptedTerms =
            document.getElementById("acceptTerms").checked;


        // CHECK PASSWORD MATCH

        if (password !== confirmPassword) {

            status.textContent = "Passwords do not match.";

            status.style.color = "red";

            return;

        }


        // CHECK PASSWORD LENGTH

        if (password.length < 12) {

            status.textContent =
                "Your password must contain at least 12 characters.";

            status.style.color = "red";

            return;

        }


        // CHECK TERMS

        if (!acceptedTerms) {

            status.textContent =
                "Please accept the Terms and Privacy Policy.";

            status.style.color = "red";

            return;

        }


        const registrationData = {
            full_name: fullName,
            email: email,
            phone: phone,
            password: password
        };


        button.disabled = true;

        button.textContent = "Creating Account...";

        status.textContent = "";


        try {

            const response = await fetch(
                `${API_BASE_URL}/api/register`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(registrationData)
                }
            );


            const result = await response.json();


            if (!response.ok) {

                throw new Error(
                    result.detail || "Account registration failed."
                );

            }


            status.textContent =
                "Your registration was successful. Check your email for verification instructions.";

            status.style.color = "green";

            document.getElementById("registerForm").reset();


            // Registration does not automatically grant admin access.
            // Direct the customer to login after registration.

            setTimeout(() => {

                window.location.href = "login.html";

            }, 2500);


        } catch (error) {

            status.textContent = error.message;

            status.style.color = "red";

        } finally {

            button.disabled = false;

            button.textContent = "Create Account";

        }

    }
);
