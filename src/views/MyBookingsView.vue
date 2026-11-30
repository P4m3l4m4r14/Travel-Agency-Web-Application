<template>
  <div class="my-bookings-page">
    <section class="page-banner">
      <div class="container">
        <h1>My bookings</h1>
        <p>Find your booking to view its status, modify it or cancel it.</p>
      </div>
    </section>

    <div class="container section-small">
      <!-- ===== Lookup form ===== -->
      <form v-if="booking === null" class="panel lookup-form" @submit="lookupBooking">
        <h2>Find my booking</h2>
        <p class="form-intro">
          Enter the reference you received after booking (for example TRV-A7K2P9)
          and the email address used for the booking.
        </p>

        <div v-if="lookupError" class="alert alert-error">{{ lookupError }}</div>

        <div class="form-group">
          <label for="lookupReference">Booking reference</label>
          <input
            id="lookupReference"
            v-model="lookupReference"
            type="text"
            maxlength="10"
            placeholder="TRV-XXXXXX"
            pattern="[Tt][Rr][Vv]-[A-Za-z0-9]{6}"
            title="Format: TRV- followed by 6 letters or digits"
            required
          >
        </div>

        <div class="form-group">
          <label for="lookupEmail">Email address</label>
          <input id="lookupEmail" v-model="lookupEmail" type="email" maxlength="100" placeholder="name@example.com" required>
        </div>

        <button type="submit" class="btn btn-primary btn-block">Find my booking</button>
      </form>

      <!-- ===== Booking found ===== -->
      <div v-else class="booking-area">
        <div v-if="successMessage" class="alert alert-success">{{ successMessage }}</div>

        <div class="panel">
          <BookingDetails :booking="booking">
            <template #actions>
              <button v-if="canModify && packageIsAvailable" type="button" class="btn btn-secondary" @click="openEditModal">
                Modify booking
              </button>
              <button v-if="canModify" type="button" class="btn btn-danger" @click="isCancelModalOpen = true">
                Cancel booking
              </button>
              <button type="button" class="btn btn-outline" @click="searchAnotherBooking">
                Find another booking
              </button>
            </template>
          </BookingDetails>

          <p v-if="!canModify" class="alert alert-info info-message">
            This booking is cancelled or its departure date has passed: it can no longer be changed.
          </p>
          <p v-else-if="!packageIsAvailable" class="alert alert-info info-message">
            This package is no longer offered by the agency. You can still cancel your booking.
          </p>
        </div>
      </div>
    </div>

    <!-- ===== Modify booking (modal with named slots) ===== -->
    <BaseModal v-if="isEditModalOpen" @close="isEditModalOpen = false">
      <template #header>
        <h2 class="modal-title">Modify booking {{ booking.reference }}</h2>
      </template>

      <form id="editBookingForm" @submit="saveChanges">
        <div v-if="editErrors.general" class="alert alert-error">{{ editErrors.general }}</div>
        <p v-if="booking.status === 'Confirmed'" class="alert alert-info">
          Changing the date or the number of travellers sends your booking back to the agency for confirmation.
        </p>

        <div class="form-row">
          <div class="form-group" :class="{ 'has-error': editErrors.departureDate }">
            <label for="editDepartureDate">Departure date</label>
            <select id="editDepartureDate" v-model="editForm.departureDate" required>
              <option v-for="date in editDateOptions" :key="date" :value="date">{{ formatDate(date) }}</option>
            </select>
            <p v-if="editErrors.departureDate" class="field-error">{{ editErrors.departureDate }}</p>
          </div>

          <div class="form-group" :class="{ 'has-error': editErrors.travellers }">
            <label for="editTravellers">Travellers</label>
            <input id="editTravellers" v-model="editForm.travellers" type="number" min="1" max="10" required>
            <p v-if="editErrors.travellers" class="field-error">{{ editErrors.travellers }}</p>
          </div>
        </div>

        <div class="form-group" :class="{ 'has-error': editErrors.phone }">
          <label for="editPhone">Phone number</label>
          <input id="editPhone" v-model="editForm.phone" type="tel" pattern="[0-9 +]{8,20}" maxlength="20" required>
          <p v-if="editErrors.phone" class="field-error">{{ editErrors.phone }}</p>
        </div>

        <div class="form-group" :class="{ 'has-error': editErrors.specialRequests }">
          <label for="editRequests">Special requests</label>
          <textarea id="editRequests" v-model="editForm.specialRequests" maxlength="500"></textarea>
          <p v-if="editErrors.specialRequests" class="field-error">{{ editErrors.specialRequests }}</p>
        </div>

        <p class="new-total">New total: <strong>{{ formatPrice(editTotalPrice) }}</strong></p>
      </form>

      <template #footer>
        <button type="button" class="btn btn-outline" @click="isEditModalOpen = false">Close</button>
        <!-- form="..." links this button to the form placed in the default slot -->
        <button type="submit" form="editBookingForm" class="btn btn-primary">Save changes</button>
      </template>
    </BaseModal>

    <!-- ===== Cancel booking confirmation ===== -->
    <BaseModal v-if="isCancelModalOpen" @close="isCancelModalOpen = false">
      <template #header>
        <h2 class="modal-title">Cancel this booking?</h2>
      </template>

      <p>
        You are about to cancel booking <strong>{{ booking.reference }}</strong>
        ({{ booking.packageTitle }}, {{ formatDate(booking.departureDate) }}).
        This action cannot be undone.
      </p>
      <p v-if="cancelError" class="alert alert-error cancel-error">{{ cancelError }}</p>

      <template #footer>
        <button type="button" class="btn btn-outline" @click="isCancelModalOpen = false">Keep my booking</button>
        <button type="button" class="btn btn-danger" @click="confirmCancellation">Yes, cancel it</button>
      </template>
    </BaseModal>
  </div>
</template>

<script>
import BookingDetails from "../components/BookingDetails.vue";
import BaseModal from "../components/BaseModal.vue";
import {
  findBooking,
  canCustomerModify,
  updateBookingByCustomer,
  cancelBookingByCustomer
} from "../services/bookingService.js";
import { getPackageById, getUpcomingDepartureDates } from "../services/packageService.js";
import { isFutureDate } from "../services/validationService.js";
import { formatPrice, formatDate } from "../utils/formatters.js";

export default {
  name: "MyBookingsView",
  components: {
    BookingDetails,
    BaseModal
  },
  data() {
    return {
      lookupReference: "",
      lookupEmail: "",
      lookupError: "",
      booking: null,
      successMessage: "",
      isEditModalOpen: false,
      isCancelModalOpen: false,
      editForm: {
        departureDate: "",
        travellers: 1,
        phone: "",
        specialRequests: ""
      },
      editErrors: {},
      cancelError: ""
    };
  },
  computed: {
    canModify() {
      return canCustomerModify(this.booking);
    },
    bookedPackage() {
      return this.booking === null ? null : getPackageById(this.booking.packageId);
    },
    packageIsAvailable() {
      return this.bookedPackage !== null && this.bookedPackage.isActive === true;
    },
    // Upcoming dates of the package + the date already booked
    editDateOptions() {
      const dates = getUpcomingDepartureDates(this.bookedPackage);
      if (this.booking !== null && isFutureDate(this.booking.departureDate) && !dates.includes(this.booking.departureDate)) {
        dates.push(this.booking.departureDate);
        dates.sort();
      }
      return dates;
    },
    editTotalPrice() {
      const travellers = Number(this.editForm.travellers);
      return this.booking === null || !(travellers > 0) ? 0 : this.booking.pricePerPerson * travellers;
    }
  },
  methods: {
    formatPrice,
    formatDate,
    lookupBooking(event) {
      event.preventDefault();
      this.lookupError = "";

      const booking = findBooking(this.lookupReference, this.lookupEmail);

      if (booking === null) {
        this.lookupError = "No booking matches this reference and email address.";
        return;
      }

      // The values are kept (normalised) to identify the booking for the next actions
      this.lookupReference = booking.reference;
      this.lookupEmail = booking.customer.email;
      this.booking = booking;
      this.successMessage = "";
    },
    // Reads the booking again from the storage to display the latest data
    refreshBooking() {
      this.booking = findBooking(this.lookupReference, this.lookupEmail);
    },
    openEditModal() {
      this.editForm.departureDate = this.booking.departureDate;
      this.editForm.travellers = this.booking.travellers;
      this.editForm.phone = this.booking.customer.phone;
      this.editForm.specialRequests = this.booking.specialRequests;
      this.editErrors = {};
      this.successMessage = "";
      this.isEditModalOpen = true;
    },
    saveChanges(event) {
      event.preventDefault();

      const result = updateBookingByCustomer(this.lookupReference, this.lookupEmail, {
        departureDate: this.editForm.departureDate,
        travellers: this.editForm.travellers,
        phone: this.editForm.phone,
        specialRequests: this.editForm.specialRequests
      });

      if (!result.success) {
        this.editErrors = result.errors;
        return;
      }

      this.isEditModalOpen = false;
      this.refreshBooking();
      this.successMessage = "Your booking has been updated.";
    },
    confirmCancellation() {
      const result = cancelBookingByCustomer(this.lookupReference, this.lookupEmail);

      if (!result.success) {
        this.cancelError = result.errors.general;
        return;
      }

      this.isCancelModalOpen = false;
      this.cancelError = "";
      this.refreshBooking();
      this.successMessage = "Your booking has been cancelled.";
    },
    searchAnotherBooking() {
      this.booking = null;
      this.lookupReference = "";
      this.lookupEmail = "";
      this.successMessage = "";
    }
  }
};
</script>

<style scoped>
.section-small {
  padding: 40px 0 24px;
}

.lookup-form {
  max-width: 520px;
  margin: 0 auto;
}

.lookup-form h2 {
  font-size: 1.4rem;
  margin-bottom: 6px;
}

.form-intro {
  color: #64748b;
  font-size: 0.92rem;
  margin-bottom: 20px;
}

.booking-area {
  max-width: 760px;
  margin: 0 auto;
}

.info-message {
  margin: 20px 0 0;
}

.new-total {
  text-align: right;
  color: #475569;
}

.new-total strong {
  color: #e8604c;
  font-size: 1.2rem;
}

.cancel-error {
  margin-top: 14px;
}
</style>
