<template>
  <article class="booking-summary">
    <header class="summary-header">
      <div>
        <p class="small-label">Booking reference</p>
        <p class="reference">{{ booking.reference }}</p>
      </div>
      <StatusBadge :status="booking.status" />
    </header>

    <h3 class="package-title">{{ booking.packageTitle }}</h3>

    <ul class="details-list">
      <li>
        <span>Departure</span>
        <strong>{{ booking.departureDate }}</strong>
      </li>
      <li>
        <span>Travellers</span>
        <strong>{{ booking.travellers }}</strong>
      </li>
      <li>
        <span>Price per person</span>
        <strong>€{{ booking.pricePerPerson }}</strong>
      </li>
      <li>
        <span>Total price</span>
        <strong class="total">€{{ booking.totalPrice }}</strong>
      </li>
      <li>
        <span>Lead traveller</span>
        <strong>{{ booking.firstName }} {{ booking.lastName }}</strong>
      </li>
      <li>
        <span>Email</span>
        <strong>{{ booking.email }}</strong>
      </li>
      <li>
        <span>Phone</span>
        <strong>{{ booking.phone }}</strong>
      </li>
    </ul>

    <div v-if="booking.specialRequests !== ''" class="special-requests">
      <p class="small-label">Special requests</p>
      <p>{{ booking.specialRequests }}</p>
    </div>
  </article>
</template>

<script>
import StatusBadge from "./StatusBadge.vue";

export default {
  components: {
    StatusBadge
  },
  props: {
    booking: {
      type: Object,
      required: true
    }
  }
};
</script>

<style scoped>
.summary-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
  margin-bottom: 16px;
}

.small-label {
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
  row-gap: 16px;
}

.details-list li {
  width: 50%;
  padding-right: 12px;
}

.details-list span {
  display: block;
  color: #64748b;
  font-size: 0.82rem;
}

.details-list strong {
  color: #1f2933;
  word-break: break-word;
}

.details-list strong.total {
  color: #e8604c;
  font-size: 1.15rem;
}

.special-requests {
  margin-top: 18px;
  padding: 14px;
  background-color: #f8fafc;
  border-radius: 10px;
}

@media (max-width: 600px) {
  .details-list li {
    width: 100%;
  }
}
</style>
