<template>
  <div class="container section">
    <div class="panel empty-state not-found">
      <p class="error-code">404</p>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or has been moved.</p>
      <router-link to="/" class="btn btn-primary">Back to home page</router-link>
    </div>
  </div>
</template>

<script>
export default {
  name: "NotFoundView"
};
</script>

<style scoped>
.not-found {
  max-width: 560px;
  margin: 0 auto;
}

.error-code {
  font-size: 4rem;
  font-weight: 800;
  color: #e8604c;
  line-height: 1;
}

.not-found h1 {
  margin: 8px 0;
}

.not-found p {
  margin-bottom: 18px;
}
</style>
