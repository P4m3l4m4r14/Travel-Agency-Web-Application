// =============================================================
// packageService.js
// Business logic for travel packages: read, search, create,
// update, delete and seat management. Every write operation is
// validated before being saved in localStorage.
// =============================================================

import { STORAGE_KEYS, readCollection, writeCollection, getNextId } from "./storageService.js";
import {
  PACKAGE_CATEGORIES,
  isNonEmptyString,
  hasLengthBetween,
  isPositiveNumber,
  isIntegerBetween,
  isValidDateString,
  isFutureDate,
  hasNoErrors
} from "./validationService.js";

// ---------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------

export function getAllPackages() {
  return readCollection(STORAGE_KEYS.packages);
}

// Packages visible by customers (the admin can hide a package)
export function getActivePackages() {
  return getAllPackages().filter(travelPackage => travelPackage.isActive === true);
}

export function getFeaturedPackages() {
  return getActivePackages().filter(travelPackage => travelPackage.featured === true);
}

// The id can come from the URL (string), so it is converted with Number()
export function getPackageById(id) {
  const packageId = Number(id);
  const travelPackage = getAllPackages().find(item => item.id === packageId);
  return travelPackage === undefined ? null : travelPackage;
}

export function getCategories() {
  return PACKAGE_CATEGORIES;
}

// Departure dates that are still in the future, sorted chronologically
export function getUpcomingDepartureDates(travelPackage) {
  if (travelPackage === null || !Array.isArray(travelPackage.departureDates)) {
    return [];
  }
  return travelPackage.departureDates.filter(date => isFutureDate(date)).sort();
}

// A package can be booked if it is active, has seats and a future departure
export function isPackageBookable(travelPackage) {
  return (
    travelPackage !== null &&
    travelPackage.isActive === true &&
    travelPackage.seatsAvailable > 0 &&
    getUpcomingDepartureDates(travelPackage).length > 0
  );
}

// ---------------------------------------------------------------
// Search and filters (pure function used by the computed properties)
// criteria = { searchText, category, maxPrice, maxDuration, sortBy }
// ---------------------------------------------------------------
export function filterPackages(packages, criteria) {
  const searchText = (criteria.searchText || "").trim().toLowerCase();

  const filteredPackages = packages.filter(travelPackage => {
    const searchableText = (
      travelPackage.title + " " +
      travelPackage.destination + " " +
      travelPackage.country + " " +
      travelPackage.category
    ).toLowerCase();

    if (searchText !== "" && !searchableText.includes(searchText)) {
      return false;
    }
    if (criteria.category && travelPackage.category !== criteria.category) {
      return false;
    }
    if (criteria.maxPrice && travelPackage.price > Number(criteria.maxPrice)) {
      return false;
    }
    if (criteria.maxDuration && travelPackage.durationDays > Number(criteria.maxDuration)) {
      return false;
    }
    return true;
  });

  // sort() modifies the array, so we sort the new filtered array only
  switch (criteria.sortBy) {
    case "priceAsc":
      filteredPackages.sort((a, b) => a.price - b.price);
      break;
    case "priceDesc":
      filteredPackages.sort((a, b) => b.price - a.price);
      break;
    case "durationAsc":
      filteredPackages.sort((a, b) => a.durationDays - b.durationDays);
      break;
    case "titleAsc":
      filteredPackages.sort((a, b) => a.title.localeCompare(b.title));
      break;
    default:
      // "recommended": featured packages first
      filteredPackages.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  return filteredPackages;
}

// ---------------------------------------------------------------
// Validation
// ---------------------------------------------------------------

// Builds a clean package object: trims texts, converts numbers and keeps
// only the expected properties (extra properties are ignored).
function normalizePackageData(data) {
  const departureDates = Array.isArray(data.departureDates) ? data.departureDates : [];
  const included = Array.isArray(data.included) ? data.included : [];

  // Remove empty values and duplicates, then sort the dates
  const uniqueDates = [];
  departureDates.forEach(date => {
    const cleanDate = String(date).trim();
    if (cleanDate !== "" && !uniqueDates.includes(cleanDate)) {
      uniqueDates.push(cleanDate);
    }
  });
  uniqueDates.sort();

  return {
    title: String(data.title || "").trim(),
    destination: String(data.destination || "").trim(),
    country: String(data.country || "").trim(),
    category: String(data.category || "").trim(),
    shortDescription: String(data.shortDescription || "").trim(),
    description: String(data.description || "").trim(),
    image: String(data.image || "").trim(),
    price: Number(data.price),
    durationDays: Number(data.durationDays),
    seatsAvailable: Number(data.seatsAvailable),
    departureDates: uniqueDates,
    included: included.map(item => String(item).trim()).filter(item => item !== ""),
    featured: data.featured === true,
    isActive: data.isActive === true
  };
}

// Returns an object { fieldName: "error message" } (empty if everything is valid)
export function validatePackage(packageData) {
  const errors = {};

  if (!hasLengthBetween(packageData.title, 3, 80)) {
    errors.title = "The title must contain between 3 and 80 characters.";
  }
  if (!hasLengthBetween(packageData.destination, 2, 50)) {
    errors.destination = "The destination must contain between 2 and 50 characters.";
  }
  if (!hasLengthBetween(packageData.country, 2, 50)) {
    errors.country = "The country must contain between 2 and 50 characters.";
  }
  if (!PACKAGE_CATEGORIES.includes(packageData.category)) {
    errors.category = "Please choose a valid category.";
  }
  if (!hasLengthBetween(packageData.shortDescription, 10, 160)) {
    errors.shortDescription = "The short description must contain between 10 and 160 characters.";
  }
  if (!hasLengthBetween(packageData.description, 20, 1500)) {
    errors.description = "The description must contain between 20 and 1500 characters.";
  }
  if (
    !isNonEmptyString(packageData.image) ||
    !(packageData.image.startsWith("https://") || packageData.image.startsWith("http://") || packageData.image.startsWith("/"))
  ) {
    errors.image = "The image must be a URL starting with https:// (or a local path starting with /).";
  }
  if (!isPositiveNumber(packageData.price) || packageData.price > 50000) {
    errors.price = "The price must be a number between 1 and 50,000.";
  }
  if (!isIntegerBetween(packageData.durationDays, 1, 60)) {
    errors.durationDays = "The duration must be a whole number of days between 1 and 60.";
  }
  if (!isIntegerBetween(packageData.seatsAvailable, 0, 500)) {
    errors.seatsAvailable = "The number of seats must be a whole number between 0 and 500.";
  }

  const invalidDates = packageData.departureDates.filter(date => !isValidDateString(date));
  const futureDates = packageData.departureDates.filter(date => isFutureDate(date));
  if (packageData.departureDates.length === 0) {
    errors.departureDates = "Add at least one departure date.";
  } else if (invalidDates.length > 0) {
    errors.departureDates = "Invalid date(s): " + invalidDates.join(", ") + ". Use the YYYY-MM-DD format.";
  } else if (futureDates.length === 0) {
    errors.departureDates = "At least one departure date must be in the future.";
  }

  if (packageData.included.length > 15) {
    errors.included = "A package can list at most 15 included services.";
  } else if (packageData.included.some(item => item.length > 80)) {
    errors.included = "Each included service must contain at most 80 characters.";
  }

  return errors;
}

// ---------------------------------------------------------------
// Write operations (used by the admin portal)
// Every function returns { success, errors, travelPackage }
// ---------------------------------------------------------------

export function createPackage(data) {
  const packageData = normalizePackageData(data);
  const errors = validatePackage(packageData);

  if (!hasNoErrors(errors)) {
    return { success: false, errors: errors, travelPackage: null };
  }

  const packages = getAllPackages();

  const duplicate = packages.find(item => item.title.toLowerCase() === packageData.title.toLowerCase());
  if (duplicate !== undefined) {
    return { success: false, errors: { title: "A package with this title already exists." }, travelPackage: null };
  }

  const newPackage = packageData;
  newPackage.id = getNextId(packages);
  packages.push(newPackage);

  if (!writeCollection(STORAGE_KEYS.packages, packages)) {
    return { success: false, errors: { general: "The package could not be saved." }, travelPackage: null };
  }
  return { success: true, errors: {}, travelPackage: newPackage };
}

export function updatePackage(id, data) {
  const packages = getAllPackages();
  const index = packages.findIndex(item => item.id === Number(id));

  if (index === -1) {
    return { success: false, errors: { general: "This package no longer exists." }, travelPackage: null };
  }

  const packageData = normalizePackageData(data);
  const errors = validatePackage(packageData);

  if (!hasNoErrors(errors)) {
    return { success: false, errors: errors, travelPackage: null };
  }

  const duplicate = packages.find(item => {
    return item.id !== Number(id) && item.title.toLowerCase() === packageData.title.toLowerCase();
  });
  if (duplicate !== undefined) {
    return { success: false, errors: { title: "Another package already uses this title." }, travelPackage: null };
  }

  // The id can never be modified
  const updatedPackage = packageData;
  updatedPackage.id = packages[index].id;
  packages[index] = updatedPackage;

  if (!writeCollection(STORAGE_KEYS.packages, packages)) {
    return { success: false, errors: { general: "The package could not be saved." }, travelPackage: null };
  }
  return { success: true, errors: {}, travelPackage: updatedPackage };
}

// A package with active bookings (Pending or Confirmed) cannot be deleted:
// the admin must deactivate it instead, so that no booking loses its package.
export function deletePackage(id) {
  const packageId = Number(id);
  const packages = getAllPackages();
  const index = packages.findIndex(item => item.id === packageId);

  if (index === -1) {
    return { success: false, errors: { general: "This package no longer exists." } };
  }

  const bookings = readCollection(STORAGE_KEYS.bookings);
  const activeBookings = bookings.filter(booking => {
    return booking.packageId === packageId && booking.status !== "Cancelled";
  });

  if (activeBookings.length > 0) {
    return {
      success: false,
      errors: {
        general: "This package has " + activeBookings.length +
          " active booking(s). Deactivate it instead of deleting it."
      }
    };
  }

  packages.splice(index, 1);
  writeCollection(STORAGE_KEYS.packages, packages);
  return { success: true, errors: {} };
}

// Quick toggles used in the admin table (visible / featured)
export function togglePackageField(id, fieldName) {
  if (fieldName !== "isActive" && fieldName !== "featured") {
    return { success: false };
  }

  const packages = getAllPackages();
  const travelPackage = packages.find(item => item.id === Number(id));

  if (travelPackage === undefined) {
    return { success: false };
  }

  travelPackage[fieldName] = !travelPackage[fieldName];
  writeCollection(STORAGE_KEYS.packages, packages);
  return { success: true };
}

// Adds (positive change) or removes (negative change) seats.
// Used by the booking service. Returns false if there are not enough seats.
export function changeAvailableSeats(packageId, change) {
  const packages = getAllPackages();
  const travelPackage = packages.find(item => item.id === Number(packageId));

  if (travelPackage === undefined) {
    return false;
  }

  const newSeatCount = travelPackage.seatsAvailable + change;
  if (newSeatCount < 0) {
    return false;
  }

  travelPackage.seatsAvailable = newSeatCount;
  return writeCollection(STORAGE_KEYS.packages, packages);
}
