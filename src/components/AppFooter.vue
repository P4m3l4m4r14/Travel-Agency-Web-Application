<template>
  <footer class="site-footer">
    <div class="container footer-columns">
      <section class="footer-about">
        <h3>Horizon<span>Travel</span></h3>
        <p>
          Your travel agency for unforgettable journeys. Hand-picked packages,
          simple booking and a team that takes care of every detail.
        </p>
      </section>

      <section>
        <h4>Explore</h4>
        <ul>
          <li><router-link to="/packages">All packages</router-link></li>
          <li v-for="category in categories" :key="category">
            <router-link :to="{ name: 'packages', query: { category: category } }">
              {{ category }} trips
            </router-link>
          </li>
        </ul>
      </section>

      <section>
        <h4>Customers</h4>
        <ul>
          <li><router-link to="/my-bookings">Manage my booking</router-link></li>
          <li><router-link to="/admin">Agency portal</router-link></li>
        </ul>
      </section>

      <section>
        <h4>Contact</h4>
        <ul>
          <li>10 Rue de la Paix, 75002 Paris</li>
          <li>+33 1 23 45 67 89</li>
          <li>contact@horizon-travel.example</li>
        </ul>
      </section>
    </div>

    <div class="footer-bottom">
      <p>&copy; {{ currentYear }} Horizon Travel — Web Programming project (EFREI)</p>
    </div>
  </footer>
</template>

<script>
import { getCategories } from "../services/packageService.js";

export default {
  name: "AppFooter",
  data() {
    return {
      categories: getCategories(),
      currentYear: new Date().getFullYear()
    };
  }
};
</script>

<style scoped>
.site-footer {
  background-color: #0b1a2c;
  color: #94a3b8;
  margin-top: 40px;
}

.footer-columns {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  padding: 56px 0 40px;
}

.footer-columns section {
  flex: 1;
  min-width: 180px;
}

.footer-about {
  flex: 2;
  min-width: 260px;
}

h3 {
  color: #ffffff;
  font-size: 1.3rem;
  margin-bottom: 12px;
}

h3 span {
  color: #e8604c;
}

h4 {
  color: #ffffff;
  font-size: 0.95rem;
  margin-bottom: 14px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

li {
  margin-bottom: 8px;
  font-size: 0.92rem;
}

a {
  color: #94a3b8;
}

a:hover {
  color: #ffffff;
}

.footer-bottom {
  border-top: 1px solid #1e2f45;
  text-align: center;
  padding: 18px 5%;
  font-size: 0.85rem;
}
</style>
