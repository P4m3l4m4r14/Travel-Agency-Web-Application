<template>
  <div class="login-wrapper">
    <form class="panel login-form" @submit="handleSubmit">
      <span class="login-icon">H</span>
      <h1>Agency portal</h1>
      <p class="login-intro">Sign in to manage travel packages and bookings.</p>

      <div v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</div>

      <div class="form-group">
        <label for="adminUsername">Username</label>
        <input id="adminUsername" v-model="username" type="text" maxlength="50" autocomplete="username" required>
      </div>

      <div class="form-group">
        <label for="adminPassword">Password</label>
        <input
          id="adminPassword"
          v-model="password"
          type="password"
          maxlength="100"
          autocomplete="current-password"
          required
        >
      </div>

      <button type="submit" class="btn btn-secondary btn-block">Sign in</button>

      <p class="demo-hint">Demo account: <strong>admin</strong> / <strong>Travel2026!</strong></p>
    </form>
  </div>
</template>

<script>
import { loginAdmin } from "../../services/authService.js";

export default {
  name: "AdminLogin",
  emits: ["logged-in"],
  data() {
    return {
      username: "",
      password: "",
      errorMessage: ""
    };
  },
  methods: {
    handleSubmit(event) {
      event.preventDefault();

      const result = loginAdmin(this.username, this.password);

      if (result.success) {
        this.password = "";
        this.$emit("logged-in");
      } else {
        this.errorMessage = result.error;
        this.password = "";
      }
    }
  }
};
</script>

<style scoped>
.login-wrapper {
  display: flex;
  justify-content: center;
  padding: 64px 5%;
}

.login-form {
  width: 100%;
  max-width: 420px;
  text-align: left;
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

h1 {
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
</style>
