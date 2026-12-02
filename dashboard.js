
/* ==========================================
   THEO GROUP DASHBOARD
   Customer and Administrator Portal
========================================== */

const API_BASE = "http://127.0.0.1:8000";

const API_ENDPOINTS = {
    me: "/api/me",
    logout: "/api/logout",

    customerDashboard: "/api/customer/dashboard",
    customerProfile: "/api/customer/profile",
    customerAccounts: "/api/customer/accounts",
    notifications: "/api/customer/notifications",
    services: "/api/services",
    applications: "/api/customer/applications",
    support: "/api/customer/support",

    adminDashboard: "/api/admin/dashboard",
    adminUsers: "/api/admin/users",
    adminReports: "/api/admin/reports",
    adminSecurity: "/api/admin/security",
    adminCareers: "/api/admin/vacancies",
    adminGovernance: "/api/admin/governance",
    adminManagement: "/api/admin/companies",
    adminAudit: "/api/admin/audit-logs"
};

const $ = id => document.getElementById(id);

const sidebar = $("sidebar");
const menuToggle = $("menuToggle");
const loadingMessage = $("loadingMessage");
const errorMessage = $("errorMessage");

const dashboardSection = $("dashboardSection");
const dynamicSection = $("dynamicSection");
const sectionContent = $("sectionContent");

const userNameElement = $("userName");
const userRoleElement = $("userRole");
const welcomeName = $("welcomeName");
const topUserName = $("topUserName");

const userAvatar = $("userAvatar");
const topAvatar = $("topAvatar");

const accountStatus = $("accountStatus");
const notificationCount = $("notificationCount");
const applicationCount = $("applicationCount");
const serviceCount = $("serviceCount");

const pageTitle = $("pageTitle");
const pageDescription = $("pageDescription");
const adminNavigation = $("adminNavigation");
const portalTitle = $("portalTitle");
const logoutButton = $("logoutButton");

let currentUser = null;
let currentRole = null;
let currentSection = "overview";

// ==========================================
// SECTION CONFIGURATION
// ==========================================

const sectionConfig = {
    profile: {
        title: "My Profile",
        description: "View your personal account information.",
        endpoint: null,
        roles: ["customer", "admin"]
    },

    accounts: {
        title: "Accounts",
        description: "View your account records.",
        endpoint: API_ENDPOINTS.customerAccounts,
        roles: ["customer"]
    },

    notifications: {
        title: "Notifications",
        description: "Stay updated with account notifications.",
        endpoint: API_ENDPOINTS.notifications,
        roles: ["customer"]
    },

    services: {
        title: "Our Services",
        description: "Explore THEO GROUP services.",
        endpoint: API_ENDPOINTS.services,
        roles: ["customer"]
    },

    applications: {
        title: "My Applications",
        description: "Submit and track applications.",
        endpoint: API_ENDPOINTS.applications,
        roles: ["customer"]
    },

    support: {
        title: "Customer Support",
        description: "Contact our support team.",
        endpoint: API_ENDPOINTS.support,
        roles: ["customer"]
    },

    users: {
        title: "Users Management",
        description: "Review registered user accounts.",
        endpoint: API_ENDPOINTS.adminUsers,
        roles: ["admin"]
    },

    reports: {
        title: "Reports",
        description: "Review administrative reports.",
        endpoint: API_ENDPOINTS.adminReports,
        roles: ["admin"]
    },

    security: {
        title: "Security",
        description: "Review account security information.",
        endpoint: API_ENDPOINTS.adminSecurity,
        roles: ["admin"]
    },

    careers: {
        title: "Careers",
        description: "Review recruitment information.",
        endpoint: API_ENDPOINTS.adminCareers,
        roles: ["admin"]
    },

    governance: {
        title: "Corporate Governance",
        description: "Review governance information.",
        endpoint: API_ENDPOINTS.adminGovernance,
        roles: ["admin"]
    },

    management: {
        title: "Company Management",
        description: "Review group company information.",
        endpoint: API_ENDPOINTS.adminManagement,
        roles: ["admin"]
    },

    audit: {
        title: "Audit Logs",
        description: "Review recorded administrative activities.",
        endpoint: API_ENDPOINTS.adminAudit,
        roles: ["admin"]
    }
};

// ==========================================
// GENERAL HELPERS
// ==========================================

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

function hideError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
}

function setLoading(value) {
    loadingMessage.hidden = !value;
}

function getInitials(name) {
    return (name || "THEO GROUP")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("");
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);

    return element;
}

function formatLabel(value) {
    return String(value)
        .replaceAll("_", " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return String(value);

    return date.toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function formatValue(value) {
    if (value === null || value === undefined || value === "") {
        return "Not available";
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return String(value);
}

function addEmptyMessage(container, message) {
    container.appendChild(
        createElement("p", "empty-message", message)
    );
}

function addField(container, label, value) {
    const row = createElement("div", "detail-row");

    row.append(
        createElement("span", "detail-label", label),
        createElement("strong", "detail-value", formatValue(value))
    );

    container.appendChild(row);
}

// ==========================================
// BACKEND REQUEST
// ==========================================

async function apiRequest(endpoint, options = {}) {
    const headers = new Headers(options.headers || {});

    if (!(options.body instanceof FormData) &&
        !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(API_BASE + endpoint, {
        ...options,
        headers,
        credentials: "include"
    });

    const contentType = response.headers.get("content-type") || "";

    let result = null;

    if (contentType.includes("application/json")) {
        result = await response.json();
    } else {
        result = await response.text();
    }

    if (response.status === 401) {
        window.location.replace("login.html");
        throw new Error("Your session has expired. Please sign in again.");
    }

    if (response.status === 403) {
        throw new Error("You do not have permission to access this section.");
    }

    if (!response.ok) {
        const message = typeof result === "object"
            ? result?.detail || result?.message
            : result;

        throw new Error(
            message || "The server could not complete your request."
        );
    }

    return result;
}

// ==========================================
// USER INFORMATION
// ==========================================

async function loadUser() {
    const result = await apiRequest(API_ENDPOINTS.me);

    currentUser = result.user || result;

    if (!currentUser || !currentUser.email) {
        throw new Error("Unable to retrieve your account information.");
    }

    currentRole = String(currentUser.role || "").toLowerCase();

    if (!["customer", "admin"].includes(currentRole)) {
        throw new Error("Your account does not have an authorised role.");
    }

    displayUserInformation();

    if (adminNavigation) {
        adminNavigation.hidden = currentRole !== "admin";
    }

    if (portalTitle) {
        portalTitle.textContent = currentRole === "admin"
            ? "THEO GROUP Administration Portal"
            : "THEO GROUP Customer Portal";
    }

    userRoleElement.textContent =
        currentRole === "admin" ? "Administrator" : "Customer";

    // Hide customer-only navigation for administrators.
    document.querySelectorAll(
        '[data-section="accounts"],' +
        '[data-section="notifications"],' +
        '[data-section="services"],' +
        '[data-section="applications"],' +
        '[data-section="support"]'
    ).forEach(element => {
        element.hidden = currentRole !== "customer";
    });

    // Update quick access for administrators.
    document.querySelectorAll(".quick-card").forEach(card => {
        const section = card.dataset.section;

        if (section) {
            card.hidden = !sectionConfig[section]?.roles.includes(currentRole);
        }
    });
}

function displayUserInformation() {
    const name =
        currentUser.full_name ||
        currentUser.name ||
        "THEO GROUP User";

    const initials = getInitials(name);

    userNameElement.textContent = name;
    welcomeName.textContent = name.split(/\s+/)[0];
    topUserName.textContent = name;

    userAvatar.textContent = initials;
    topAvatar.textContent = initials;

    accountStatus.textContent =
        currentUser.is_active === false ? "Inactive" : "Active";
}

// ==========================================
// OVERVIEW
// ==========================================

async function loadOverview() {
    const endpoint = currentRole === "admin"
        ? API_ENDPOINTS.adminDashboard
        : API_ENDPOINTS.customerDashboard;

    const result = await apiRequest(endpoint);

    const oldAdminStats = $("adminStats");

    if (oldAdminStats) oldAdminStats.remove();

    if (currentRole === "customer") {
        notificationCount.textContent =
            result.notification_count ?? 0;

        applicationCount.textContent =
            result.application_count ?? 0;

        serviceCount.textContent =
            result.service_count ?? 0;

        accountStatus.textContent =
            result.account_status || "Active";

        return;
    }

    notificationCount.textContent = "--";
    applicationCount.textContent = result.applications ?? 0;
    serviceCount.textContent = "--";
    accountStatus.textContent = result.active_users ?? 0;

    const stats = [
        ["Total Users", result.total_users],
        ["Active Users", result.active_users],
        ["Contact Messages", result.contact_messages],
        ["Applications", result.applications],
        ["Support Tickets", result.support_tickets]
    ];

    const grid = createElement("div", "stats-grid");
    grid.id = "adminStats";

    stats.forEach(([label, value]) => {
        const card = createElement("article", "stat-card");

        card.append(
            createElement("p", "", label),
            createElement("h3", "", value ?? 0)
        );

        grid.appendChild(card);
    });

    dashboardSection.prepend(grid);
}

// ==========================================
// PROFILE
// ==========================================

function renderProfile(data) {
    const profile = data.profile || data.user || data;

    const card = createElement("article", "data-item");

    card.appendChild(
        createElement("h3", "", "Personal Information")
    );

    addField(card, "Full Name", profile.full_name);
    addField(card, "Email Address", profile.email);
    addField(card, "Phone Number", profile.phone);
    addField(card, "Account Role", profile.role);
    addField(
        card,
        "Account Status",
        profile.is_active ? "Active" : "Inactive"
    );

    sectionContent.appendChild(card);
}

// ==========================================
// GENERIC RECORD RENDERER
// ==========================================

function renderRecords(container, records, emptyMessage) {
    if (!Array.isArray(records) || !records.length) {
        addEmptyMessage(container, emptyMessage);
        return;
    }

    records.forEach(record => {
        const card = createElement("article", "data-item");

        Object.entries(record).forEach(([key, value]) => {
            addField(card, formatLabel(key), value);
        });

        container.appendChild(card);
    });
}

function renderAccounts(data) {
    renderRecords(
        sectionContent,
        data.accounts,
        data.message || "No account records are currently available."
    );
}

function renderNotifications(data) {
    renderRecords(
        sectionContent,
        data.notifications,
        "You have no notifications at the moment."
    );
}

function renderServices(data) {
    renderRecords(
        sectionContent,
        data.services,
        "No services are currently available."
    );
}

// ==========================================
// APPLICATIONS
// ==========================================

function renderApplications(data) {
    const applications = data.applications || [];

    const form = createElement("form", "dashboard-form");

    form.innerHTML = `
        <h3>Submit a New Application</h3>

        <label for="applicationType">Application Type</label>
        <input id="applicationType" name="application_type"
            minlength="2" maxlength="100" required>

        <label for="applicationDetails">Application Details</label>
        <textarea id="applicationDetails" name="details"
            maxlength="5000" rows="4"></textarea>

        <button type="submit">Submit Application</button>
    `;

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const button = form.querySelector("button");
        button.disabled = true;
        button.textContent = "Submitting...";

        try {
            const payload = {
                application_type: form.elements.application_type.value.trim(),
                details: form.elements.details.value.trim()
            };

            const result = await apiRequest(
                API_ENDPOINTS.applications,
                {
                    method: "POST",
                    body: JSON.stringify(payload)
                }
            );

            alert(result.message || "Application submitted.");
            await openSection("applications");
        } catch (error) {
            showError(error.message);
            button.disabled = false;
            button.textContent = "Submit Application";
        }
    });

    sectionContent.appendChild(form);
    sectionContent.appendChild(
        createElement("h3", "", "Application History")
    );

    renderRecords(
        sectionContent,
        applications,
        "You have not submitted any applications."
    );
}

// ==========================================
// SUPPORT
// ==========================================

function renderSupport(data) {
    const tickets = data.tickets || [];

    const form = createElement("form", "dashboard-form");

    form.innerHTML = `
        <h3>Contact Customer Support</h3>

        <label for="supportSubject">Subject</label>
        <input id="supportSubject" name="subject"
            minlength="3" maxlength="180" required>

        <label for="supportMessage">Message</label>
        <textarea id="supportMessage" name="message"
            minlength="5" maxlength="5000" rows="5" required></textarea>

        <button type="submit">Submit Support Request</button>
    `;

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const button = form.querySelector("button");
        button.disabled = true;
        button.textContent = "Sending...";

        try {
            const payload = {
                subject: form.elements.subject.value.trim(),
                message: form.elements.message.value.trim()
            };

            const result = await apiRequest(
                API_ENDPOINTS.support,
                {
                    method: "POST",
                    body: JSON.stringify(payload)
                }
            );

            alert(result.message || "Support request submitted.");
            await openSection("support");
        } catch (error) {
            showError(error.message);
            button.disabled = false;
            button.textContent = "Submit Support Request";
        }
    });

    sectionContent.appendChild(form);
    sectionContent.appendChild(
        createElement("h3", "", "Your Support Requests")
    );

    renderRecords(
        sectionContent,
        tickets,
        "You have no support requests yet."
    );
}

// ==========================================
// ADMIN DATA
// ==========================================

function renderAdminData(section, data) {
    const keys = {
        users: "users",
        careers: "vacancies",
        governance: "governance",
        management: "companies",
        audit: "audit_logs"
    };

    const key = keys[section];

    if (key) {
        renderRecords(
            sectionContent,
            data[key],
            data.message || "No records are currently available."
        );
        return;
    }

    Object.entries(data).forEach(([name, value]) => {
        const card = createElement("article", "data-item");

        card.append(
            createElement("h3", "", formatLabel(name)),
            createElement("p", "", formatValue(value))
        );

        sectionContent.appendChild(card);
    });
}

// ==========================================
// SECTION RENDERER
// ==========================================

function renderSection(section, data) {
    sectionContent.replaceChildren();

    switch (section) {
        case "profile":
            renderProfile(data);
            break;

        case "accounts":
            renderAccounts(data);
            break;

        case "notifications":
            renderNotifications(data);
            break;

        case "services":
            renderServices(data);
            break;

        case "applications":
            renderApplications(data);
            break;

        case "support":
            renderSupport(data);
            break;

        default:
            renderAdminData(section, data);
    }
}

// ==========================================
// NAVIGATION
// ==========================================

async function openSection(sectionName) {
    hideError();

    if (sectionName === "overview") {
        currentSection = "overview";

        dashboardSection.hidden = false;
        dynamicSection.hidden = true;

        pageTitle.textContent = currentRole === "admin"
            ? "Administrator Overview"
            : "Overview";

        pageDescription.textContent =
            "Welcome to your THEO GROUP dashboard.";

        updateActiveNavigation(sectionName);

        sidebar.classList.remove("open");
        menuToggle?.setAttribute("aria-expanded", "false");

        return;
    }

    const config = sectionConfig[sectionName];

    if (!config) return;

    if (!config.roles.includes(currentRole)) {
        showError("This section is not available for your account role.");
        return;
    }

    currentSection = sectionName;

    updateActiveNavigation(sectionName);

    pageTitle.textContent = config.title;
    pageDescription.textContent = config.description;

    dashboardSection.hidden = true;
    dynamicSection.hidden = false;

    sectionContent.replaceChildren();

    addEmptyMessage(sectionContent, "Loading information...");

    sidebar.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");

    try {
        // Both administrators and customers use /api/me for their profile.
        const result = sectionName === "profile"
            ? await apiRequest(API_ENDPOINTS.me)
            : await apiRequest(config.endpoint);

        if (currentSection !== sectionName) return;

        renderSection(sectionName, result);
    } catch (error) {
        if (currentSection === sectionName) {
            sectionContent.replaceChildren();
            showError(error.message);
        }
    }
}

function updateActiveNavigation(sectionName) {
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionName
        );
    });
}

// ==========================================
// NAVIGATION EVENTS
// ==========================================

document.querySelectorAll("[data-section]").forEach(element => {
    element.addEventListener("click", event => {
        event.preventDefault();

        const section = element.dataset.section;

        openSection(section);

        if (element.tagName === "A") {
            history.replaceState(null, "", "#" + section);
        }
    });
});

// ==========================================
// MOBILE SIDEBAR
// ==========================================

menuToggle?.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// ==========================================
// NOTIFICATION BUTTON
// ==========================================

$("notificationButton")?.addEventListener("click", () => {
    if (currentRole === "customer") {
        openSection("notifications");
    } else {
        openSection("overview");
    }
});

// ==========================================
// LOGOUT
// ==========================================

logoutButton?.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to log out of THEO GROUP?")) {
        return;
    }

    logoutButton.disabled = true;
    logoutButton.textContent = "Logging out...";

    try {
        await apiRequest(API_ENDPOINTS.logout, {
            method: "POST"
        });

        window.location.replace("login.html");
    } catch (error) {
        showError(error.message);

        logoutButton.disabled = false;
        logoutButton.textContent = "↪ Logout";
    }
});

// ==========================================
// DATE AND YEAR
// ==========================================

if ($("currentDate")) {
    $("currentDate").textContent = new Date().toLocaleDateString(
        "en-NG",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

if ($("currentYear")) {
    $("currentYear").textContent = new Date().getFullYear();
}

// ==========================================
// INITIALISE
// ==========================================

async function initialiseDashboard() {
    setLoading(true);
    hideError();

    try {
        await loadUser();
        await loadOverview();

        dashboardSection.hidden = false;
        dynamicSection.hidden = true;

        pageTitle.textContent = currentRole === "admin"
            ? "Administrator Overview"
            : "Overview";

        pageDescription.textContent =
            "Welcome to your THEO GROUP dashboard.";

        updateActiveNavigation("overview");

        const requestedSection = window.location.hash.replace("#", "");

        if (requestedSection && sectionConfig[requestedSection]) {
            await openSection(requestedSection);
        }
    } catch (error) {
        showError(error.message || "Unable to load your dashboard.");
    } finally {
        setLoading(false);
    }
}

initialiseDashboard();