/* Hajra's Website - Lab 5
   Front-end class demonstration. Accounts are stored in this browser only.
*/
const USERS_KEY = "hajraWebsiteUsers";
const SESSION_KEY = "hajraWebsiteCurrentUser";

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
  catch (error) { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); }
  catch (error) { return null; }
}
function showMessage(id, message, success = false) {
  const element = document.getElementById(id);
  if (!element) return;
  element.textContent = message;
  element.className = success ? "message success" : "message";
}
function clean(value) {
  return value.trim().toLowerCase();
}
// Hashes passwords for this demo. Use VS Code Live Server (localhost).
async function hashPassword(password) {
  if (!window.crypto || !crypto.subtle) {
    throw new Error("Password hashing is unavailable. Please run the site with VS Code Live Server.");
  }
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(byte => byte.toString(16).padStart(2, "0")).join("");
}
function updateNavigation() {
  const loggedIn = Boolean(getSession());
  document.querySelectorAll("[data-guest-only]").forEach(item => item.hidden = loggedIn);
  document.querySelectorAll("[data-member-only]").forEach(item => item.hidden = !loggedIn);
}
function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  updateNavigation();

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (menuButton && nav) {
    menuButton.addEventListener("click", () => nav.classList.toggle("open"));
  }
  document.querySelectorAll("[data-logout]").forEach(button => button.addEventListener("click", logout));

  document.querySelectorAll("[data-show]").forEach(button => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.show);
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      button.textContent = reveal ? "Hide" : "Show";
    });
  });

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async event => {
      event.preventDefault();
      showMessage("register-message", "");
      const fullName = document.getElementById("fullName").value.trim();
      const username = clean(document.getElementById("username").value);
      const email = clean(document.getElementById("regEmail").value);
      const password = document.getElementById("regPassword").value;
      const confirm = document.getElementById("confirmPassword").value;
      const country = document.getElementById("country").value;
      const terms = document.getElementById("terms").checked;

      if (!fullName || !username || !email || !password || !confirm || !country)
        return showMessage("register-message", "Please complete all fields.");
      if (username.length < 3)
        return showMessage("register-message", "Username must contain at least 3 characters.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return showMessage("register-message", "Please enter a valid email address.");
      if (password.length < 6)
        return showMessage("register-message", "Password must be at least 6 characters long.");
      if (password !== confirm)
        return showMessage("register-message", "The passwords do not match.");
      if (!terms)
        return showMessage("register-message", "Please agree to the terms and conditions.");

      const users = getUsers();
      if (users.some(user => user.username === username))
        return showMessage("register-message", "This username is already registered. Choose another.");
      if (users.some(user => user.email === email))
        return showMessage("register-message", "This email is already registered. Please log in.");

      try {
        const passwordHash = await hashPassword(password);
        users.push({ fullName, username, email, passwordHash, country });
        saveUsers(users);
        window.location.href = "thankyou.html?type=registered";
      } catch (error) {
        showMessage("register-message", error.message);
      }
    });
  }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async event => {
      event.preventDefault();
      showMessage("login-message", "");
      const loginId = clean(document.getElementById("loginId").value);
      const password = document.getElementById("loginPassword").value;
      if (!loginId || !password)
        return showMessage("login-message", "Please enter your username/email and password.");

      const user = getUsers().find(item => item.username === loginId || item.email === loginId);
      if (!user)
        return showMessage("login-message", "No account found. Please register first.");

      try {
        const passwordHash = await hashPassword(password);
        if (passwordHash !== user.passwordHash)
          return showMessage("login-message", "Incorrect password. Please try again.");
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username }));
        window.location.href = "dashboard.html";
      } catch (error) {
        showMessage("login-message", error.message);
      }
    });
  }

  const dashboard = document.querySelector(".dashboard");
  if (dashboard) {
    const session = getSession();
    if (!session) {
      window.location.replace("login.html");
      return;
    }
    const user = getUsers().find(item => item.username === session.username);
    if (!user) {
      sessionStorage.removeItem(SESSION_KEY);
      window.location.replace("login.html");
      return;
    }
    document.getElementById("welcome-name").textContent = user.fullName.split(" ")[0];
    document.getElementById("profile-name").textContent = user.fullName;
    document.getElementById("profile-email").textContent = user.email;
    document.getElementById("profile-username").textContent = user.username;
    document.getElementById("profile-country").textContent = user.country;
    document.getElementById("profile-initial").textContent = user.fullName.charAt(0).toUpperCase();
  }

  const successTitle = document.getElementById("success-title");
  if (successTitle && new URLSearchParams(location.search).get("type") === "registered") {
    successTitle.textContent = "You're registered!";
    document.getElementById("success-text").textContent =
      "Your account has been created successfully. You can now log in using your new details.";
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const subject = document.getElementById("contactSubject").value.trim();
      const message = document.getElementById("contactMessage").value.trim();
      if (!name || !email || !subject || !message)
        return showMessage("contact-message", "Please fill in all fields.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return showMessage("contact-message", "Please enter a valid email address.");
      showMessage("contact-message", "Thank you! Your message has been validated. (Demo form)", true);
      contactForm.reset();
    });
  }
});
