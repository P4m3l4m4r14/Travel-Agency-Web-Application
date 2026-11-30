// =============================================================
// validationService.js
// Reusable validation functions. They are used by the services
// (the "backend" of the application) so that no invalid data can
// ever be saved, even if the HTML form validation is bypassed.
// =============================================================

export const PACKAGE_CATEGORIES = ["Beach", "City", "Culture", "Adventure"];
export const BOOKING_STATUSES = ["Pending", "Confirmed", "Cancelled"];
export const MAX_TRAVELLERS_PER_BOOKING = 10;

// Returns true if the value is a string that is not empty after trim()
export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

// Returns true if the text length is between min and max (after trim)
export function hasLengthBetween(value, min, max) {
  if (typeof value !== "string") {
    return false;
  }
  const length = value.trim().length;
  return length >= min && length <= max;
}

// Simple email check using string methods:
// one "@", a non-empty name, a domain containing a "." and no spaces.
export function isValidEmail(email) {
  if (!isNonEmptyString(email)) {
    return false;
  }

  const trimmedEmail = email.trim();

  if (trimmedEmail.includes(" ")) {
    return false;
  }

  const parts = trimmedEmail.split("@");
  if (parts.length !== 2) {
    return false;
  }

  const localPart = parts[0];
  const domain = parts[1];

  if (localPart === "" || domain === "") {
    return false;
  }

  const dotPosition = domain.lastIndexOf(".");
  // The domain needs a "." that is neither the first nor the last character
  return dotPosition > 0 && dotPosition < domain.length - 1;
}

// Phone number: only digits, spaces and "+", between 8 and 20 characters
export function isValidPhone(phone) {
  if (!hasLengthBetween(phone, 8, 20)) {
    return false;
  }

  const allowedCharacters = "0123456789 +";
  let digitCount = 0;

  for (const character of phone.trim()) {
    if (!allowedCharacters.includes(character)) {
      return false;
    }
    if (character !== " " && character !== "+") {
      digitCount++;
    }
  }

  return digitCount >= 8;
}

// Returns true if the value is an integer between min and max
export function isIntegerBetween(value, min, max) {
  return Number.isInteger(value) && value >= min && value <= max;
}

// Returns true if the value is a number strictly greater than 0
export function isPositiveNumber(value) {
  return typeof value === "number" && !Number.isNaN(value) && value > 0;
}

// Checks the "YYYY-MM-DD" format used by <input type="date">
export function isValidDateString(value) {
  if (typeof value !== "string" || value.length !== 10) {
    return false;
  }

  const parts = value.split("-");
  if (parts.length !== 3) {
    return false;
  }

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  // new Date() "corrects" impossible dates (e.g. 2027-02-31 becomes March 3rd),
  // so we compare the result with the original values.
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// Today's date in the "YYYY-MM-DD" format (local time)
export function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return today.getFullYear() + "-" + month + "-" + day;
}

// "YYYY-MM-DD" strings can be compared directly as text
export function isFutureDate(dateString) {
  return isValidDateString(dateString) && dateString > getTodayString();
}

// Returns true when an object of errors is empty
export function hasNoErrors(errors) {
  return Object.keys(errors).length === 0;
}
