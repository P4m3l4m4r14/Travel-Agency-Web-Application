<template>
  <div class="my-bookings-page">
    <section class="page-banner">
      <div class="container">
        <h1>My bookings</h1>
        <p>Find your booking to view its status, modify it or cancel it.</p>
      </div>
    </section>

    <div class="container page-content">
      <!-- ===== Search form ===== -->
      <form v-if="!booking" class="panel lookup-form" @submit.prevent="findBooking">
        <h2>Find my booking</h2>
        <p class="form-intro">
          Enter the reference you received after booking (for example TRV-14821)
          and the email address used for the booking.
        </p>

        <div v-if="lookupError !== ''" class="alert alert-error">{{ lookupError }}</div>

        <div class="form-group">
          <label for="reference">Booking reference</label>
          <input id="reference" v-model="lookupReference" type="text" placeholder="TRV-..." required>
        </div>

        <div class="form-group">
          <label for="lookupEmail">Email address</label>
          <input id="lookupEmail" v-model="lookupEmail" type="email" placeholder="name@example.com" required>
        </div>

        <button type="submit" class="btn btn-primary btn-block">Find my booking</button>
      </form>

      <!-- ===== Booking found ===== -->
      <div v-else class="booking-area">
        <div v-if="successMessage !== ''" class="alert alert-success">{{ successMessage }}</div>

        <div class="panel">
          <BookingSummary :booking="booking" /> <!--Component -->

          <div v-if="!isEditing" class="buttons">
            <button v-if="canModify" type="button" class="btn btn-secondary" @click="startEditing">Modify booking</button>
            <button v-if="booking.status !== 'Cancelled'" type="button" class="btn btn-danger" @click="cancelBooking">Cancel booking</button>
            <button type="button" class="btn btn-outline" @click="searchAgain">Find another booking</button>
          </div>

          <p v-if="booking.status === 'Cancelled'" class="alert alert-info info-message">
            This booking is cancelled: it can no longer be changed.
          </p>
          <p v-else-if="!canModify" class="alert alert-info info-message">
            This package is no longer offered by the agency. You can still cancel your booking.
          </p>
        </div>

        <!-- ===== Edit form (displayed with v-if) ===== -->
        <form v-if="isEditing" class="panel edit-form" @submit.prevent="saveChanges">
          <h2>Modify my booking</h2>

          <p v-if="booking.status === 'Confirmed'" class="alert alert-info">
            Changing the date or the number of travellers sends your booking back to the agency for confirmation.
          </p>

          <div v-if="editErrors.length > 0" class="alert alert-error">
            <ul class="error-list">
              <li v-for="message in editErrors" :key="message">{{ message }}</li>
            </ul>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="editDate">Departure date</label>
              <select id="editDate" v-model="editDate" required>
                <option v-for="date in bookedPackage.departureDates" :key="date" :value="date">{{ date }}</option>
              </select>
            </div>
            <div class="form-group">
              <label for="editTravellers">Travellers</label>
              <input id="editTravellers" v-model="editTravellers" type="number" min="1" max="10" required>
            </div>
          </div>

          <div class="form-group">
            <label for="editPhone">Phone number</label>
            <input id="editPhone" v-model="editPhone" type="tel" required>
          </div>

          <div class="form-group">
            <label for="editRequests">Special requests</label>
            <textarea id="editRequests" v-model="editRequests"></textarea>
          </div>

          <p class="new-total">New total: <strong>€{{ newTotal }}</strong></p>

          <div class="buttons">
            <button type="button" class="btn btn-outline" @click="isEditing = false">Cancel</button>
            <button type="submit" class="btn btn-primary">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import BookingSummary from "../components/BookingSummary.vue";

export default {
  components: {
    BookingSummary
  },
  data() {
    return {
      packages: JSON.parse(localStorage.getItem("travelPackages")) || [],
      bookings: JSON.parse(localStorage.getItem("travelBookings")) || [],
      lookupReference: "",
      lookupEmail: "",
      lookupError: "",
      foundBookingId: null,
      successMessage: "",
      isEditing: false,
      editDate: "",
      editTravellers: 1,
      editPhone: "",
      editRequests: "",
      editErrors: []
    };
  },
  computed: {
    booking() {
      return this.bookings.find(item => item.id === this.foundBookingId);
    },
    // The package of the booking (it may have been hidden or deleted by the agency)
    bookedPackage() {
      return this.packages.find(item => item.id === this.booking.packageId && item.isActive);
    },
    canModify() {
      return this.booking.status !== "Cancelled" && this.bookedPackage !== undefined;
    },
    newTotal() {
      const count = Number(this.editTravellers);
      if (count > 0) {
        return this.booking.pricePerPerson * count;
      }
      return 0;
    }
  },
  methods: {
    saveData() {
      localStorage.setItem("travelPackages", JSON.stringify(this.packages));
      localStorage.setItem("travelBookings", JSON.stringify(this.bookings));
    },
    findBooking() {
      const reference = this.lookupReference.trim().toUpperCase();
      const email = this.lookupEmail.trim().toLowerCase();

      // The reference AND the email must match the same booking
      const result = this.bookings.find(item => item.reference === reference && item.email === email);

      if (!result) {
        // Same message whatever is wrong: nobody can guess the existing references
        this.lookupError = "No booking matches this reference and email address.";
        return;
      }

      this.lookupError = "";
      this.successMessage = "";
      this.foundBookingId = result.id;
    },
    startEditing() {
      this.editDate = this.booking.departureDate;
      this.editTravellers = this.booking.travellers;
      this.editPhone = this.booking.phone;
      this.editRequests = this.booking.specialRequests;
      this.editErrors = [];
      this.successMessage = "";
      this.isEditing = true;
    },
    saveChanges() {
      const errors = [];
      const count = Number(this.editTravellers);
      // Only the extra travellers need free seats
      const extraSeats = count - this.booking.travellers;

      if (!this.bookedPackage.departureDates.includes(this.editDate)) {
        errors.push("Please choose one of the departure dates.");
      }
      if (!(count >= 1 && count <= 10) || Math.floor(count) !== count) {
        errors.push("The number of travellers must be a whole number between 1 and 10.");
      } else if (extraSeats > this.bookedPackage.seatsAvailable) {
        errors.push("Not enough seats: only " + this.bookedPackage.seatsAvailable + " seat(s) left.");
      }
      if (this.editPhone.trim().length < 8) {
        errors.push("Please enter a valid phone number (at least 8 characters).");
      }
      if (this.editRequests.length > 500) {
        errors.push("Special requests must contain at most 500 characters.");
      }

      this.editErrors = errors;
      if (errors.length > 0) {
        return;
      }

      // A confirmed booking whose trip changes must be checked again by the agency
      if (this.booking.status === "Confirmed" && (this.editDate !== this.booking.departureDate || count !== this.booking.travellers)) {
        this.booking.status = "Pending";
      }

      this.bookedPackage.seatsAvailable = this.bookedPackage.seatsAvailable - extraSeats;
      this.booking.departureDate = this.editDate;
      this.booking.travellers = count;
      this.booking.totalPrice = this.booking.pricePerPerson * count;
      this.booking.phone = this.editPhone.trim();
      this.booking.specialRequests = this.editRequests.trim();

      this.saveData();
      this.isEditing = false;
      this.successMessage = "Your booking has been updated.";
    },
    cancelBooking() {
      if (!confirm("Do you really want to cancel booking " + this.booking.reference + "?")) {
        return;
      }

      // The seats are given back to the package (if it still exists)
      const travelPackage = this.packages.find(item => item.id === this.booking.packageId);
      if (travelPackage) {
        travelPackage.seatsAvailable = travelPackage.seatsAvailable + this.booking.travellers;
      }

      this.booking.status = "Cancelled";
      this.saveData();
      this.isEditing = false;
      this.successMessage = "Your booking has been cancelled.";
    },
    searchAgain() {
      this.foundBookingId = null;
      this.lookupReference = "";
      this.lookupEmail = "";
      this.successMessage = "";
      this.isEditing = false;
    }
  }
};
</script>

<style scoped>
.page-content {
  padding: 40px 0 24px;
}

.lookup-form {
  max-width: 520px;
  margin: 0 auto;
}

.lookup-form h2,
.edit-form h2 {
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

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

.info-message {
  margin: 20px 0 0;
}

.edit-form {
  margin-top: 24px;
}

.edit-form h2 {
  margin-bottom: 16px;
}

.error-list {
  list-style: disc;
  padding-left: 20px;
}

.new-total {
  text-align: right;
  color: #475569;
}

.new-total strong {
  color: #e8604c;
  font-size: 1.2rem;
}
</style>
