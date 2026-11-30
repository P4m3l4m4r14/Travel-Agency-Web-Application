<template>
  <div class="dashboard">
    <header class="admin-header">
      <div>
        <h1>Dashboard</h1>
        <p>Overview of the agency activity.</p>
      </div>
    </header>

    <!-- ===== Key figures ===== -->
    <div class="stat-list">
      <div v-for="card in statCards" :key="card.label" class="stat-card" :class="card.colorClass">
        <p class="stat-label">{{ card.label }}</p>
        <p class="stat-value">{{ card.value }}</p>
        <p class="stat-detail">{{ card.detail }}</p>
      </div>
    </div>

    <div class="dashboard-columns">
      <!-- ===== Bookings waiting for a decision ===== -->
      <section class="panel dashboard-block">
        <div class="block-header">
          <h2>Bookings to confirm</h2>
          <button type="button" class="btn btn-outline btn-small" @click="$emit('navigate', 'bookings')">
            All bookings
          </button>
        </div>

        <div v-if="pendingBookings.length > 0" class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="booking in pendingBookings" :key="booking.id">
                <td class="reference">{{ booking.reference }}</td>
                <td>{{ booking.customer.firstName }} {{ booking.customer.lastName }}</td>
                <td>{{ booking.packageTitle }}</td>
                <td>{{ formatPrice(booking.totalPrice) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="empty-text">No pending booking. Everything is up to date!</p>
      </section>

      <!-- ===== Packages that need attention ===== -->
      <section class="panel dashboard-block">
        <div class="block-header">
          <h2>Packages to watch</h2>
          <button type="button" class="btn btn-outline btn-small" @click="$emit('navigate', 'packages')">
            Manage packages
          </button>
        </div>

        <ul v-if="packagesToWatch.length > 0" class="watch-list">
          <li v-for="item in packagesToWatch" :key="item.travelPackage.id">
            <span class="watch-title">{{ item.travelPackage.title }}</span>
            <span class="watch-reason">{{ item.reason }}</span>
          </li>
        </ul>
        <p v-else class="empty-text">All active packages have seats and upcoming departures.</p>
      </section>
    </div>
  </div>
</template>

<script>
import { getAllPackages, getUpcomingDepartureDates } from "../../services/packageService.js";
import { getAllBookings, getBookingStatistics } from "../../services/bookingService.js";
import { formatPrice } from "../../utils/formatters.js";

export default {
  name: "AdminDashboard",
  emits: ["navigate"],
  data() {
    return {
      packages: getAllPackages(),
      bookings: getAllBookings(),
      statistics: getBookingStatistics()
    };
  },
  computed: {
    activePackageCount() {
      return this.packages.filter(travelPackage => travelPackage.isActive).length;
    },
    statCards() {
      return [
        {
          label: "Travel packages",
          value: this.packages.length,
          detail: this.activePackageCount + " visible on the website",
          colorClass: "navy"
        },
        {
          label: "Bookings",
          value: this.statistics.total,
          detail: this.statistics.cancelled + " cancelled",
          colorClass: "blue"
        },
        {
          label: "Pending",
          value: this.statistics.pending,
          detail: formatPrice(this.statistics.expectedRevenue) + " expected",
          colorClass: "orange"
        },
        {
          label: "Confirmed revenue",
          value: formatPrice(this.statistics.confirmedRevenue),
          detail: this.statistics.confirmed + " confirmed booking(s)",
          colorClass: "green"
        }
      ];
    },
    pendingBookings() {
      return this.bookings.filter(booking => booking.status === "Pending").slice(0, 6);
    },
    // Active packages with few seats or without any future departure
    packagesToWatch() {
      const items = [];

      this.packages.forEach(travelPackage => {
        if (!travelPackage.isActive) {
          return;
        }
        if (getUpcomingDepartureDates(travelPackage).length === 0) {
          items.push({ travelPackage: travelPackage, reason: "No upcoming departure" });
        } else if (travelPackage.seatsAvailable === 0) {
          items.push({ travelPackage: travelPackage, reason: "Sold out" });
        } else if (travelPackage.seatsAvailable <= 5) {
          items.push({ travelPackage: travelPackage, reason: travelPackage.seatsAvailable + " seats left" });
        }
      });

      return items;
    }
  },
  methods: {
    formatPrice
  }
};
</script>

<style scoped>
.admin-header {
  margin-bottom: 24px;
}

.admin-header h1 {
  font-size: 1.8rem;
}

.admin-header p {
  color: #64748b;
}

.stat-list {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  flex: 1;
  min-width: 190px;
  padding: 20px;
  border-radius: 14px;
  background-color: #ffffff;
  border-top: 4px solid #12263f;
  box-shadow: 0 6px 20px rgba(18, 38, 63, 0.06);
}

.stat-card.blue {
  border-top-color: #0369a1;
}

.stat-card.orange {
  border-top-color: #e8604c;
}

.stat-card.green {
  border-top-color: #15803d;
}

.stat-label {
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 600;
}

.stat-value {
  color: #12263f;
  font-size: 1.9rem;
  font-weight: 800;
}

.stat-detail {
  color: #64748b;
  font-size: 0.82rem;
}

.dashboard-columns {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.dashboard-block {
  flex: 1;
  min-width: 320px;
  padding: 22px;
}

.dashboard-columns .dashboard-block:first-child {
  flex: 3;
}

.dashboard-columns .dashboard-block:last-child {
  flex: 2;
}

.block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.block-header h2 {
  font-size: 1.15rem;
}

.reference {
  font-family: "Courier New", monospace;
  font-weight: 700;
}

.watch-list li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #e2e8f0;
}

.watch-list li:last-child {
  border-bottom: none;
}

.watch-title {
  font-weight: 600;
}

.watch-reason {
  color: #92400e;
  background-color: #fef3c7;
  padding: 2px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}

.empty-text {
  color: #64748b;
  padding: 12px 0;
}
</style>
