<template>
  <header class="site-header">
    <div class="container header-inner">
      <router-link to="/" class="logo" @click="closeMenu">
        <span class="logo-icon">H</span>
        <span class="logo-text">Horizon<strong>Travel</strong></span>
      </router-link>

      <!-- Button visible only on small screens -->
      <button
        class="menu-toggle"
        type="button"
        :aria-expanded="isMenuOpen"
        aria-label="Open the navigation menu"
        @click="isMenuOpen = !isMenuOpen"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav class="main-nav" :class="{ open: isMenuOpen }">
        <router-link
          v-for="link in navigationLinks"
          :key="link.path"
          :to="link.path"
          class="nav-link"
          @click="closeMenu"
        >
          {{ link.label }}
        </router-link>
        <router-link to="/packages" class="btn btn-primary btn-small nav-cta" @click="closeMenu">
          Book a trip
        </router-link>
      </nav>
    </div>
  </header>
</template>

<script>
export default {
  name: "AppHeader",
  data() {
    return {
      isMenuOpen: false,
      navigationLinks: [
        { path: "/", label: "Home" },
        { path: "/packages", label: "Packages" },
        { path: "/my-bookings", label: "My Bookings" },
        { path: "/admin", label: "Admin" }
      ]
    };
  },
  methods: {
    closeMenu() {
      this.isMenuOpen = false;
    }
  }
};
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background-color: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 2px 12px rgba(18, 38, 63, 0.05);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background-color: #12263f;
  color: #ffffff;
  font-weight: 800;
  font-size: 1.1rem;
  border-bottom: 4px solid #e8604c;
}

.logo-text {
  font-size: 1.25rem;
  color: #12263f;
}

.logo-text strong {
  color: #e8604c;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.95rem;
  color: #334155;
}

.nav-link:hover {
  background-color: #f1f5f9;
  color: #12263f;
}

/* Class added automatically by Vue Router on the current page link */
.nav-link.router-link-exact-active {
  color: #e8604c;
  background-color: #fdf0ed;
}

.nav-cta {
  margin-left: 8px;
}

.menu-toggle {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
}

.menu-toggle span {
  display: block;
  width: 24px;
  height: 3px;
  border-radius: 2px;
  background-color: #12263f;
}

@media (max-width: 860px) {
  .menu-toggle {
    display: flex;
  }

  .main-nav {
    display: none;
    position: absolute;
    top: 72px;
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: stretch;
    padding: 16px 5%;
    background-color: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    box-shadow: 0 12px 20px rgba(18, 38, 63, 0.08);
  }

  .main-nav.open {
    display: flex;
  }

  .nav-cta {
    margin-left: 0;
    margin-top: 8px;
  }
}
</style>
