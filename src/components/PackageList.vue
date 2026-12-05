<!--
  PackageList: receives a list of packages through a prop and displays
  one PackageCard per package (v-for).
  The <slot> lets the parent page insert its own notice above the list.
-->
<template>
  <div class="package-list">
    <slot></slot>

    <div v-if="packages.length > 0" class="package-grid">
      <div v-for="travelPackage in packages" :key="travelPackage.id" class="grid-item">
        <PackageCard :travel-package="travelPackage" @view="openPackage" />
      </div>
    </div>

    <div v-else class="panel empty-state">
      <h3>No package found</h3>
      <p>Try another destination or change the filters.</p>
    </div>
  </div>
</template>

<script>
import PackageCard from "./PackageCard.vue";

export default {
  components: {
    PackageCard
  },
  props: {
    packages: {
      type: Array,
      required: true
    }
  },
  emits: ["view-package"],
  methods: {
    // The card sends the id of the package, the list sends it to the page
    openPackage(packageId) {
      this.$emit("view-package", packageId);
    }
  }
};
</script>
