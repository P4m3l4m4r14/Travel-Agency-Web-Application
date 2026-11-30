<template>
  <div class="detail-page">
    <!-- Package not found or hidden by the agency -->
    <section v-if="travelPackage === null" class="container section">
      <div class="panel empty-state">
        <h2>Package not found</h2>
        <p>This travel package does not exist or is no longer available.</p>
        <router-link to="/packages" class="btn btn-primary">Browse all packages</router-link>
      </div>
    </section>

    <template v-else>
      <!-- ===== Header image ===== -->
      <section class="detail-hero">
        <img :src="travelPackage.image" :alt="travelPackage.title" @error="useFallbackImage">
        <div class="hero-overlay">
          <div class="container">
            <router-link to="/packages" class="back-link">&larr; Back to packages</router-link>
            <span class="category-tag">{{ travelPackage.category }}</span>
            <h1>{{ travelPackage.title }}</h1>
            <p class="location">{{ travelPackage.destination }}, {{ travelPackage.country }}</p>
          </div>
        </div>
      </section>

      <div class="container detail-layout">
        <!-- ===== Package information ===== -->
        <div class="detail-content">
          <ul class="key-facts panel">
            <li>
              <span>Duration</span>
              <strong>{{ travelPackage.durationDays }} days</strong>
            </li>
            <li>
              <span>Price</span>
              <strong>{{ formatPrice(travelPackage.price) }} / person</strong>
            </li>
            <li>
              <span>Seats left</span>
              <strong>{{ travelPackage.seatsAvailable }}</strong>
            </li>
            <li>
              <span>Next departure</span>
              <strong>{{ upcomingDates.length > 0 ? formatDate(upcomingDates[0]) : "None" }}</strong>
            </li>
          </ul>

          <section class="panel content-block">
            <h2>About this trip</h2>
            <p class="lead">{{ travelPackage.shortDescription }}</p>
            <p>{{ travelPackage.description }}</p>
          </section>

          <section v-if="travelPackage.included.length > 0" class="panel content-block">
            <h2>What's included</h2>
            <ul class="included-list">
              <li v-for="service in travelPackage.included" :key="service">{{ service }}</li>
            </ul>
          </section>

          <section class="panel content-block">
            <h2>Departure dates</h2>
            <ul v-if="upcomingDates.length > 0" class="dates-list">
              <li v-for="date in upcomingDates" :key="date">{{ formatDate(date) }}</li>
            </ul>
            <p v-else class="muted">No upcoming departure for this package.</p>
          </section>
        </div>

        <!-- ===== Booking ===== -->
        <aside class="detail-sidebar">
          <div class="panel booking-panel">
            <BookingForm
              v-if="isBookable"
              :travel-package="travelPackage"
              @booking-created="goToConfirmation"
            />
            <div v-else class="not-available">
              <h3>Not available for booking</h3>
              <p v-if="travelPackage.seatsAvailable === 0">This package is sold out.</p>
              <p v-else>There is no upcoming departure date for this package.</p>
              <router-link to="/packages" class="btn btn-outline">See other packages</router-link>
            </div>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>

<script>
import BookingForm from "../components/BookingForm.vue";
import { getPackageById, getUpcomingDepartureDates, isPackageBookable } from "../services/packageService.js";
import { formatPrice, formatDate, useFallbackImage } from "../utils/formatters.js";

export default {
  name: "PackageDetailView",
  components: {
    BookingForm
  },
  computed: {
    // The id comes from the URL: /packages/:id
    travelPackage() {
      const travelPackage = getPackageById(this.$route.params.id);

      // Hidden packages are not shown to customers
      if (travelPackage === null || travelPackage.isActive !== true) {
        return null;
      }
      return travelPackage;
    },
    upcomingDates() {
      return getUpcomingDepartureDates(this.travelPackage);
    },
    isBookable() {
      return isPackageBookable(this.travelPackage);
    }
  },
  methods: {
    formatPrice,
    formatDate,
    useFallbackImage,
    goToConfirmation(booking) {
      this.$router.push({ name: "booking-confirmation", params: { reference: booking.reference } });
    }
  }
};
</script>

<style scoped>
.detail-hero {
  position: relative;
  height: 420px;
  background-color: #12263f;
  overflow: hidden;
}

.detail-hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 80px 0 36px;
  background-image: linear-gradient(to top, rgba(11, 26, 44, 0.92), rgba(11, 26, 44, 0));
  color: #ffffff;
}

.back-link {
  display: block;
  color: #e2e8f0;
  font-size: 0.9rem;
  margin-bottom: 14px;
}

.back-link:hover {
  color: #ffffff;
}

.category-tag {
  display: inline-block;
  background-color: #e8604c;
  padding: 3px 12px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.detail-hero h1 {
  color: #ffffff;
  font-size: 2.6rem;
}

.location {
  color: #e2e8f0;
  font-size: 1.1rem;
}

.detail-layout {
  display: flex;
  align-items: flex-start;
  gap: 28px;
  padding: 36px 0;
}

.detail-content {
  flex: 1;
  min-width: 0;
}

.detail-sidebar {
  width: 420px;
  flex-shrink: 0;
  position: sticky;
  top: 96px;
}

.key-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}

.key-facts li {
  flex: 1;
  min-width: 130px;
}

.key-facts span {
  display: block;
  color: #64748b;
  font-size: 0.82rem;
}

.key-facts strong {
  color: #12263f;
}

.content-block {
  margin-bottom: 24px;
}

.content-block h2 {
  font-size: 1.35rem;
  margin-bottom: 12px;
}

.lead {
  font-size: 1.08rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 10px;
}

.included-list {
  display: flex;
  flex-wrap: wrap;
}

.included-list li {
  width: 50%;
  padding: 6px 0 6px 28px;
  position: relative;
}

.included-list li::before {
  content: "✓";
  position: absolute;
  left: 0;
  top: 6px;
  color: #15803d;
  font-weight: 700;
}

.dates-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.dates-list li {
  padding: 8px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background-color: #f8fafc;
  font-weight: 600;
}

.muted {
  color: #64748b;
}

.not-available {
  text-align: center;
}

.not-available h3 {
  margin-bottom: 8px;
}

.not-available p {
  color: #64748b;
  margin-bottom: 18px;
}

@media (max-width: 960px) {
  .detail-layout {
    flex-direction: column;
    align-items: stretch;
  }

  .detail-sidebar {
    width: 100%;
    position: static;
  }

  .detail-hero {
    height: 320px;
  }

  .detail-hero h1 {
    font-size: 1.9rem;
  }
}

@media (max-width: 600px) {
  .included-list li {
    width: 100%;
  }
}
</style>
