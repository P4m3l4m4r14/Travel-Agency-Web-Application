<template>
  <div class="app-layout">
    <AppHeader :current-page="currentPage" @navigate="goToPage" />

    <main class="app-main">
      <!-- Only one page is displayed at a time (conditional rendering with v-if) -->
      <HomePage
        v-if="currentPage === 'home'"
        @search="searchPackages"
        @view-package="openPackage"
        @navigate="goToPage"
      />

      <PackagesPage
        v-else-if="currentPage === 'packages'"
        :initial-search="searchText"
        :initial-category="selectedCategory"
        @view-package="openPackage"
      />

      <PackageDetailPage
        v-else-if="currentPage === 'detail'"
        :package-id="selectedPackageId"
        @booking-created="showConfirmation"
        @navigate="goToPage"
      />

      <ConfirmationPage
        v-else-if="currentPage === 'confirmation'"
        :reference="lastBookingReference"
        @navigate="goToPage"
      />

      <MyBookingsPage v-else-if="currentPage === 'my-bookings'" />

      <AdminPage
        v-else-if="currentPage === 'admin'"
        :is-logged-in="isAdminLoggedIn"
        @login="isAdminLoggedIn = true"
        @logout="isAdminLoggedIn = false"
      />
    </main>

    <AppFooter @navigate="goToPage" />
  </div>
</template>

<script>
import { defineAsyncComponent } from "vue";
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import HomePage from "./pages/HomePage.vue";
import PackagesPage from "./pages/PackagesPage.vue";
import PackageDetailPage from "./pages/PackageDetailPage.vue";
import ConfirmationPage from "./pages/ConfirmationPage.vue";
import MyBookingsPage from "./pages/MyBookingsPage.vue";

export default {
  components: {
    AppHeader,
    AppFooter,
    HomePage,
    PackagesPage,
    PackageDetailPage,
    ConfirmationPage,
    MyBookingsPage,
    // Asynchronous component: the admin page is only loaded when it is opened
    AdminPage: defineAsyncComponent(() => import("./pages/AdminPage.vue"))
  },
  data() {
    return {
      currentPage: "home",
      selectedPackageId: null,
      searchText: "",
      selectedCategory: "",
      lastBookingReference: "",
      isAdminLoggedIn: false
    };
  },
  methods: {
    goToPage(pageName) {
      // A click in the menu opens the packages page without any filter
      this.searchText = "";
      this.selectedCategory = "";
      this.currentPage = pageName;
      window.scrollTo(0, 0);
    },
    searchPackages(text, category) {
      this.searchText = text;
      this.selectedCategory = category;
      this.currentPage = "packages";
      window.scrollTo(0, 0);
    },
    openPackage(packageId) {
      this.selectedPackageId = packageId;
      this.currentPage = "detail";
      window.scrollTo(0, 0);
    },
    showConfirmation(reference) {
      this.lastBookingReference = reference;
      this.currentPage = "confirmation";
      window.scrollTo(0, 0);
    }
  }
};
</script>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-main {
  flex: 1;
}
</style>
