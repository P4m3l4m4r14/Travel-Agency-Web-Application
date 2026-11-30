<!--
  AdminView — agency portal.
  - Not logged in: the login form is displayed.
  - Logged in: a side menu gives access to the three sections.
  The sections are asynchronous components: their code is only
  downloaded when the admin opens them (defineAsyncComponent).
-->
<template>
  <div class="admin-page">
    <AdminLogin v-if="session === null" @logged-in="handleLogin" />

    <div v-else class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-user">
          <span class="user-avatar">{{ session.displayName.charAt(0) }}</span>
          <div>
            <p class="user-name">{{ session.displayName }}</p>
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
            @click="activeSection = section.id"
          >
            {{ section.label }}
          </button>
        </nav>

        <button type="button" class="btn btn-outline btn-small logout-button" @click="handleLogout">
          Log out
        </button>
      </aside>

      <section class="admin-content">
        <AdminDashboard v-if="activeSection === 'dashboard'" @navigate="activeSection = $event" />
        <AdminPackages v-else-if="activeSection === 'packages'" />
        <AdminBookings v-else-if="activeSection === 'bookings'" />
      </section>
    </div>
  </div>
</template>

<script>
import { defineAsyncComponent } from "vue";
import AdminLogin from "../components/admin/AdminLogin.vue";
import { getAdminSession, logoutAdmin } from "../services/authService.js";

export default {
  name: "AdminView",
  components: {
    AdminLogin,
    AdminDashboard: defineAsyncComponent(() => import("../components/admin/AdminDashboard.vue")),
    AdminPackages: defineAsyncComponent(() => import("../components/admin/AdminPackages.vue")),
    AdminBookings: defineAsyncComponent(() => import("../components/admin/AdminBookings.vue"))
  },
  data() {
    return {
      session: getAdminSession(),
      activeSection: "dashboard",
      sections: [
        { id: "dashboard", label: "Dashboard" },
        { id: "packages", label: "Travel packages" },
        { id: "bookings", label: "Bookings" }
      ]
    };
  },
  methods: {
    handleLogin() {
      this.session = getAdminSession();
      this.activeSection = "dashboard";
    },
    handleLogout() {
      logoutAdmin();
      this.session = null;
    }
  }
};
</script>

<style scoped>
.admin-page {
  background-color: #f1f5f9;
  min-height: 70vh;
}

.admin-layout {
  display: flex;
  align-items: stretch;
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
