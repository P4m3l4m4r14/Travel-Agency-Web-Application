<template>
  <div class="app-layout">
    <AppHeader />

    <main class="app-main">
      <!-- The component of the current route is displayed here.
           The key forces Vue to rebuild the page when the URL changes
           (for example from /packages?category=Beach to /packages?category=City). -->
      <router-view :key="$route.fullPath" />
    </main>

    <AppFooter />
  </div>
</template>

<script>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";

export default {
  name: "App",
  components: {
    AppHeader,
    AppFooter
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
