<template>
  <div class="packages-page">
    <section class="page-banner">
      <div class="container">
        <h1>Our travel packages</h1>
        <p>Search by destination and filter by type of trip, budget and availability.</p>
      </div>
    </section>

    <div class="container packages-layout">
      <!-- ===== Filters ===== -->
      <aside class="filters panel">
        <div class="filters-header">
          <h2>Filters</h2>
          <button type="button" class="reset-link" @click="resetFilters">Reset</button>
        </div>

        <div class="form-group">
          <label for="search">Destination</label>
          <input id="search" v-model="searchText" type="text" placeholder="City, country...">
        </div>

        <div class="form-group">
          <label for="category">Trip type</label>
          <select id="category" v-model="selectedCategory">
            <option value="">All types</option>
            <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
          </select>
        </div>

        <div class="form-group">
          <label for="maxPrice">Budget per person</label>
          <select id="maxPrice" v-model="maxPrice">
            <option value="">Any budget</option>
            <option value="1000">Up to €1,000</option>
            <option value="1500">Up to €1,500</option>
            <option value="2000">Up to €2,000</option>
            <option value="3000">Up to €3,000</option>
          </select>
        </div>

        <label class="checkbox-label">
          <input v-model="availableOnly" type="checkbox">
          <span>Only packages with seats available</span>
        </label>
      </aside>

      <!-- ===== Results ===== -->
      <section class="results">
        <PackageList :packages="filteredPackages" @view-package="openPackage">
          <!-- Content sent into the slot of PackageList -->
          <p class="results-count">
            <strong>{{ filteredPackages.length }}</strong> package(s) found
          </p>
        </PackageList>
      </section>
    </div>
  </div>
</template>

<script>
import PackageList from "../components/PackageList.vue";

export default {
  components: {
    PackageList
  },
  props: {
    initialSearch: {
      type: String,
      default: ""
    },
    initialCategory: {
      type: String,
      default: ""
    }
  },
  emits: ["view-package"],
  data() {
    return {
      packages: JSON.parse(localStorage.getItem("travelPackages")) || [],
      categories: ["Beach", "City", "Culture", "Adventure"],
      // The filters start with the values sent by the home page
      searchText: this.initialSearch,
      selectedCategory: this.initialCategory,
      maxPrice: "",
      availableOnly: false
    };
  },
  computed: {
    // Recalculated automatically every time a filter changes
    filteredPackages() {
      const search = this.searchText.trim().toLowerCase();

      return this.packages.filter(travelPackage => {
        const place = (travelPackage.title + " " + travelPackage.destination + " " + travelPackage.country).toLowerCase();

        if (!travelPackage.isActive) {
          return false;
        }
        if (search !== "" && !place.includes(search)) {
          return false;
        }
        if (this.selectedCategory !== "" && travelPackage.category !== this.selectedCategory) {
          return false;
        }
        if (this.maxPrice !== "" && travelPackage.price > Number(this.maxPrice)) {
          return false;
        }
        if (this.availableOnly && travelPackage.seatsAvailable === 0) {
          return false;
        }
        return true;
      });
    }
  },
  methods: {
    resetFilters() {
      this.searchText = "";
      this.selectedCategory = "";
      this.maxPrice = "";
      this.availableOnly = false;
    },
    openPackage(packageId) {
      this.$emit("view-package", packageId);
    }
  }
};
</script>

<style scoped>
.packages-layout {
  display: flex;
  align-items: flex-start;
  gap: 28px;
  padding: 40px 0;
}

.filters {
  width: 280px;
  flex-shrink: 0;
  position: sticky;
  top: 96px;
  padding: 24px;
}

.filters-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.filters-header h2 {
  font-size: 1.2rem;
}

.reset-link {
  border: none;
  background: none;
  color: #e8604c;
  font-family: inherit;
  font-weight: 600;
  cursor: pointer;
}

.reset-link:hover {
  text-decoration: underline;
}

.results {
  flex: 1;
  min-width: 0;
}

.results-count {
  color: #475569;
  margin-bottom: 8px;
}

@media (max-width: 900px) {
  .packages-layout {
    flex-direction: column;
    align-items: stretch;
  }

  .filters {
    width: 100%;
    position: static;
  }
}
</style>
