import { createApp } from "vue";
import App from "./App.vue";
import initialData from "./initialData.js";
import "./assets/main.css";

// First visit: the initial data is saved in localStorage.
// localStorage only stores text, so the arrays are converted with JSON.stringify().
if (localStorage.getItem("travelPackages") === null) {
  localStorage.setItem("travelPackages", JSON.stringify(initialData.packages));
}

if (localStorage.getItem("travelBookings") === null) {
  localStorage.setItem("travelBookings", JSON.stringify(initialData.bookings));
}

createApp(App).mount("#app");
