<template>
  <div class="packages-page">
    <section class="page-banner">
      <div class="container">
        <h1>Our travel packages</h1>
        <p>Search by destination, filter by type, budget and duration.</p>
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
          <label for="packageSearch">Destination</label>
          <SearchInput v-model="searchText" input-id="packageSearch" placeholder="City, country..." />
        </div>

        <div class="form-group">
          <p class="filter-label">Trip type</p>
          <label class="radio-option">
            <input v-model="selectedCategory" type="radio" name="category" value="">
            <span>All types</span>
          </label>
          <label v-for="category in categories" :key="category" class="radio-option">
            <input v-model="selectedCategory" type="radio" name="category" :value="category">
            <span>{{ category }}</span>
          </label>
        </div>

        <div class="form-group">
          <label for="maxPrice">Max. price per person: <strong>{{ formatPrice(maxPrice) }}</strong></label>
          <input id="maxPrice" v-model="maxPrice" type="range" :min="priceStep" :max="highestPrice" :step="priceStep">
        </div>

        <div class="form-group">
          <label for="maxDuration">Max. duration</label>
          <select id="maxDuration" v-model="maxDuration">
            <option value="">Any duration</option>
            <option value="5">Up to 5 days</option>
            <option value="7">Up to 7 days</option>
            <option value="10">Up to 10 days</option>
            <option value="14">Up to 14 days</option>
          </select>
        </div>
      </aside>

      <!-- ===== Results ===== -->
      <section class="results">
        <div class="results-toolbar">
          <p>
            <strong>{{ filteredPackages.length }}</strong>
            {{ filteredPackages.length === 1 ? "package found" : "packages found" }}
          </p>
          <div class="sort-box">
            <label for="sortBy">Sort by</label>
            <select id="sortBy" v-model="sortBy">
              <option value="recommended">Recommended</option>
              <option value="priceAsc">Price: low to high</option>
              <option value="priceDesc">Price: high to low</option>
              <option value="durationAsc">Duration: shortest first</option>
              <option value="titleAsc">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div v-if="filteredPackages.length > 0" class="package-grid">
          <div v-for="travelPackage in filteredPackages" :key="travelPackage.id" class="grid-item">
            <PackageCard :travel-package="travelPackage" />
          </div>
        </div>

        <div v-else class="panel empty-state">
          <h3>No package matches your search</h3>
          <p>Try another destination or widen your filters.</p>
          <button type="button" class="btn btn-outline" @click="resetFilters">Reset the filters</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script>
import PackageCard from "../components/PackageCard.vue";
import SearchInput from "../components/SearchInput.vue";
import { getActivePackages, getCategories, filterPackages } from "../services/packageService.js";
import { formatPrice } from "../utils/formatters.js";

const PRICE_STEP = 100;

// Highest price rounded up to the next hundred (used by the range slider)
function computeHighestPrice(packages) {
  let highest = PRICE_STEP;
  packages.forEach(travelPackage => {
    if (travelPackage.price > highest) {
      highest = travelPackage.price;
    }
  });
  return Math.ceil(highest / PRICE_STEP) * PRICE_STEP;
}

export default {
  name: "PackagesView",
  components: {
    PackageCard,
    SearchInput
  },
  data() {
    const packages = getActivePackages();
    const highestPrice = computeHighestPrice(packages);
    const categories = getCategories();

    // Initial filters read from the URL (?search=...&category=...&maxPrice=...)
    const query = this.$route.query;
    const queryCategory = categories.includes(query.category) ? query.category : "";
    const queryMaxPrice = Number(query.maxPrice);
    const initialMaxPrice = queryMaxPrice > 0 && queryMaxPrice < highestPrice ? queryMaxPrice : highestPrice;

    return {
      packages: packages,
      categories: categories,
      highestPrice: highestPrice,
      priceStep: PRICE_STEP,
      searchText: typeof query.search === "string" ? query.search : "",
      selectedCategory: queryCategory,
      maxPrice: initialMaxPrice,
      maxDuration: "",
      sortBy: "recommended"
    };
  },
  computed: {
    // Recalculated automatically each time a filter changes
    filteredPackages() {
      return filterPackages(this.packages, {
        searchText: this.searchText,
        category: this.selectedCategory,
        maxPrice: this.maxPrice,
        maxDuration: this.maxDuration,
        sortBy: this.sortBy
      });
    }
  },
  methods: {
    formatPrice,
    resetFilters() {
      this.searchText = "";
      this.selectedCategory = "";
      this.maxPrice = this.highestPrice;
      this.maxDuration = "";
      this.sortBy = "recommended";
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
  font-weight: 600;
  cursor: pointer;
}

.reset-link:hover {
  text-decoration: underline;
}

.filter-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #12263f;
  margin-bottom: 6px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 400;
  color: #334155;
  margin-bottom: 4px;
  cursor: pointer;
}

input[type="range"] {
  width: 100%;
  accent-color: #e8604c;
}

.results {
  flex: 1;
  min-width: 0;
}

.results-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.sort-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sort-box label {
  margin-bottom: 0;
  white-space: nowrap;
}

/* Two cards per row next to the filters */
.results .grid-item {
  width: 50%;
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

@media (max-width: 640px) {
  .results .grid-item {
    width: 100%;
  }
}
</style>
