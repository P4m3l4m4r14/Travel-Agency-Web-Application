// =============================================================
// storageService.js
// Low-level access to the browser storage (Web Storage API).
// This is the ONLY file that talks directly to localStorage.
// localStorage only stores strings, so every object is converted
// with JSON.stringify() before saving and JSON.parse() when reading.
// =============================================================

// Keys used in localStorage (grouped in one object to avoid typos)
export const STORAGE_KEYS = {
  packages: "travelAgency_packages",
  bookings: "travelAgency_bookings",
  initialized: "travelAgency_initialized"
};

// Reads an array of objects from localStorage.
// Data coming from the storage is never trusted: if it is missing,
// corrupted or not an array, an empty array is returned.
export function readCollection(key) {
  const storedValue = localStorage.getItem(key);

  if (storedValue === null) {
    return [];
  }

  try {
    const parsedValue = JSON.parse(storedValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    // Keep only real objects that have a numeric id
    return parsedValue.filter(item => {
      return item !== null && typeof item === "object" && typeof item.id === "number";
    });
  } catch (error) {
    console.error("Corrupted data in localStorage for key:", key, error);
    return [];
  }
}

// Saves an array of objects in localStorage.
// Returns true if the operation succeeded, false otherwise
// (for example when the storage quota is exceeded).
export function writeCollection(key, collection) {
  try {
    localStorage.setItem(key, JSON.stringify(collection));
    return true;
  } catch (error) {
    console.error("Unable to save data in localStorage:", error);
    return false;
  }
}

// Returns the next available id of a collection (highest id + 1)
export function getNextId(collection) {
  let highestId = 0;

  collection.forEach(item => {
    if (item.id > highestId) {
      highestId = item.id;
    }
  });

  return highestId + 1;
}

// ----- sessionStorage helpers (data linked to the current tab) -----

export function readSessionValue(key) {
  const storedValue = sessionStorage.getItem(key);

  if (storedValue === null) {
    return null;
  }

  try {
    return JSON.parse(storedValue);
  } catch (error) {
    sessionStorage.removeItem(key);
    return null;
  }
}

export function writeSessionValue(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}

export function removeSessionValue(key) {
  sessionStorage.removeItem(key);
}
