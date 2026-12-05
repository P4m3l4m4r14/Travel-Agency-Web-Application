<template>
  <div class="detail-page">
    <!-- Package not found or hidden by the agency -->
    <section v-if="!travelPackage" class="container section">
      <div class="panel empty-state">
        <h2>Package not available</h2>
        <p>This travel package does not exist or is no longer offered.</p>
        <button type="button" class="btn btn-primary" @click="$emit('navigate', 'packages')">Browse all packages</button>
      </div>
    </section>

    <div v-else>
      <!-- ===== Header image ===== -->
      <section class="detail-hero">
        <img :src="travelPackage.image" :alt="travelPackage.title">
        <div class="hero-overlay">
          <div class="container">
            <button type="button" class="back-link" @click="$emit('navigate', 'packages')">&larr; Back to packages</button>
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
              <strong>€{{ travelPackage.price }} / person</strong>
            </li>
            <li>
              <span>Seats left</span>
              <strong>{{ travelPackage.seatsAvailable }}</strong>
            </li>
            <li>
              <span>Departures</span>
              <strong>{{ travelPackage.departureDates.length }} date(s)</strong>
            </li>
          </ul>

          <section class="panel content-block">
            <h2>About this trip</h2>
            <p>{{ travelPackage.description }}</p>
          </section>

          <section class="panel content-block">
            <h2>Departure dates</h2>
            <ul class="dates-list">
              <li v-for="date in travelPackage.departureDates" :key="date">{{ date }}</li>
            </ul>
          </section>
        </div>

        <!-- ===== Booking form ===== -->
        <aside class="detail-sidebar">
          <div class="panel">
            <form v-if="isBookable" @submit.prevent="confirmBooking">
              <h3 class="form-title">Book this trip</h3>
              <p class="form-subtitle">No payment now: the agency confirms your booking within 48 hours.</p>

              <div v-if="errorMessages.length > 0" class="alert alert-error">
                <ul class="error-list">
                  <li v-for="message in errorMessages" :key="message">{{ message }}</li>
                </ul>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="departureDate">Departure date</label>
                  <select id="departureDate" v-model="departureDate" required>
                    <option value="">Choose a date</option>
                    <option v-for="date in travelPackage.departureDates" :key="date" :value="date">{{ date }}</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="travellers">Travellers</label>
                  <input id="travellers" v-model="travellers" type="number" min="1" max="10" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="firstName">First name</label>
                  <input id="firstName" v-model="firstName" type="text" required>
                </div>
                <div class="form-group">
                  <label for="lastName">Last name</label>
                  <input id="lastName" v-model="lastName" type="text" required>
                </div>
              </div>

              <div class="form-group">
                <label for="email">Email address</label>
                <input id="email" v-model="email" type="email" placeholder="name@example.com" required>
              </div>

              <div class="form-group">
                <label for="phone">Phone number</label>
                <input id="phone" v-model="phone" type="tel" placeholder="+33 6 12 34 56 78" required>
              </div>

              <div class="form-group">
                <label for="requests">Special requests (optional)</label>
                <textarea id="requests" v-model="specialRequests" placeholder="Dietary needs, room preferences..."></textarea>
              </div>

              <div class="price-summary">
                <span>€{{ travelPackage.price }} &times; {{ travellers }} traveller(s)</span>
                <strong>€{{ totalPrice }}</strong>
              </div>

              <div class="form-group">
                <label class="checkbox-label">
                  <input v-model="termsAccepted" type="checkbox">
                  <span>I accept the booking conditions. I understand that no payment is taken online.</span>
                </label>
              </div>

              <button type="submit" class="btn btn-primary btn-block">Confirm my booking request</button>
            </form>

            <div v-else class="not-available">
              <h3>Not available for booking</h3>
              <p>This package is sold out or has no departure date.</p>
              <button type="button" class="btn btn-outline" @click="$emit('navigate', 'packages')">See other packages</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    packageId: {
      type: Number,
      required: true
    }
  },
  emits: ["booking-created", "navigate"],
  data() {
    return {
      packages: JSON.parse(localStorage.getItem("travelPackages")) || [],
      bookings: JSON.parse(localStorage.getItem("travelBookings")) || [],
      departureDate: "",
      travellers: 1,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      specialRequests: "",
      termsAccepted: false,
      errorMessages: []
    };
  },
  computed: {
    // The package selected on the previous page (hidden packages are not shown)
    travelPackage() {
      return this.packages.find(item => item.id === this.packageId && item.isActive);
    },
    isBookable() {
      return this.travelPackage.seatsAvailable > 0 && this.travelPackage.departureDates.length > 0;
    },
    totalPrice() {
      const count = Number(this.travellers);
      if (count > 0) {
        return this.travelPackage.price * count;
      }
      return 0;
    }
  },
  methods: {
    // Checks every field and returns the list of error messages
    validateBooking() {
      const errors = [];
      const count = Number(this.travellers);

      if (!this.travelPackage.departureDates.includes(this.departureDate)) {
        errors.push("Please choose one of the departure dates.");
      }
      if (!(count >= 1 && count <= 10) || Math.floor(count) !== count) {
        errors.push("The number of travellers must be a whole number between 1 and 10.");
      } else if (count > this.travelPackage.seatsAvailable) {
        errors.push("Only " + this.travelPackage.seatsAvailable + " seat(s) left for this package.");
      }
      if (this.firstName.trim().length < 2 || this.lastName.trim().length < 2) {
        errors.push("The first name and the last name must contain at least 2 characters.");
      }
      if (!this.email.includes("@") || !this.email.includes(".") || this.email.includes(" ")) {
        errors.push("Please enter a valid email address.");
      }
      if (this.phone.trim().length < 8) {
        errors.push("Please enter a valid phone number (at least 8 characters).");
      }
      if (this.specialRequests.length > 500) {
        errors.push("Special requests must contain at most 500 characters.");
      }
      if (!this.termsAccepted) {
        errors.push("You must accept the booking conditions.");
      }

      return errors;
    },
    // New id = highest existing id + 1 (never the length of the array)
    getNextBookingId() {
      let highestId = 0;
      this.bookings.forEach(booking => {
        if (booking.id > highestId) {
          highestId = booking.id;
        }
      });
      return highestId + 1;
    },
    confirmBooking() {
      // The data is read again, in case it changed in another tab
      this.packages = JSON.parse(localStorage.getItem("travelPackages")) || [];
      this.bookings = JSON.parse(localStorage.getItem("travelBookings")) || [];

      if (!this.travelPackage || !this.isBookable) {
        this.errorMessages = ["This package is no longer available."];
        return;
      }

      this.errorMessages = this.validateBooking();
      if (this.errorMessages.length > 0) {
        return;
      }

      const count = Number(this.travellers);
      const newId = this.getNextBookingId();

      // Reference = "TRV-" + id + 4 random digits (unique because the id is unique)
      const randomPart = Math.floor(Math.random() * 9000) + 1000;

      const newBooking = {
        id: newId,
        reference: "TRV-" + newId + randomPart,
        packageId: this.travelPackage.id,
        packageTitle: this.travelPackage.title,
        departureDate: this.departureDate,
        travellers: count,
        pricePerPerson: this.travelPackage.price,
        totalPrice: this.travelPackage.price * count,
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        email: this.email.trim().toLowerCase(),
        phone: this.phone.trim(),
        specialRequests: this.specialRequests.trim(),
        status: "Pending"
      };

      // The booked seats are removed from the package
      this.travelPackage.seatsAvailable = this.travelPackage.seatsAvailable - count;
      this.bookings.push(newBooking);

      localStorage.setItem("travelPackages", JSON.stringify(this.packages));
      localStorage.setItem("travelBookings", JSON.stringify(this.bookings));

      this.$emit("booking-created", newBooking.reference);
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
  border: none;
  background: none;
  padding: 0;
  color: #e2e8f0;
  font-family: inherit;
  font-size: 0.9rem;
  margin-bottom: 14px;
  cursor: pointer;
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

.form-title {
  font-size: 1.35rem;
}

.form-subtitle {
  color: #64748b;
  font-size: 0.9rem;
  margin-bottom: 20px;
}

.error-list {
  list-style: disc;
  padding-left: 20px;
}

.price-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background-color: #f8fafc;
  border: 1px dashed #cbd5e1;
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 18px;
  color: #475569;
}

.price-summary strong {
  color: #12263f;
  font-size: 1.4rem;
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
</style>
