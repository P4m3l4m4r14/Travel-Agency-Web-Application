<template>
  <header class="site-header">
    <div class="container header-inner">
      <button type="button" class="logo" @click="goTo('home')">
        <span class="logo-icon">H</span>
        <span class="logo-text">Horizon<strong>Travel</strong></span>
      </button>

      <!-- Menu button, only visible on small screens -->
      <button type="button" class="menu-toggle" @click="isMenuOpen = !isMenuOpen">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav class="main-nav" :class="{ open: isMenuOpen }">
        <button
          v-for="link in links"
          :key="link.page"
          type="button"
          class="nav-link"
          :class="{ active: currentPage === link.page }"
          @click="goTo(link.page)"
        >
          {{ link.label }}
        </button>
        <button type="button" class="btn btn-primary btn-small nav-cta" @click="goTo('packages')">
          Book a trip
        </button>
      </nav>
    </div>
  </header>
</template>

<script>
export default {
  props: {
    currentPage: {
      type: String,
      required: true
    }
  },
  emits: ["navigate"],
  data() {
    return {
      isMenuOpen: false,
      links: [
        { page: "home", label: "Home" },
        { page: "packages", label: "Packages" },
        { page: "my-bookings", label: "My Bookings" },
        { page: "admin", label: "Admin" }
      ]
    };
  },
  methods: {
    // Closes the mobile menu and asks App.vue to change the page
    goTo(pageName) {
      this.isMenuOpen = false;
      this.$emit("navigate", pageName);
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

button {
  font-family: inherit;
  cursor: pointer;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  border: none;
  background: none;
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
  border: none;
  border-radius: 8px;
  background: none;
  font-weight: 600;
  font-size: 0.95rem;
  color: #334155;
}

.nav-link:hover {
  background-color: #f1f5f9;
  color: #12263f;
}

.nav-link.active {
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

  .nav-link {
    text-align: left;
  }

  .nav-cta {
    margin-left: 0;
    margin-top: 8px;
  }
}
</style>
