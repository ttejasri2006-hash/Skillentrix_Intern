/* =====================================================
   SKILLENTRIX PORTFOLIO
   Main JavaScript
===================================================== */


/* =========================
   THEME MANAGER
========================= */
const API_URL = "https://script.google.com/macros/s/AKfycbzpfOc9RzrjS426xziaKUEP8cjKq1-UmIQa9YUmQXjtRRwgc0rN8-iE9_6_IfwDYsWh/exec";
 

document.getElementById("adminForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value.trim();

    const loginMessage = document.getElementById("loginMessage");

    // Test Admin Login
    if (username === "admin" && password === "admin123") {

        loginMessage.textContent = "Login successful!";
        loginMessage.className = "login-message success";

        document.getElementById("adminLogin").classList.add("hidden");
        document.getElementById("responsesPanel").classList.remove("hidden");

        return;
    }

    loginMessage.textContent = "Invalid username or password";
    loginMessage.className = "login-message error";
});
const ThemeManager = {

    init() {

        const savedTheme =
            localStorage.getItem("portfolioTheme");

        if (savedTheme === "dark") {
            document.body.classList.add("dark");
        }

        this.updateIcon();

        const button =
            document.getElementById("themeToggle");

        if (button) {
            button.addEventListener(
                "click",
                () => this.toggle()
            );
        }
    },


    toggle() {

        document.body.classList.toggle("dark");

        const isDark =
            document.body.classList.contains("dark");

        localStorage.setItem(
            "portfolioTheme",
            isDark ? "dark" : "light"
        );

        this.updateIcon();
    },


    updateIcon() {

        const button =
            document.getElementById("themeToggle");

        if (!button) return;

        const isDark =
            document.body.classList.contains("dark");

        button.textContent =
            isDark ? "☀️" : "🌙";
    }

};


/* =========================
   NAVIGATION
========================= */

const Navigation = {

    init() {

        const menuToggle =
            document.getElementById("menuToggle");

        const navMenu =
            document.getElementById("navMenu");

        const navLinks =
            document.querySelectorAll(".nav-link");

        if (!menuToggle || !navMenu) return;


        menuToggle.addEventListener(
            "click",
            () => {

                navMenu.classList.toggle("show");

                menuToggle.textContent =
                    navMenu.classList.contains("show")
                        ? "✕"
                        : "☰";
            }
        );


        navLinks.forEach(link => {

            link.addEventListener(
                "click",
                () => {

                    navMenu.classList.remove("show");

                    menuToggle.textContent = "☰";
                }
            );

        });


        this.setupScrollSpy();
    },


    setupScrollSpy() {

        const sections =
            document.querySelectorAll("section[id]");

        const navLinks =
            document.querySelectorAll(".nav-link");


        const observer =
            new IntersectionObserver(
                entries => {

                    entries.forEach(entry => {

                        if (!entry.isIntersecting) return;

                        const id =
                            entry.target.getAttribute("id");

                        navLinks.forEach(link => {

                            link.classList.remove("active");

                            if (
                                link.getAttribute("href") ===
                                `#${id}`
                            ) {
                                link.classList.add("active");
                            }

                        });

                    });

                },
                {
                    rootMargin:
                        "-35% 0px -55% 0px"
                }
            );


        sections.forEach(section => {
            observer.observe(section);
        });

    }

};

/* =========================
   CONTACT FORM
========================= */

const ContactForm = {

    init() {

        const form = document.getElementById("contactForm");

        if (!form) return;

        form.addEventListener("submit", event => {
            this.handleSubmit(event);
        });

    },

    async handleSubmit(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        const popup = document.getElementById("contactPopup");

        if (!name || !email || !message) {
            alert("Please fill in all fields.");
            return;
        }

        if (!this.validEmail(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        try {

            const response = await fetch(API_URL, {

                method: "POST",

                body: JSON.stringify({
                    action: "contact",
                    name: name,
                    email: email,
                    message: message
                })

            });

            const result = await response.json();

            if (result.success) {

                event.target.reset();

                if (popup) {
                    popup.classList.add("show");

                    setTimeout(() => {
                        popup.classList.remove("show");
                    }, 3000);
                }

            } else {

                alert("Unable to send message.");

            }

        } catch (error) {

            console.error("Contact error:", error);

            alert("Something went wrong. Please try again.");

        }

    },

    validEmail(email) {

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    }

};


/* =========================
   ADMIN
========================= */

const Admin = {

    USERNAME: "admin",
    PASSWORD: "admin123",

    init() {

        const form = document.getElementById("adminForm");

        const logoutButton = document.getElementById("logoutBtn");

        if (form) {
            form.addEventListener("submit", event => {
                this.login(event);
            });
        }

        if (logoutButton) {
            logoutButton.addEventListener("click", () => {
                this.logout();
            });
        }

    },


    async login(event) {

        event.preventDefault();

        const username =
            document.getElementById("adminUsername").value.trim();

        const password =
            document.getElementById("adminPassword").value;

        const message =
            document.getElementById("loginMessage");

        if (
            username !== this.USERNAME ||
            password !== this.PASSWORD
        ) {

            message.textContent =
                "Invalid username or password.";

            return;
        }

        message.textContent = "Login successful!";

        sessionStorage.setItem(
            "adminLoggedIn",
            "true"
        );

        await this.showDashboard();

    },


    async showDashboard() {

        const login =
            document.getElementById("adminLogin");

        const panel =
            document.getElementById("responsesPanel");

        if (login) {
            login.classList.add("hidden");
        }

        if (panel) {
            panel.classList.remove("hidden");
        }

        await this.renderResponses();

    },


    async renderResponses() {

        const container =
            document.getElementById("responsesList");

        if (!container) return;

        container.innerHTML = `
            <div class="empty-response">
                <p>Loading responses...</p>
            </div>
        `;

        try {

            const response = await fetch(API_URL, {

                method: "POST",

                body: JSON.stringify({
                    action: "getResponses"
                })

            });

            const result = await response.json();

            if (!result.success) {

                container.innerHTML = `
                    <div class="empty-response">
                        <h3>Unable to load responses</h3>
                    </div>
                `;

                return;
            }

            const responses = result.responses || [];

            if (responses.length === 0) {

                container.innerHTML = `
                    <div class="empty-response">
                        <h3>No responses yet</h3>
                        <p>
                            Contact form submissions will appear here.
                        </p>
                    </div>
                `;

                return;
            }

            container.innerHTML = "";

            responses
                .slice()
                .reverse()
                .forEach(response => {

                    const card =
                        document.createElement("article");

                    card.className = "response-card";

                    card.innerHTML = `

                        <h3>
                            ${this.escapeHTML(response.name)}
                        </h3>

                        <a
                            class="response-email"
                            href="mailto:${this.escapeHTML(response.email)}"
                        >
                            ${this.escapeHTML(response.email)}
                        </a>

                        <p class="response-message">
                            ${this.escapeHTML(response.message)}
                        </p>

                        <p class="response-time">
                            Received:
                            ${this.formatDate(response.timestamp)}
                        </p>

                    `;

                    container.appendChild(card);

                });

        } catch (error) {

            console.error("Response loading error:", error);

            container.innerHTML = `
                <div class="empty-response">
                    <h3>Error loading responses</h3>
                    <p>Please try again.</p>
                </div>
            `;

        }

    },


    logout() {

        sessionStorage.removeItem("adminLoggedIn");

        const login =
            document.getElementById("adminLogin");

        const panel =
            document.getElementById("responsesPanel");

        if (panel) {
            panel.classList.add("hidden");
        }

        if (login) {
            login.classList.remove("hidden");
        }

        document.getElementById("adminUsername").value = "";
        document.getElementById("adminPassword").value = "";
        document.getElementById("loginMessage").textContent = "";

    },


    formatDate(timestamp) {

        if (!timestamp) return "";

        return new Date(timestamp).toLocaleString();

    },


    escapeHTML(value) {

        const div = document.createElement("div");

        div.textContent = String(value ?? "");

        return div.innerHTML;

    }

};


/* =========================
   FOOTER YEAR
========================= */

function setCurrentYear() {

    const year =
        document.getElementById("currentYear");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

}


/* =========================
   ADMIN SECTION
========================= */

function showAdminSection(event) {

    event.preventDefault();

    const adminSection =
        document.getElementById("admin");

    if (!adminSection) return;

    adminSection.classList.remove("hidden");

    adminSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* =========================
   INITIALIZE
========================= */

document.addEventListener("DOMContentLoaded", () => {

    ThemeManager.init();

    Navigation.init();

    ContactForm.init();

    Admin.init();

    setCurrentYear();

});