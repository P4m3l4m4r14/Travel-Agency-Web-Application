<!--
  BookingForm — form used to book a package.
  Validation happens in two layers:
    1. HTML5 attributes (required, type="email", min, max...) in the browser
    2. The booking service, which checks everything again before saving
  When the booking is created, the "booking-created" event is sent
  to the parent with the new booking.
-->
<template>
  <form class="booking-form" @submit="handleSubmit">
    <h3 class="form-title">Book this trip</h3>
    <p class="form-subtitle">No payment now: the agency confirms your booking within 48 hours.</p>

    <div v-if="generalError" class="alert alert-error">{{ generalError }}</div>

    <div class="form-row">
      <div class="form-group" :class="{ 'has-error': errors.departureDate }">
        <label for="departureDate">Departure date</label>
        <select id="departureDate" v-model="departureDate" required>
          <option v-for="date in upcomingDates" :key="date" :value="date">
            {{ formatDate(date) }}
          </option>
        </select>
        <p v-if="errors.departureDate" class="field-error">{{ errors.departureDate }}</p>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.travellers }">
        <label for="travellers">Travellers</label>
        <input id="travellers" v-model="travellers" type="number" min="1" :max="maxTravellers" required>
        <p v-if="errors.travellers" class="field-error">{{ errors.travellers }}</p>
        <p v-else class="field-hint">Maximum {{ maxTravellers }} per booking</p>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group" :class="{ 'has-error': errors.firstName }">
        <label for="firstName">First name</label>
        <input id="firstName" v-model="firstName" type="text" minlength="2" maxlength="50" autocomplete="given-name" required>
        <p v-if="errors.firstName" class="field-error">{{ errors.firstName }}</p>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.lastName }">
        <label for="lastName">Last name</label>
        <input id="lastName" v-model="lastName" type="text" minlength="2" maxlength="50" autocomplete="family-name" required>
        <p v-if="errors.lastName" class="field-error">{{ errors.lastName }}</p>
      </div>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.email }">
      <label for="email">Email address</label>
      <input id="email" v-model="email" type="email" maxlength="100" placeholder="name@example.com" autocomplete="email" required>
      <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.phone }">
      <label for="phone">Phone number</label>
      <input
        id="phone"
        v-model="phone"
        type="tel"
        pattern="[0-9 +]{8,20}"
        maxlength="20"
        placeholder="+33 6 12 34 56 78"
        autocomplete="tel"
        required
      >
      <p v-if="errors.phone" class="field-error">{{ errors.phone }}</p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.specialRequests }">
      <label for="specialRequests">Special requests <span class="optional">(optional)</span></label>
      <textarea
        id="specialRequests"
        v-model="specialRequests"
        maxlength="500"
        placeholder="Dietary needs, room preferences, celebrations..."
      ></textarea>
      <p v-if="errors.specialRequests" class="field-error">{{ errors.specialRequests }}</p>
    </div>

    <div class="price-summary">
      <p>
        <span>{{ formatPrice(travelPackage.price) }} &times; {{ travellerCount }} traveller(s)</span>
        <strong>{{ formatPrice(totalPrice) }}</strong>
      </p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.termsAccepted }">
      <label class="checkbox-label">
        <input v-model="termsAccepted" type="checkbox" required>
        <span>I accept the booking conditions. I understand that no payment is taken online.</span>
      </label>
      <p v-if="errors.termsAccepted" class="field-error">{{ errors.termsAccepted }}</p>
    </div>

    <button type="submit" class="btn btn-primary btn-block" :disabled="isSubmitting">
      {{ isSubmitting ? "Sending..." : "Confirm my booking request" }}
    </button>
  </form>
</template>

<script>
import { createBooking } from "../services/bookingService.js";
import { getUpcomingDepartureDates } from "../services/packageService.js";
import { MAX_TRAVELLERS_PER_BOOKING } from "../services/validationService.js";
import { formatPrice, formatDate } from "../utils/formatters.js";

export default {
  name: "BookingForm",
  props: {
    travelPackage: {
      type: Object,
      required: true
    }
  },
  emits: ["booking-created"],
  data() {
    const upcomingDates = getUpcomingDepartureDates(this.travelPackage);

    return {
      departureDate: upcomingDates.length > 0 ? upcomingDates[0] : "",
      travellers: 1,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      specialRequests: "",
      termsAccepted: false,
      errors: {},
      generalError: "",
      isSubmitting: false
    };
  },
  computed: {
    upcomingDates() {
      return getUpcomingDepartureDates(this.travelPackage);
    },
    maxTravellers() {
      return Math.min(MAX_TRAVELLERS_PER_BOOKING, this.travelPackage.seatsAvailable);
    },
    // The input can be empty while the user is typing
    travellerCount() {
      const count = Number(this.travellers);
      return Number.isInteger(count) && count > 0 ? count : 0;
    },
    totalPrice() {
      return this.travelPackage.price * this.travellerCount;
    }
  },
  methods: {
    formatPrice,
    formatDate,
    handleSubmit(event) {
      event.preventDefault();

      this.isSubmitting = true;
      this.errors = {};
      this.generalError = "";

      const result = createBooking({
        packageId: this.travelPackage.id,
        departureDate: this.departureDate,
        travellers: this.travellers,
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        phone: this.phone,
        specialRequests: this.specialRequests,
        termsAccepted: this.termsAccepted
      });

      this.isSubmitting = false;

      if (result.success) {
        this.$emit("booking-created", result.booking);
      } else {
        this.errors = result.errors;
        this.generalError = result.errors.general || "Please correct the highlighted fields.";
      }
    }
  }
};
</script>

<style scoped>
.form-title {
  font-size: 1.35rem;
}

.form-subtitle {
  color: #64748b;
  font-size: 0.9rem;
  margin-bottom: 20px;
}

.optional {
  color: #94a3b8;
  font-weight: 400;
}

.price-summary {
  background-color: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 18px;
}

.price-summary p {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #475569;
}

.price-summary strong {
  color: #12263f;
  font-size: 1.4rem;
}
</style>
