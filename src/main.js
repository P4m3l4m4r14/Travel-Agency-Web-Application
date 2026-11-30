// =============================================================
// main.js — entry point of the application
// 1. Imports the global CSS
// 2. Creates the Vue application with the root component App.vue
// 3. Registers the router
// 4. Loads the initial data, then mounts the app on <div id="app">
// =============================================================

import { createApp } from "vue";
import App from "./App.vue";
import router from "./router/index.js";
import { initializeData } from "./services/dataInitializer.js";
import "./assets/main.css";

const app = createApp(App);

app.use(router);

// The data must be ready before the first page is displayed
initializeData().then(() => {
  app.mount("#app");
});
