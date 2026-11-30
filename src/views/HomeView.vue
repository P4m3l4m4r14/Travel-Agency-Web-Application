<template>
  <div class="home-page">
    <!-- ===== Hero with quick search ===== -->
    <section class="hero">
      <div class="container hero-content">
        <span class="eyebrow">Your next journey starts here</span>
        <h1>Discover the world with Horizon Travel</h1>
        <p class="hero-text">
          Hand-picked travel packages, flights and hotels included.
          Book in a few clicks and pay later.
        </p>

        <form class="hero-search" @submit="searchPackages">
          <div class="hero-field">
            <label for="heroSearch">Where to?</label>
            <input id="heroSearch" v-model="searchText" type="text" maxlength="60" placeholder="City, country...">
          </div>
          <div class="hero-field">
            <label for="heroCategory">Trip type</label>
            <select id="heroCategory" v-model="selectedCategory">
              <option value="">All types</option>
              <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
            </select>
          </div>
          <div class="hero-field">
            <label for="heroBudget">Budget per person</label>
            <select id="heroBudget" v-model="maxPrice">
              <option value="">Any budget</option>
              <option value="1000">Up to €1,000</option>
              <option value="1500">Up to €1,500</option>
              <option value="2000">Up to €2,000</option>
              <option value="3000">Up to €3,000</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary hero-button">Search trips</button>
        </form>

        <ul class="hero-stats">
          <li><strong>{{ activePackages.length }}</strong> travel packages</li>
          <li><strong>{{ countryCount }}</strong> countries</li>
          <li><strong>0 €</strong> to pay online</li>
        </ul>
      </div>
    </section>

    <!-- ===== Featured packages ===== -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Our selection</span>
          <h2>Featured travel packages</h2>
          <p>The favourite trips of our travellers, chosen by our agency team.</p>
        </div>

        <div v-if="featuredPackages.length > 0" class="package-grid">
          <div v-for="travelPackage in featuredPackages" :key="travelPackage.id" class="grid-item">
            <PackageCard :travel-package="travelPackage" />
          </div>
        </div>
        <p v-else class="empty-state">No featured package at the moment.</p>

        <div class="center-button">
          <router-link to="/packages" class="btn btn-secondary">See all packages</router-link>
        </div>
      </div>
    </section>

    <!-- ===== Categories ===== -->
    <section class="section categories-section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Travel your way</span>
          <h2>Choose your type of trip</h2>
        </div>

        <div class="category-list">
          <router-link
            v-for="category in categoryCards"
            :key="category.name"
            :to="{ name: 'packages', query: { category: category.name } }"
            class="category-card"
          >
            <span class="category-icon">{{ category.icon }}</span>
            <h3>{{ category.name }}</h3>
            <p>{{ category.text }}</p>
            <span class="category-count">{{ countByCategory(category.name) }} package(s)</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ===== Why choose us ===== -->
    <section class="section">
      <div class="container">
        <div class="section-header">
          <span class="eyebrow">Why Horizon Travel</span>
          <h2>Travel with peace of mind</h2>
        </div>

        <div class="feature-list">
          <div v-for="feature in features" :key="feature.title" class="feature">
            <span class="feature-number">{{ feature.number }}</span>
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== Call to action ===== -->
    <section class="container">
      <div class="cta-banner">
        <div>
          <h2>Already booked a trip?</h2>
          <p>Find your booking with its reference to view, modify or cancel it.</p>
        </div>
        <router-link to="/my-bookings" class="btn btn-primary">Manage my booking</router-link>
      </div>
    </section>
  </div>
</template>

<script>
import PackageCard from "../components/PackageCard.vue";
import { getActivePackages, getFeaturedPackages, getCategories } from "../services/packageService.js";

export default {
  name: "HomeView",
  components: {
    PackageCard
  },
  data() {
    return {
      searchText: "",
      selectedCategory: "",
      maxPrice: "",
      categories: getCategories(),
      activePackages: getActivePackages(),
      featuredPackages: getFeaturedPackages().slice(0, 6),
      categoryCards: [
        { name: "Beach", icon: "☀", text: "Turquoise water, white sand and pure relaxation." },
        { name: "City", icon: "◆", text: "Iconic monuments, shopping and vibrant nightlife." },
        { name: "Culture", icon: "✦", text: "History, temples and local traditions." },
        { name: "Adventure", icon: "▲", text: "Treks, safaris and breathtaking landscapes." }
      ],
      features: [
        { number: "01", title: "No online payment", text: "Book now and pay later, once the agency has confirmed your trip." },
        { number: "02", title: "All-inclusive packages", text: "Flights, hotels, transfers and activities are organised for you." },
        { number: "03", title: "Flexible bookings", text: "Change your dates or travellers, or cancel online at any time before departure." },
        { number: "04", title: "A dedicated team", text: "Our travel experts check every booking and stay available during your trip." }
      ]
    };
  },
  computed: {
    countryCount() {
      const countries = [];
      this.activePackages.forEach(travelPackage => {
        if (!countries.includes(travelPackage.country)) {
          countries.push(travelPackage.country);
        }
      });
      return countries.length;
    }
  },
  methods: {
    countByCategory(categoryName) {
      return this.activePackages.filter(travelPackage => travelPackage.category === categoryName).length;
    },
    // Sends the search criteria to the packages page through the URL query
    searchPackages(event) {
      event.preventDefault();

      const query = {};
      if (this.searchText.trim() !== "") {
        query.search = this.searchText.trim();
      }
      if (this.selectedCategory !== "") {
        query.category = this.selectedCategory;
      }
      if (this.maxPrice !== "") {
        query.maxPrice = this.maxPrice;
      }

      this.$router.push({ name: "packages", query: query });
    }
  }
};
</script>

<style scoped>
/* ----- Hero ----- */
.hero {
  background-color: #12263f;
  background-image:
    linear-gradient(110deg, rgba(11, 26, 44, 0.92) 0%, rgba(18, 38, 63, 0.7) 45%, rgba(18, 38, 63, 0.25) 100%),
    url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1800");
  background-size: cover;
  background-position: center;
  color: #ffffff;
  padding: 96px 0 72px;
}

.hero-content {
  max-width: 1180px;
}

.hero h1 {
  color: #ffffff;
  font-size: 3rem;
  max-width: 640px;
  margin-bottom: 16px;
}

.hero-text {
  font-size: 1.15rem;
  color: #e2e8f0;
  max-width: 560px;
  margin-bottom: 36px;
}

.hero-search {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  background-color: #ffffff;
  padding: 18px;
  border-radius: 16px;
  max-width: 940px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
}

.hero-field {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.hero-field label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #64748b;
}

.hero-button {
  padding: 12px 28px;
  white-space: nowrap;
}

.hero-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 36px;
  margin-top: 36px;
  color: #cbd5e1;
}

.hero-stats strong {
  display: block;
  color: #ffffff;
  font-size: 1.6rem;
}

.center-button {
  text-align: center;
  margin-top: 32px;
}

/* ----- Categories ----- */
.categories-section {
  background-color: #ffffff;
}

.category-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.category-card {
  flex: 1;
  min-width: 220px;
  padding: 28px 24px;
  border-radius: 16px;
  border: 1px solid #e2e8f0;
  background-color: #f8fafc;
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
}

.category-card:hover {
  transform: translateY(-4px);
  border-color: #e8604c;
  box-shadow: 0 12px 28px rgba(18, 38, 63, 0.1);
}

.category-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background-color: #12263f;
  color: #ffffff;
  font-size: 1.3rem;
  margin-bottom: 16px;
}

.category-card h3 {
  margin-bottom: 6px;
}

.category-card p {
  color: #64748b;
  font-size: 0.92rem;
  margin-bottom: 14px;
}

.category-count {
  color: #e8604c;
  font-weight: 700;
  font-size: 0.88rem;
}

/* ----- Features ----- */
.feature-list {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.feature {
  flex: 1;
  min-width: 220px;
}

.feature-number {
  display: block;
  font-size: 2rem;
  font-weight: 800;
  color: #e8604c;
  margin-bottom: 6px;
}

.feature h3 {
  margin-bottom: 6px;
}

.feature p {
  color: #64748b;
}

/* ----- CTA ----- */
.cta-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 40px 48px;
  border-radius: 20px;
  background-image: linear-gradient(120deg, #12263f 0%, #2b5480 100%);
  color: #cbd5e1;
  margin-bottom: 24px;
}

.cta-banner h2 {
  color: #ffffff;
  margin-bottom: 6px;
}

/* ----- Responsive ----- */
@media (max-width: 960px) {
  .hero-search {
    flex-direction: column;
    align-items: stretch;
  }

  .hero h1 {
    font-size: 2.3rem;
  }
}

@media (max-width: 640px) {
  .hero {
    padding: 64px 0 48px;
  }

  .hero h1 {
    font-size: 1.9rem;
  }

  .cta-banner {
    flex-direction: column;
    align-items: flex-start;
    padding: 32px 24px;
  }
}
</style>
