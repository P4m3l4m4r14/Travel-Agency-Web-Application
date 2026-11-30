// =============================================================
// bookingService.js
// Business logic for bookings: creation, lookup, modification,
// cancellation and status management. No real payment is made:
// a booking is created with the "Pending" status and the agency
// confirms it from the admin portal.
// =============================================================

import {
  STORAGE_KEYS,
  readCollection,
  writeCollection,
  getNextId,
  readSessionValue,
  writeSessionValue
} from "./storageService.js";
import {
  BOOKING_STATUSES,
  MAX_TRAVELLERS_PER_BOOKING,
  hasLengthBetween,
  isValidEmail,
  isValidPhone,
  isIntegerBetween,
  isFutureDate,
  hasNoErrors
} from "./validationService.js";
import {
  getPackageById,
  getUpcomingDepartureDates,
  isPackageBookable,
  changeAvailableSeats
} from "./packageService.js";

const LAST_BOOKING_KEY = "travelAgency_lastBookingReference";

// Allowed status changes for the admin: { currentStatus: [possible new statuses] }
const ALLOWED_STATUS_CHANGES = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Cancelled"],
  Cancelled: []
};

// ---------------------------------------------------------------
// Read operations
// ---------------------------------------------------------------

// All bookings, most recent first
export function getAllBookings() {
  const bookings = readCollection(STORAGE_KEYS.bookings);
  bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return bookings;
}

// A customer finds a booking with its reference AND its email address.
// The message is the same when one of them is wrong, so that nobody can
// discover which references exist.
export function findBooking(reference, email) {
  const cleanReference = String(reference || "").trim().toUpperCase();
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (cleanReference === "" || cleanEmail === "") {
    return null;
  }

  const booking = readCollection(STORAGE_KEYS.bookings).find(item => {
    return item.reference === cleanReference && item.customer.email.toLowerCase() === cleanEmail;
  });

  return booking === undefined ? null : booking;
}

// Used by the confirmation page: the booking is only displayed in the tab
// where it was created (the reference is kept in sessionStorage).
export function getLastCreatedBooking(reference) {
  const lastReference = readSessionValue(LAST_BOOKING_KEY);

  if (lastReference === null || lastReference !== reference) {
    return null;
  }

  const booking = readCollection(STORAGE_KEYS.bookings).find(item => item.reference === reference);
  return booking === undefined ? null : booking;
}

// A customer can modify or cancel a booking that is not cancelled
// and whose departure date is still in the future.
export function canCustomerModify(booking) {
  return booking !== null && booking.status !== "Cancelled" && isFutureDate(booking.departureDate);
}

// Possible new statuses for a booking (used by the admin buttons)
export function getAllowedStatusChanges(booking) {
  return ALLOWED_STATUS_CHANGES[booking.status] || [];
}

// ---------------------------------------------------------------
// Validation
// ---------------------------------------------------------------

function validateCustomer(customer) {
  const errors = {};

  if (!hasLengthBetween(customer.firstName, 2, 50)) {
    errors.firstName = "The first name must contain between 2 and 50 characters.";
  }
  if (!hasLengthBetween(customer.lastName, 2, 50)) {
    errors.lastName = "The last name must contain between 2 and 50 characters.";
  }
  if (!isValidEmail(customer.email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!isValidPhone(customer.phone)) {
    errors.phone = "Please enter a valid phone number (digits, spaces and + only).";
  }

  return errors;
}

// Checks the trip details. "seatsAlreadyHeld" is the number of seats the
// booking already holds (0 for a new booking), used when a booking is modified.
function validateTrip(tripData, travelPackage, seatsAlreadyHeld, currentDepartureDate) {
  const errors = {};
  const upcomingDates = getUpcomingDepartureDates(travelPackage);

  // When modifying, the customer can keep the date that was already booked
  const dateIsAllowed =
    upcomingDates.includes(tripData.departureDate) ||
    (tripData.departureDate === currentDepartureDate && isFutureDate(currentDepartureDate));

  if (!dateIsAllowed) {
    errors.departureDate = "Please choose one of the available departure dates.";
  }

  if (!isIntegerBetween(tripData.travellers, 1, MAX_TRAVELLERS_PER_BOOKING)) {
    errors.travellers = "The number of travellers must be between 1 and " + MAX_TRAVELLERS_PER_BOOKING + ".";
  } else if (tripData.travellers - seatsAlreadyHeld > travelPackage.seatsAvailable) {
    const maxPossible = travelPackage.seatsAvailable + seatsAlreadyHeld;
    errors.travellers = "Only " + maxPossible + " seat(s) available for this package.";
  }

  if (tripData.specialRequests.length > 500) {
    errors.specialRequests = "Special requests must contain at most 500 characters.";
  }

  return errors;
}

// Generates a unique reference such as "TRV-K8P2QX"
function generateReference(existingBookings) {
  // Letters and digits that cannot be confused (no O/0, I/1)
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let reference = "";

  do {
    reference = "TRV-";
    for (let i = 0; i < 6; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      reference += characters[randomIndex];
    }
  } while (existingBookings.some(booking => booking.reference === reference));

  return reference;
}

// ---------------------------------------------------------------
// Write operations — every function returns { success, errors, booking }
// ---------------------------------------------------------------

// data = { packageId, departureDate, travellers, firstName, lastName,
//          email, phone, specialRequests, termsAccepted }
export function createBooking(data) {
  const travelPackage = getPackageById(data.packageId);

  if (!isPackageBookable(travelPackage)) {
    return { success: false, errors: { general: "This package is not available for booking." }, booking: null };
  }

  const customer = {
    firstName: String(data.firstName || "").trim(),
    lastName: String(data.lastName || "").trim(),
    email: String(data.email || "").trim().toLowerCase(),
    phone: String(data.phone || "").trim()
  };
  const tripData = {
    departureDate: String(data.departureDate || ""),
    travellers: Number(data.travellers),
    specialRequests: String(data.specialRequests || "").trim()
  };

  const errors = validateCustomer(customer);
  const tripErrors = validateTrip(tripData, travelPackage, 0, null);
  Object.keys(tripErrors).forEach(field => {
    errors[field] = tripErrors[field];
  });

  if (data.termsAccepted !== true) {
    errors.termsAccepted = "You must accept the booking conditions.";
  }

  if (!hasNoErrors(errors)) {
    return { success: false, errors: errors, booking: null };
  }

  // 1. Reserve the seats
  if (!changeAvailableSeats(travelPackage.id, -tripData.travellers)) {
    return { success: false, errors: { travellers: "Not enough seats available." }, booking: null };
  }

  // 2. Save the booking
  const bookings = readCollection(STORAGE_KEYS.bookings);
  const now = new Date().toISOString();

  const newBooking = {
    id: getNextId(bookings),
    reference: generateReference(bookings),
    packageId: travelPackage.id,
    packageTitle: travelPackage.title,
    departureDate: tripData.departureDate,
    travellers: tripData.travellers,
    pricePerPerson: travelPackage.price,
    totalPrice: travelPackage.price * tripData.travellers,
    customer: customer,
    specialRequests: tripData.specialRequests,
    status: "Pending",
    createdAt: now,
    updatedAt: now
  };

  bookings.push(newBooking);

  if (!writeCollection(STORAGE_KEYS.bookings, bookings)) {
    // The booking could not be saved: give the seats back
    changeAvailableSeats(travelPackage.id, tripData.travellers);
    return { success: false, errors: { general: "The booking could not be saved. Please try again." }, booking: null };
  }

  writeSessionValue(LAST_BOOKING_KEY, newBooking.reference);
  return { success: true, errors: {}, booking: newBooking };
}

// The customer can change the date, the number of travellers,
// the phone number and the special requests.
// data = { departureDate, travellers, phone, specialRequests }
export function updateBookingByCustomer(reference, email, data) {
  const booking = findBooking(reference, email);

  if (booking === null) {
    return { success: false, errors: { general: "Booking not found." }, booking: null };
  }
  if (!canCustomerModify(booking)) {
    return { success: false, errors: { general: "This booking can no longer be modified." }, booking: null };
  }

  const travelPackage = getPackageById(booking.packageId);
  if (travelPackage === null || travelPackage.isActive !== true) {
    return {
      success: false,
      errors: { general: "This package is no longer available. You can only cancel this booking." },
      booking: null
    };
  }

  const phone = String(data.phone || "").trim();
  const tripData = {
    departureDate: String(data.departureDate || ""),
    travellers: Number(data.travellers),
    specialRequests: String(data.specialRequests || "").trim()
  };

  const errors = validateTrip(tripData, travelPackage, booking.travellers, booking.departureDate);
  if (!isValidPhone(phone)) {
    errors.phone = "Please enter a valid phone number (digits, spaces and + only).";
  }
  if (!hasNoErrors(errors)) {
    return { success: false, errors: errors, booking: null };
  }

  // Update the seats with the difference (positive = more seats needed)
  const seatDifference = tripData.travellers - booking.travellers;
  if (seatDifference !== 0 && !changeAvailableSeats(travelPackage.id, -seatDifference)) {
    return { success: false, errors: { travellers: "Not enough seats available." }, booking: null };
  }

  const bookings = readCollection(STORAGE_KEYS.bookings);
  const storedBooking = bookings.find(item => item.id === booking.id);

  const tripHasChanged =
    tripData.departureDate !== storedBooking.departureDate || tripData.travellers !== storedBooking.travellers;

  storedBooking.departureDate = tripData.departureDate;
  storedBooking.travellers = tripData.travellers;
  storedBooking.totalPrice = storedBooking.pricePerPerson * tripData.travellers;
  storedBooking.customer.phone = phone;
  storedBooking.specialRequests = tripData.specialRequests;
  storedBooking.updatedAt = new Date().toISOString();

  // A modified trip must be checked again by the agency
  if (tripHasChanged && storedBooking.status === "Confirmed") {
    storedBooking.status = "Pending";
  }

  if (!writeCollection(STORAGE_KEYS.bookings, bookings)) {
    changeAvailableSeats(travelPackage.id, seatDifference);
    return { success: false, errors: { general: "The booking could not be saved." }, booking: null };
  }
  return { success: true, errors: {}, booking: storedBooking };
}

// Cancels a booking and gives the seats back to the package
function cancelBooking(bookingId) {
  const bookings = readCollection(STORAGE_KEYS.bookings);
  const booking = bookings.find(item => item.id === bookingId);

  if (booking === undefined || booking.status === "Cancelled") {
    return { success: false, errors: { general: "This booking cannot be cancelled." }, booking: null };
  }

  booking.status = "Cancelled";
  booking.updatedAt = new Date().toISOString();
  writeCollection(STORAGE_KEYS.bookings, bookings);

  // If the package was deleted in the meantime, there are no seats to give back
  changeAvailableSeats(booking.packageId, booking.travellers);

  return { success: true, errors: {}, booking: booking };
}

export function cancelBookingByCustomer(reference, email) {
  const booking = findBooking(reference, email);

  if (booking === null) {
    return { success: false, errors: { general: "Booking not found." }, booking: null };
  }
  if (!canCustomerModify(booking)) {
    return { success: false, errors: { general: "This booking can no longer be cancelled." }, booking: null };
  }
  return cancelBooking(booking.id);
}

// Admin: change the status of a booking (Pending -> Confirmed, ... -> Cancelled)
export function updateBookingStatus(bookingId, newStatus) {
  if (!BOOKING_STATUSES.includes(newStatus)) {
    return { success: false, errors: { general: "Unknown status." }, booking: null };
  }

  const bookings = readCollection(STORAGE_KEYS.bookings);
  const booking = bookings.find(item => item.id === Number(bookingId));

  if (booking === undefined) {
    return { success: false, errors: { general: "Booking not found." }, booking: null };
  }
  if (!getAllowedStatusChanges(booking).includes(newStatus)) {
    return {
      success: false,
      errors: { general: "A " + booking.status + " booking cannot become " + newStatus + "." },
      booking: null
    };
  }

  if (newStatus === "Cancelled") {
    return cancelBooking(booking.id);
  }

  booking.status = newStatus;
  booking.updatedAt = new Date().toISOString();
  writeCollection(STORAGE_KEYS.bookings, bookings);
  return { success: true, errors: {}, booking: booking };
}

// ---------------------------------------------------------------
// Statistics for the admin dashboard
// ---------------------------------------------------------------
export function getBookingStatistics() {
  const bookings = readCollection(STORAGE_KEYS.bookings);

  const statistics = {
    total: bookings.length,
    pending: 0,
    confirmed: 0,
    cancelled: 0,
    confirmedRevenue: 0,
    expectedRevenue: 0,
    travellers: 0
  };

  bookings.forEach(booking => {
    if (booking.status === "Pending") {
      statistics.pending++;
      statistics.expectedRevenue += booking.totalPrice;
      statistics.travellers += booking.travellers;
    } else if (booking.status === "Confirmed") {
      statistics.confirmed++;
      statistics.confirmedRevenue += booking.totalPrice;
      statistics.travellers += booking.travellers;
    } else {
      statistics.cancelled++;
    }
  });

  return statistics;
}
