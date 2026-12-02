
/*
 * THEO GROUP WEBSITE JAVASCRIPT
 * Connects the public website to the FastAPI backend.
 */

(() => {
    "use strict";

    const API_BASE =
        window.location.port === "5500"
            ? `${window.location.protocol}//${window.location.hostname}:8000`
            : "";

    const API = {
        contact: `${API_BASE}/api/contact`,
        login: `${API_BASE}/api/login`,
        me: `${API_BASE}/api/me`,
        logout: `${API_BASE}/api/logout`
    };

    const byId = (id) => document.getElementById(id);

    function setStatus(element, message, type = "info") {
        if (!element) return;

        element.textContent = message;

        const colors = {
            success: "#167044",
            error: "#b42318",
            info: "#64748b"
        };

        element.style.color = colors[type] || colors.info;
    }

    function setBusy(button, busy, busyText, normalText) {
        if (!button) return;

        button.disabled = busy;
        button.textContent = busy ? busyText : normalText;
    }

    async function request(url, options = {}) {
        let response;

        try {
            response = await fetch(url, {
                ...options,
                credentials: "include",
                headers: {
                    ...(options.body
                        ? { "Content-Type": "application/json" }
                        : {}),
                    ...(options.headers || {})
                }
            });
        } catch {
            throw new Error(
                "Cannot reach the THEO GROUP server. Check that the backend is running."
            );
        }

        const contentType =
            response.headers.get("content-type") || "";

        const data = contentType.includes("application/json")
            ? await response.json()
            : {};

        if (!response.ok) {
            const detail = data.detail;

            const message = Array.isArray(detail)
                ? detail.map(item => item.msg).join(", ")
                : typeof detail === "string"
                    ? detail
                    : "The request could not be completed.";

            throw new Error(message);
        }

        return data;
    }

    // ENTER WEBSITE

    window.enterWebsite = function () {
        const splash = byId("splash");
        const website = byId("website");

        if (splash) splash.style.display = "none";
        if (website) website.style.display = "block";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // COMPANY INFORMATION

    window.showCompany = function (companyName) {
        const company = String(companyName || "").toUpperCase();

        const messages = {
            PETROVEX:
                "PETROVEX is a proposed energy and petroleum business division. Its services will be announced after the relevant business and regulatory requirements are met.",

            THEONEX:
                "THEONEX is a proposed technology and digital innovation business division. Further information will be published as its plans develop."
        };

        window.alert(
            messages[company] ||
            "More information will be published soon."
        );
    };

    // CUSTOMER DASHBOARD

    function showDashboard(user) {
        const website = byId("website");
        const dashboard = byId("dashboard");
        const splash = byId("splash");

        if (splash) splash.style.display = "none";
        if (website) website.style.display = "block";

        if (website) {
            Array.from(website.children).forEach(child => {
                if (child !== dashboard) {
                    child.style.display = "none";
                }
            });
        }

        if (!dashboard) return;

        dashboard.style.display = "block";

        dashboard.innerHTML = `
            <div class="dashboard-inner">
                <h2>THEO GROUP Dashboard</h2>

                <p id="dashboardWelcome"></p>

                <p>
                    <strong>Account role:</strong>
                    <span id="dashboardRole"></span>
                </p>

                <p>
                    Your access is limited to the permissions
                    assigned to your account.
                </p>

                <button type="button" id="dashboardLogout">
                    Logout
                </button>
            </div>
        `;

        const welcome = byId("dashboardWelcome");
        const role = byId("dashboardRole");

        if (welcome) {
            welcome.textContent =
                `Welcome, ${user.full_name || user.email}.`;
        }

        if (role) {
            role.textContent = user.role || "customer";
        }

        const logoutButton = byId("dashboardLogout");

        if (logoutButton) {
            logoutButton.addEventListener(
                "click",
                window.logoutUser
            );
        }
    }

    function showPublicWebsite() {
        const website = byId("website");
        const dashboard = byId("dashboard");

        if (dashboard) {
            dashboard.style.display = "none";
        }

        if (website) {
            website.style.display = "block";

            Array.from(website.children).forEach(child => {
                if (child !== dashboard) {
                    child.style.display = "";
                }
            });
        }
    }

    // CONTACT FORM

    const contactForm = byId("contactForm");

    if (contactForm) {
        contactForm.addEventListener("submit", async event => {
            event.preventDefault();

            const button = byId("contactSubmit");
            const status = byId("contactStatus");

            const payload = {
                name: byId("contactName")?.value.trim() || "",
                email: byId("contactEmail")?.value.trim() || "",
                phone: byId("contactPhone")?.value.trim() || "",
                subject: byId("contactSubject")?.value.trim() || "",
                message: byId("contactMessage")?.value.trim() || ""
            };

            if (!contactForm.reportValidity()) return;

            setBusy(
                button,
                true,
                "Sending...",
                "Send Message"
            );

            setStatus(status, "Sending your message...");

            try {
                const result = await request(API.contact, {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

                setStatus(
                    status,
                    result.message ||
                    "Your message has been sent successfully.",
                    "success"
                );

                contactForm.reset();

            } catch (error) {
                setStatus(status, error.message, "error");

            } finally {
                setBusy(
                    button,
                    false,
                    "Sending...",
                    "Send Message"
                );
            }
        });
    }

    // CUSTOMER LOGIN

    const loginForm = byId("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventDefault();

            const button = byId("loginSubmit");
            const status = byId("loginStatus");

            const email =
                byId("loginEmail")?.value.trim() || "";

            const password =
                byId("loginPassword")?.value || "";

            if (!loginForm.reportValidity()) return;

            setBusy(
                button,
                true,
                "Signing in...",
                "Login"
            );

            setStatus(status, "Checking your account...");

            try {
                const result = await request(API.login, {
                    method: "POST",
                    body: JSON.stringify({
                        email,
                        password
                    })
                });

                if (!result.user) {
                    throw new Error(
                        "The server did not return account information."
                    );
                }

                loginForm.reset();

                setStatus(
                    status,
                    "Login successful.",
                    "success"
                );

                showDashboard(result.user);

            } catch (error) {
                setStatus(status, error.message, "error");

            } finally {
                setBusy(
                    button,
                    false,
                    "Signing in...",
                    "Login"
                );
            }
        });
    }

    // LOGOUT

    window.logoutUser = async function () {
        try {
            await request(API.logout, {
                method: "POST"
            });

        } catch (error) {
            console.error(
                "Logout request failed:",
                error.message
            );
        }

        showPublicWebsite();

        window.location.hash = "home";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // RESTORE EXISTING LOGIN SESSION

    async function restoreSession() {
        try {
            const result = await request(API.me, {
                method: "GET"
            });

            if (result.user) {
                showDashboard(result.user);
            }

        } catch {
            // No active session or backend unavailable.
            // Keep the public website visible.
        }
    }

    // AUTOMATIC COPYRIGHT YEAR

    const year = byId("currentYear");

    if (year) {
        year.textContent =
            String(new Date().getFullYear());
    }

    // START APPLICATION

    restoreSession();

})();
