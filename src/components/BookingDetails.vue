<!--
  BookingDetails — summary of a booking (used on the confirmation
  page and on the "My Bookings" page). The "actions" slot lets the
  parent add its own buttons under the summary.
-->
<template>
  <article class="booking-details">
    <header class="details-header">
      <div>
        <p class="reference-label">Booking reference</p>
        <p class="reference">{{ booking.reference }}</p>
      </div>
      <StatusBadge :status="booking.status" />
    </header>

    <h3 class="package-title">{{ booking.packageTitle }}</h3>

    <dl class="details-list">
      <div>
        <dt>Departure</dt>
        <dd>{{ formatDate(booking.departureDate) }}</dd>
      </div>
      <div>
        <dt>Travellers</dt>
        <dd>{{ booking.travellers }}</dd>
      </div>
      <div>
        <dt>Price per person</dt>
        <dd>{{ formatPrice(booking.pricePerPerson) }}</dd>
      </div>
      <div>
        <dt>Total price</dt>
        <dd class="total">{{ formatPrice(booking.totalPrice) }}</dd>
      </div>
      <div>
        <dt>Lead traveller</dt>
        <dd>{{ booking.customer.firstName }} {{ booking.customer.lastName }}</dd>
      </div>
      <div>
        <dt>Email</dt>
        <dd>{{ booking.customer.email }}</dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>{{ booking.customer.phone }}</dd>
      </div>
      <div>
        <dt>Booked on</dt>
        <dd>{{ formatDateTime(booking.createdAt) }}</dd>
      </div>
    </dl>

    <div v-if="booking.specialRequests" class="special-requests">
      <p class="requests-label">Special requests</p>
      <p>{{ booking.specialRequests }}</p>
    </div>

    <div class="details-actions">
      <slot name="actions"></slot>
    </div>
  </article>
</template>

<script>
import StatusBadge from "./StatusBadge.vue";
import { formatPrice, formatDate, formatDateTime } from "../utils/formatters.js";

export default {
  name: "BookingDetails",
  components: {
    StatusBadge
  },
  props: {
    booking: {
      type: Object,
      required: true
    }
  },
  methods: {
    formatPrice,
    formatDate,
    formatDateTime
  }
};
</script>

<style scoped>
.details-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 16px;
}

.reference-label,
.requests-label {
  color: #64748b;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.reference {
  font-family: "Courier New", monospace;
  font-size: 1.5rem;
  font-weight: 700;
  color: #12263f;
  letter-spacing: 2px;
}

.package-title {
  font-size: 1.3rem;
  margin-bottom: 16px;
}

.details-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 0;
}

.details-list div {
  width: 50%;
  padding-right: 12px;
}

dt {
  color: #64748b;
  font-size: 0.82rem;
}

dd {
  font-weight: 600;
  color: #1f2933;
  word-break: break-word;
}

dd.total {
  color: #e8604c;
  font-size: 1.15rem;
}

.special-requests {
  margin-top: 18px;
  padding: 14px;
  background-color: #f8fafc;
  border-radius: 10px;
}

.details-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}

@media (max-width: 600px) {
  .details-list div {
    width: 100%;
  }
}
</style>
