<template>
  <div class="container section">
    <div v-if="booking" class="confirmation-content">
      <div class="success-header">
        <span class="success-icon">✓</span>
        <h1>Thank you, {{ booking.firstName }}!</h1>
        <p>
          Your booking request has been registered. Keep your reference:
          you will need it with your email address to manage your booking.
        </p>
      </div>

      <div class="panel">
        <BookingSummary :booking="booking" />

        <div class="buttons">
          <button type="button" class="btn btn-secondary" @click="$emit('navigate', 'my-bookings')">Manage my booking</button>
          <button type="button" class="btn btn-outline" @click="$emit('navigate', 'packages')">Browse other trips</button>
        </div>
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

    <div v-else class="panel empty-state">
      <h2>Booking not found</h2>
      <p>Use your reference and your email address on the "My Bookings" page.</p>
      <button type="button" class="btn btn-primary" @click="$emit('navigate', 'my-bookings')">Go to My Bookings</button>
    </div>
  </div>
</template>

<script>
import BookingSummary from "../components/BookingSummary.vue";

export default {
  components: {
    BookingSummary
  },
  props: {
    reference: {
      type: String,
      required: true
    }
  },
  emits: ["navigate"],
  data() {
    return {
      bookings: JSON.parse(localStorage.getItem("travelBookings")) || []
    };
  },
  computed: {
    booking() {
      return this.bookings.find(item => item.reference === this.reference);
    }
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

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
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
