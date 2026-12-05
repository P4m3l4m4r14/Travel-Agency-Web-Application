<template>
  <div class="admin-page">
    <!-- ===== Login form ===== -->
    <div v-if="!isLoggedIn" class="login-wrapper">
      <form class="panel login-form" @submit.prevent="login">
        <span class="login-icon">H</span>
        <h1>Agency portal</h1>
        <p class="login-intro">Sign in to manage travel packages and bookings.</p>

        <div v-if="loginError !== ''" class="alert alert-error">{{ loginError }}</div>

        <div class="form-group">
          <label for="username">Username</label>
          <input id="username" v-model="username" type="text" required>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" v-model="password" type="password" required>
        </div>

        <button type="submit" class="btn btn-secondary btn-block">Sign in</button>
        <p class="demo-hint">Demo account: <strong>admin</strong> / <strong>Travel2026!</strong></p>
      </form>
    </div>

    <!-- ===== Admin portal ===== -->
    <div v-else class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-user">
          <span class="user-avatar">A</span>
          <div>
            <p class="user-name">Agency Manager</p>
            <p class="user-role">Administrator</p>
          </div>
        </div>

        <nav class="admin-menu">
          <button
            v-for="section in sections"
            :key="section.id"
            type="button"
            class="menu-item"
            :class="{ active: activeSection === section.id }"
            @click="openSection(section.id)"
          >
            {{ section.label }}
          </button>
        </nav>

        <button type="button" class="btn btn-outline btn-small logout-button" @click="logout">Log out</button>
      </aside>

      <section class="admin-content">
        <div v-if="message !== ''" class="alert" :class="messageIsError ? 'alert-error' : 'alert-success'">
          {{ message }}
        </div>

        <!-- ===== Dashboard ===== -->
        <div v-if="activeSection === 'dashboard'">
          <header class="admin-header">
            <h1>Dashboard</h1>
            <p>Overview of the agency activity.</p>
          </header>

          <div class="stat-list">
            <div class="stat-card">
              <p class="stat-label">Travel packages</p>
              <p class="stat-value">{{ packages.length }}</p>
              <p class="stat-detail">{{ visiblePackagesCount }} visible on the website</p>
            </div>
            <div class="stat-card blue">
              <p class="stat-label">Bookings</p>
              <p class="stat-value">{{ bookings.length }}</p>
              <p class="stat-detail">{{ countBookings('Cancelled') }} cancelled</p>
            </div>
            <div class="stat-card orange">
              <p class="stat-label">Pending</p>
              <p class="stat-value">{{ countBookings('Pending') }}</p>
              <p class="stat-detail">waiting for confirmation</p>
            </div>
            <div class="stat-card green">
              <p class="stat-label">Confirmed revenue</p>
              <p class="stat-value">€{{ confirmedRevenue }}</p>
              <p class="stat-detail">{{ countBookings('Confirmed') }} confirmed booking(s)</p>
            </div>
          </div>

          <div class="dashboard-columns">
            <section class="panel dashboard-block">
              <h2>Bookings to confirm</h2>
              <table v-if="pendingBookings.length > 0">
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
                    <td>{{ booking.firstName }} {{ booking.lastName }}</td>
                    <td>{{ booking.packageTitle }}</td>
                    <td>€{{ booking.totalPrice }}</td>
                  </tr>
                </tbody>
              </table>
              <p v-else class="empty-text">No pending booking. Everything is up to date!</p>
            </section>

            <section class="panel dashboard-block">
              <h2>Packages with few seats</h2>
              <ul v-if="lowSeatPackages.length > 0" class="watch-list">
                <li v-for="travelPackage in lowSeatPackages" :key="travelPackage.id">
                  <span>{{ travelPackage.title }}</span>
                  <span class="watch-badge">{{ travelPackage.seatsAvailable }} seat(s) left</span>
                </li>
              </ul>
              <p v-else class="empty-text">All visible packages have more than 5 seats.</p>
            </section>
          </div>
        </div>

        <!-- ===== Packages ===== -->
        <div v-else-if="activeSection === 'packages'">
          <!-- The form replaces the table while a package is created or edited -->
          <PackageForm
            v-if="showForm"
            :travel-package="packageToEdit"
            @save="savePackage"
            @cancel="showForm = false"
          />

          <div v-else>
            <header class="admin-header header-with-button">
              <div>
                <h1>Travel packages</h1>
                <p>Create, edit, hide or delete the packages displayed on the website.</p>
              </div>
              <button type="button" class="btn btn-primary" @click="openCreateForm">+ New package</button>
            </header>

            <div class="panel table-panel">
              <div class="toolbar">
                <input v-model="packageSearch" type="text" placeholder="Search a package...">
              </div>
              <div class="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Package</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Days</th>
                      <th>Seats</th>
                      <th>Visible</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="travelPackage in filteredAdminPackages" :key="travelPackage.id" :class="{ hidden: !travelPackage.isActive }">
                      <td>
                        <p class="package-name">{{ travelPackage.title }}</p>
                        <p class="package-place">{{ travelPackage.destination }}, {{ travelPackage.country }}</p>
                      </td>
                      <td>{{ travelPackage.category }}</td>
                      <td>€{{ travelPackage.price }}</td>
                      <td>{{ travelPackage.durationDays }}</td>
                      <td>{{ travelPackage.seatsAvailable }}</td>
                      <td>
                        <label class="checkbox-label">
                          <input v-model="travelPackage.isActive" type="checkbox" @change="savePackages">
                          <span>{{ travelPackage.isActive ? "Yes" : "No" }}</span>
                        </label>
                      </td>
                      <td>
                        <div class="actions">
                          <button type="button" class="btn btn-outline btn-small" @click="openEditForm(travelPackage)">Edit</button>
                          <button type="button" class="btn btn-danger btn-small" @click="deletePackage(travelPackage)">Delete</button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p v-if="filteredAdminPackages.length === 0" class="empty-state">No package found.</p>
            </div>
          </div>
        </div>

        <!-- ===== Bookings ===== -->
        <div v-else-if="activeSection === 'bookings'">
          <header class="admin-header">
            <h1>Bookings</h1>
            <p>Confirm or cancel the booking requests sent by the customers.</p>
          </header>

          <div class="panel table-panel">
            <div class="toolbar">
              <input v-model="bookingSearch" type="text" placeholder="Reference, customer or package...">
              <select v-model="statusFilter">
                <option value="">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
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
                      <p class="package-name">{{ booking.firstName }} {{ booking.lastName }}</p>
                      <p class="package-place">{{ booking.email }}</p>
                    </td>
                    <td>{{ booking.packageTitle }}</td>
                    <td class="nowrap">{{ booking.departureDate }}</td>
                    <td>{{ booking.travellers }}</td>
                    <td>€{{ booking.totalPrice }}</td>
                    <td><StatusBadge :status="booking.status" /></td>
                    <td>
                      <div class="actions">
                        <button v-if="booking.status === 'Pending'" type="button" class="btn btn-success btn-small" @click="confirmBooking(booking)">Confirm</button>
                        <button v-if="booking.status !== 'Cancelled'" type="button" class="btn btn-danger btn-small" @click="cancelBooking(booking)">Cancel</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-if="filteredBookings.length === 0" class="empty-state">No booking found.</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import PackageForm from "../components/PackageForm.vue";
import StatusBadge from "../components/StatusBadge.vue";

// Demo account. Without a server, the password is written in the code:
// it is never saved in localStorage.
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Travel2026!";

export default {
  components: {
    PackageForm,
    StatusBadge
  },
  props: {
    isLoggedIn: {
      type: Boolean,
      required: true
    }
  },
  emits: ["login", "logout"],
  data() {
    return {
      packages: JSON.parse(localStorage.getItem("travelPackages")) || [],
      bookings: JSON.parse(localStorage.getItem("travelBookings")) || [],
      username: "",
      password: "",
      loginError: "",
      activeSection: "dashboard",
      sections: [
        { id: "dashboard", label: "Dashboard" },
        { id: "packages", label: "Travel packages" },
        { id: "bookings", label: "Bookings" }
      ],
      message: "",
      messageIsError: false,
      showForm: false,
      packageToEdit: null,
      packageSearch: "",
      bookingSearch: "",
      statusFilter: ""
    };
  },
  computed: {
    visiblePackagesCount() {
      return this.packages.filter(travelPackage => travelPackage.isActive).length;
    },
    confirmedRevenue() {
      let total = 0;
      this.bookings.forEach(booking => {
        if (booking.status === "Confirmed") {
          total = total + booking.totalPrice;
        }
      });
      return total;
    },
    pendingBookings() {
      return this.bookings.filter(booking => booking.status === "Pending");
    },
    lowSeatPackages() {
      return this.packages.filter(travelPackage => travelPackage.isActive && travelPackage.seatsAvailable <= 5);
    },
    filteredAdminPackages() {
      const search = this.packageSearch.trim().toLowerCase();
      return this.packages.filter(travelPackage => {
        const text = (travelPackage.title + " " + travelPackage.destination + " " + travelPackage.country).toLowerCase();
        return text.includes(search);
      });
    },
    filteredBookings() {
      const search = this.bookingSearch.trim().toLowerCase();
      return this.bookings.filter(booking => {
        const text = (booking.reference + " " + booking.firstName + " " + booking.lastName + " " + booking.email + " " + booking.packageTitle).toLowerCase();
        if (this.statusFilter !== "" && booking.status !== this.statusFilter) {
          return false;
        }
        return text.includes(search);
      });
    }
  },
  methods: {
    // ----- Login -----
    login() {
      if (this.username.trim() === ADMIN_USERNAME && this.password === ADMIN_PASSWORD) {
        this.loginError = "";
        this.password = "";
        this.$emit("login");
      } else {
        // Same message for both fields: we do not say which one is wrong
        this.loginError = "Incorrect username or password.";
        this.password = "";
      }
    },
    logout() {
      this.$emit("logout");
    },
    openSection(sectionId) {
      this.activeSection = sectionId;
      this.showForm = false;
      this.message = "";
    },
    showMessage(text, isError) {
      this.message = text;
      this.messageIsError = isError;
    },
    countBookings(status) {
      return this.bookings.filter(booking => booking.status === status).length;
    },

    // ----- Saving in localStorage -----
    savePackages() {
      localStorage.setItem("travelPackages", JSON.stringify(this.packages));
    },
    saveBookings() {
      localStorage.setItem("travelBookings", JSON.stringify(this.bookings));
    },

    // ----- Packages (create, update, delete) -----
    openCreateForm() {
      this.packageToEdit = null;
      this.message = "";
      this.showForm = true;
    },
    openEditForm(travelPackage) {
      this.packageToEdit = travelPackage;
      this.message = "";
      this.showForm = true;
    },
    getNextPackageId() {
      let highestId = 0;
      this.packages.forEach(travelPackage => {
        if (travelPackage.id > highestId) {
          highestId = travelPackage.id;
        }
      });
      return highestId + 1;
    },
    // Receives the checked data sent by PackageForm (event "save")
    savePackage(packageData) {
      if (this.packageToEdit === null) {
        packageData.id = this.getNextPackageId();
        this.packages.push(packageData);
        this.showMessage("\"" + packageData.title + "\" has been created.", false);
      } else {
        // The edited package is replaced, the other ones stay the same
        packageData.id = this.packageToEdit.id;
        this.packages = this.packages.map(travelPackage => {
          if (travelPackage.id === packageData.id) {
            return packageData;
          }
          return travelPackage;
        });
        this.showMessage("\"" + packageData.title + "\" has been updated.", false);
      }

      this.savePackages();
      this.showForm = false;
    },
    deletePackage(travelPackage) {
      // A package with active bookings cannot be deleted: it must be hidden instead
      const activeBookings = this.bookings.filter(booking => booking.packageId === travelPackage.id && booking.status !== "Cancelled");

      if (activeBookings.length > 0) {
        this.showMessage("\"" + travelPackage.title + "\" has " + activeBookings.length + " active booking(s): untick \"Visible\" to hide it instead of deleting it.", true);
        return;
      }

      if (!confirm("Delete \"" + travelPackage.title + "\"? This cannot be undone.")) {
        return;
      }

      this.packages = this.packages.filter(item => item.id !== travelPackage.id);
      this.savePackages();
      this.showMessage("\"" + travelPackage.title + "\" has been deleted.", false);
    },

    // ----- Bookings (status changes) -----
    confirmBooking(booking) {
      booking.status = "Confirmed";
      this.saveBookings();
      this.showMessage("Booking " + booking.reference + " is now confirmed.", false);
    },
    cancelBooking(booking) {
      if (!confirm("Cancel booking " + booking.reference + "? Its seats will be released.")) {
        return;
      }

      // The seats are given back to the package
      const travelPackage = this.packages.find(item => item.id === booking.packageId);
      if (travelPackage) {
        travelPackage.seatsAvailable = travelPackage.seatsAvailable + booking.travellers;
        this.savePackages();
      }

      booking.status = "Cancelled";
      this.saveBookings();
      this.showMessage("Booking " + booking.reference + " has been cancelled.", false);
    }
  }
};
</script>

<style scoped>
.admin-page {
  background-color: #f1f5f9;
  min-height: 70vh;
}

/* ----- Login ----- */
.login-wrapper {
  display: flex;
  justify-content: center;
  padding: 64px 5%;
}

.login-form {
  width: 100%;
  max-width: 420px;
}

.login-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background-color: #12263f;
  border-bottom: 4px solid #e8604c;
  color: #ffffff;
  font-size: 1.4rem;
  font-weight: 800;
  margin-bottom: 18px;
}

.login-form h1 {
  font-size: 1.6rem;
}

.login-intro {
  color: #64748b;
  margin-bottom: 22px;
}

.demo-hint {
  margin-top: 18px;
  padding: 10px;
  border-radius: 8px;
  background-color: #f1f5f9;
  color: #475569;
  font-size: 0.85rem;
  text-align: center;
}

/* ----- Layout ----- */
.admin-layout {
  display: flex;
  min-height: 80vh;
}

.admin-sidebar {
  width: 250px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 28px 18px;
  background-color: #12263f;
  color: #cbd5e1;
}

.admin-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 20px;
  border-bottom: 1px solid #1e3a5c;
}

.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background-color: #e8604c;
  color: #ffffff;
  font-weight: 700;
}

.user-name {
  color: #ffffff;
  font-weight: 600;
}

.user-role {
  font-size: 0.8rem;
}

.admin-menu {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}

.menu-item {
  padding: 12px 14px;
  border: none;
  border-radius: 8px;
  background: none;
  color: #cbd5e1;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.menu-item:hover {
  background-color: #1d3d63;
  color: #ffffff;
}

.menu-item.active {
  background-color: #e8604c;
  color: #ffffff;
}

.logout-button {
  border-color: #cbd5e1;
  color: #cbd5e1;
}

.logout-button:hover {
  background-color: #ffffff;
  color: #12263f;
}

.admin-content {
  flex: 1;
  min-width: 0;
  padding: 32px;
}

.admin-header {
  margin-bottom: 24px;
}

.admin-header h1 {
  font-size: 1.8rem;
}

.admin-header p {
  color: #64748b;
}

.header-with-button {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

/* ----- Dashboard ----- */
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

.dashboard-block h2 {
  font-size: 1.15rem;
  margin-bottom: 14px;
}

.watch-list li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #e2e8f0;
}

.watch-badge {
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

/* ----- Tables ----- */
.table-panel {
  padding: 0;
  overflow: hidden;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px;
  border-bottom: 1px solid #e2e8f0;
}

.toolbar input {
  flex: 1;
  min-width: 220px;
}

.toolbar select {
  width: 200px;
}

.reference {
  font-family: "Courier New", monospace;
  font-weight: 700;
  white-space: nowrap;
}

.package-name {
  font-weight: 600;
  color: #12263f;
}

.package-place {
  color: #64748b;
  font-size: 0.82rem;
}

tr.hidden td {
  color: #94a3b8;
}

.nowrap {
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: 6px;
}

@media (max-width: 860px) {
  .admin-layout {
    flex-direction: column;
  }

  .admin-sidebar {
    width: 100%;
    gap: 14px;
  }

  .admin-menu {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .admin-content {
    padding: 20px 4%;
  }
}
</style>
