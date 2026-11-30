// =============================================================
// authService.js
// Admin authentication. The session is stored in sessionStorage:
// it survives a page refresh but ends when the tab is closed.
// As seen in the course, NO password is ever stored in the browser
// storage: only the username and the login time are saved.
//
// IMPORTANT: this project has no server, so the credentials are
// written in the code. In a real application, the login would be
// checked by a server and the password would never be sent to the
// browser.
// =============================================================

import { readSessionValue, writeSessionValue, removeSessionValue } from "./storageService.js";
import { isNonEmptyString } from "./validationService.js";

const SESSION_KEY = "travelAgency_adminSession";
const SESSION_DURATION_MS = 2 * 60 * 60 * 1000; // 2 hours

const ADMIN_ACCOUNT = {
  username: "admin",
  password: "Travel2026!",
  displayName: "Agency Manager"
};

// Returns { success, error }
export function loginAdmin(username, password) {
  if (!isNonEmptyString(username) || !isNonEmptyString(password)) {
    return { success: false, error: "Please enter your username and password." };
  }

  if (username.trim() !== ADMIN_ACCOUNT.username || password !== ADMIN_ACCOUNT.password) {
    // Same message for both cases: we do not reveal which field is wrong
    return { success: false, error: "Incorrect username or password." };
  }

  writeSessionValue(SESSION_KEY, {
    username: ADMIN_ACCOUNT.username,
    displayName: ADMIN_ACCOUNT.displayName,
    loginTime: Date.now()
  });

  return { success: true, error: "" };
}

export function logoutAdmin() {
  removeSessionValue(SESSION_KEY);
}

// Returns the current session, or null if there is no valid session
export function getAdminSession() {
  const session = readSessionValue(SESSION_KEY);

  if (session === null || typeof session.loginTime !== "number") {
    return null;
  }

  // The session expires after 2 hours
  if (Date.now() - session.loginTime > SESSION_DURATION_MS) {
    logoutAdmin();
    return null;
  }

  return session;
}

export function isAdminLoggedIn() {
  return getAdminSession() !== null;
}
