// =============================================================
// dataInitializer.js
// On the very first visit, the initial data (packages and example
// bookings) is loaded from the JSON files of the "public/data"
// folder with fetch(), then saved in localStorage.
// On the next visits, the data already in localStorage is used.
// =============================================================

import { STORAGE_KEYS, writeCollection } from "./storageService.js";

async function loadJsonFile(path) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error("Unable to load " + path + " (HTTP " + response.status + ")");
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(path + " must contain an array of objects.");
  }
  return data;
}

export async function initializeData() {
  const alreadyInitialized = localStorage.getItem(STORAGE_KEYS.initialized) === "true";

  if (alreadyInitialized) {
    return;
  }

  try {
    const packages = await loadJsonFile("/data/packages.json");
    const bookings = await loadJsonFile("/data/bookings.json");

    writeCollection(STORAGE_KEYS.packages, packages);
    writeCollection(STORAGE_KEYS.bookings, bookings);
    localStorage.setItem(STORAGE_KEYS.initialized, "true");
  } catch (error) {
    // The application still starts, with empty lists
    console.error("Error while loading the initial data:", error);
  }
}
