<template>
  <div class="container section confirmation-page">
    <div v-if="booking !== null" class="confirmation-content">
      <div class="success-header">
        <span class="success-icon">✓</span>
        <h1>Thank you, {{ booking.customer.firstName }}!</h1>
        <p>
          Your booking request has been registered. Keep your reference:
          you will need it with your email address to manage your booking.
        </p>
      </div>

      <div class="panel">
        <BookingDetails :booking="booking">
          <template #actions>
            <router-link to="/my-bookings" class="btn btn-secondary">Manage my booking</router-link>
            <router-link to="/packages" class="btn btn-outline">Browse other trips</router-link>
          </template>
        </BookingDetails>
      </div>

      <div class="panel next-steps">
        <h2>What happens next?</h2>
        <ol>
          <li><strong>Review</strong> — our team checks the availability of your trip.</li>
          <li><strong>Confirmation</strong> — your booking status changes to "Confirmed" within 48 hours.</li>
          <li><strong>Payment</strong> — an advisor contacts you to organise the payment. Nothing is paid online.</li>
        </ol>
      </div>
    </div>

    <!-- The confirmation is only displayed in the tab where the booking was made -->
    <div v-else class="panel empty-state">
      <h2>Confirmation not available</h2>
      <p>To view a booking, use its reference and your email address on the "My Bookings" page.</p>
      <router-link to="/my-bookings" class="btn btn-primary">Go to My Bookings</router-link>
    </div>
  </div>
</template>

<script>
import BookingDetails from "../components/BookingDetails.vue";
import { getLastCreatedBooking } from "../services/bookingService.js";

export default {
  name: "BookingConfirmationView",
  components: {
    BookingDetails
  },
  data() {
    return {
      booking: getLastCreatedBooking(this.$route.params.reference)
    };
  }
};
</script>

<style scoped>
.confirmation-content {
  max-width: 760px;
  margin: 0 auto;
}

.success-header {
  text-align: center;
  margin-bottom: 28px;
}

.success-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background-color: #dcfce7;
  color: #15803d;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 14px;
}

.success-header h1 {
  font-size: 2rem;
  margin-bottom: 8px;
}

.success-header p {
  color: #64748b;
  max-width: 560px;
  margin: 0 auto;
}

.next-steps {
  margin-top: 24px;
}

.next-steps h2 {
  font-size: 1.25rem;
  margin-bottom: 12px;
}

.next-steps ol {
  padding-left: 20px;
}

.next-steps li {
  margin-bottom: 8px;
  color: #334155;
}
</style>
