<template>
  <div class="admin-bookings">
    <header class="admin-header">
      <h1>Bookings</h1>
      <p>Confirm or cancel the booking requests sent by the customers.</p>
    </header>

    <div v-if="successMessage" class="alert alert-success">{{ successMessage }}</div>
    <div v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</div>

    <div class="panel table-panel">
      <!-- Status tabs with the number of bookings in each status -->
      <div class="status-tabs">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="status-tab"
          :class="{ active: statusFilter === tab.value }"
          @click="statusFilter = tab.value"
        >
          {{ tab.label }}
          <span class="tab-count">{{ countByStatus(tab.value) }}</span>
        </button>
      </div>

      <div class="toolbar">
        <SearchInput v-model="searchText" input-id="adminBookingSearch" placeholder="Reference, customer, email or package..." />
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th>Package</th>
              <th>Departure</th>
              <th>Pax</th>
              <th>Total</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="booking in filteredBookings" :key="booking.id">
              <td class="reference">{{ booking.reference }}</td>
              <td>
                <p class="customer-name">{{ booking.customer.firstName }} {{ booking.customer.lastName }}</p>
                <p class="customer-email">{{ booking.customer.email }}</p>
              </td>
              <td>{{ booking.packageTitle }}</td>
              <td class="nowrap">{{ formatDate(booking.departureDate) }}</td>
              <td>{{ booking.travellers }}</td>
              <td class="nowrap">{{ formatPrice(booking.totalPrice) }}</td>
              <td><StatusBadge :status="booking.status" /></td>
              <td>
                <div class="actions">
                  <button type="button" class="btn btn-outline btn-small" @click="selectedBooking = booking">View</button>
                  <button
                    v-if="canChangeTo(booking, 'Confirmed')"
                    type="button"
                    class="btn btn-success btn-small"
                    @click="changeStatus(booking, 'Confirmed')"
                  >
                    Confirm
                  </button>
                  <button
                    v-if="canChangeTo(booking, 'Cancelled')"
                    type="button"
                    class="btn btn-danger btn-small"
                    @click="bookingToCancel = booking"
                  >
                    Cancel
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="filteredBookings.length === 0" class="empty-state">No booking found.</p>
    </div>

    <!-- ===== Booking details ===== -->
    <BaseModal v-if="selectedBooking !== null" @close="selectedBooking = null">
      <template #header>
        <h2 class="modal-title">Booking details</h2>
      </template>

      <BookingDetails :booking="selectedBooking" />

      <template #footer>
        <button type="button" class="btn btn-outline" @click="selectedBooking = null">Close</button>
      </template>
    </BaseModal>

    <!-- ===== Cancellation confirmation ===== -->
    <BaseModal v-if="bookingToCancel !== null" @close="bookingToCancel = null">
      <template #header>
        <h2 class="modal-title">Cancel booking {{ bookingToCancel.reference }}?</h2>
      </template>

      <p>
        The booking of <strong>{{ bookingToCancel.customer.firstName }} {{ bookingToCancel.customer.lastName }}</strong>
        for <strong>{{ bookingToCancel.packageTitle }}</strong> will be cancelled and its
        {{ bookingToCancel.travellers }} seat(s) will be released.
      </p>

      <template #footer>
        <button type="button" class="btn btn-outline" @click="bookingToCancel = null">Back</button>
        <button type="button" class="btn btn-danger" @click="confirmCancellation">Cancel the booking</button>
      </template>
    </BaseModal>
  </div>
</template>

<script>
import BaseModal from "../BaseModal.vue";
import SearchInput from "../SearchInput.vue";
import StatusBadge from "../StatusBadge.vue";
import BookingDetails from "../BookingDetails.vue";
import { getAllBookings, getAllowedStatusChanges, updateBookingStatus } from "../../services/bookingService.js";
import { formatPrice, formatDate } from "../../utils/formatters.js";

export default {
  name: "AdminBookings",
  components: {
    BaseModal,
    SearchInput,
    StatusBadge,
    BookingDetails
  },
  data() {
    return {
      bookings: getAllBookings(),
      searchText: "",
      statusFilter: "",
      statusTabs: [
        { value: "", label: "All" },
        { value: "Pending", label: "Pending" },
        { value: "Confirmed", label: "Confirmed" },
        { value: "Cancelled", label: "Cancelled" }
      ],
      selectedBooking: null,
      bookingToCancel: null,
      successMessage: "",
      errorMessage: ""
    };
  },
  computed: {
    filteredBookings() {
      const searchText = this.searchText.trim().toLowerCase();

      return this.bookings.filter(booking => {
        if (this.statusFilter !== "" && booking.status !== this.statusFilter) {
          return false;
        }

        const text = (
          booking.reference + " " +
          booking.customer.firstName + " " +
          booking.customer.lastName + " " +
          booking.customer.email + " " +
          booking.packageTitle
        ).toLowerCase();

        return searchText === "" || text.includes(searchText);
      });
    }
  },
  methods: {
    formatPrice,
    formatDate,
    countByStatus(status) {
      if (status === "") {
        return this.bookings.length;
      }
      return this.bookings.filter(booking => booking.status === status).length;
    },
    canChangeTo(booking, newStatus) {
      return getAllowedStatusChanges(booking).includes(newStatus);
    },
    changeStatus(booking, newStatus) {
      this.successMessage = "";
      this.errorMessage = "";

      const result = updateBookingStatus(booking.id, newStatus);

      if (result.success) {
        this.successMessage = "Booking " + booking.reference + " is now " + newStatus.toLowerCase() + ".";
      } else {
        this.errorMessage = result.errors.general;
      }

      this.bookings = getAllBookings();
    },
    confirmCancellation() {
      const booking = this.bookingToCancel;
      this.bookingToCancel = null;
      this.changeStatus(booking, "Cancelled");
    }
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

.table-panel {
  padding: 0;
  overflow: hidden;
}

.status-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 12px 18px 0;
  border-bottom: 1px solid #e2e8f0;
}

.status-tab {
  padding: 10px 14px;
  border: none;
  border-bottom: 3px solid transparent;
  background: none;
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
}

.status-tab:hover {
  color: #12263f;
}

.status-tab.active {
  color: #e8604c;
  border-bottom-color: #e8604c;
}

.tab-count {
  display: inline-block;
  min-width: 22px;
  padding: 0 6px;
  margin-left: 4px;
  border-radius: 10px;
  background-color: #f1f5f9;
  color: #475569;
  font-size: 0.78rem;
  text-align: center;
}

.toolbar {
  padding: 18px;
  border-bottom: 1px solid #e2e8f0;
}

.reference {
  font-family: "Courier New", monospace;
  font-weight: 700;
  white-space: nowrap;
}

.customer-name {
  font-weight: 600;
}

.customer-email {
  color: #64748b;
  font-size: 0.82rem;
}

.nowrap {
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: 6px;
}
</style>
