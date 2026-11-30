// =============================================================
// router/index.js — Vue Router configuration
// Each route associates a URL with a view component.
// ":id" and ":reference" are URL parameters, read in the views
// with this.$route.params. The search filters use the query
// string (?search=...&category=...), read with this.$route.query.
// =============================================================

import { createRouter, createWebHistory } from "vue-router";
import HomeView from "../views/HomeView.vue";
import PackagesView from "../views/PackagesView.vue";
import PackageDetailView from "../views/PackageDetailView.vue";

const routes = [
  {
    path: "/",
    name: "home",
    component: HomeView
  },
  {
    path: "/packages",
    name: "packages",
    component: PackagesView
  },
  {
    path: "/packages/:id",
    name: "package-detail",
    component: PackageDetailView
  },
  {
    path: "/booking/confirmation/:reference",
    name: "booking-confirmation",
    // Loaded only when needed (asynchronous component / code splitting)
    component: () => import("../views/BookingConfirmationView.vue")
  },
  {
    path: "/my-bookings",
    name: "my-bookings",
    component: () => import("../views/MyBookingsView.vue")
  },
  {
    path: "/admin",
    name: "admin",
    component: () => import("../views/AdminView.vue")
  },
  {
    // Any other URL displays the "page not found" view
    path: "/:pathMatch(.*)*",
    name: "not-found",
    component: () => import("../views/NotFoundView.vue")
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes: routes,
  // Each new page starts at the top
  scrollBehavior() {
    return { top: 0 };
  }
});

export default router;
