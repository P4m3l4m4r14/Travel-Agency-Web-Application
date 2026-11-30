<template>
  <div class="admin-packages">
    <header class="admin-header">
      <div>
        <h1>Travel packages</h1>
        <p>Create, edit, hide or delete the packages displayed on the website.</p>
      </div>
      <button type="button" class="btn btn-primary" @click="openCreateModal">+ New package</button>
    </header>

    <div v-if="successMessage" class="alert alert-success">{{ successMessage }}</div>
    <div v-if="errorMessage" class="alert alert-error">{{ errorMessage }}</div>

    <div class="panel table-panel">
      <div class="toolbar">
        <SearchInput v-model="searchText" input-id="adminPackageSearch" placeholder="Search a package..." />
        <select v-model="categoryFilter" aria-label="Filter by category">
          <option value="">All categories</option>
          <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
        </select>
      </div>

      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Package</th>
              <th>Category</th>
              <th>Price</th>
              <th>Days</th>
              <th>Seats</th>
              <th>Visible</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="travelPackage in filteredPackages" :key="travelPackage.id" :class="{ inactive: !travelPackage.isActive }">
              <td>
                <div class="package-cell">
                  <img :src="travelPackage.image" :alt="travelPackage.title" @error="useFallbackImage">
                  <div>
                    <p class="package-name">{{ travelPackage.title }}</p>
                    <p class="package-place">{{ travelPackage.destination }}, {{ travelPackage.country }}</p>
                  </div>
                </div>
              </td>
              <td>{{ travelPackage.category }}</td>
              <td>{{ formatPrice(travelPackage.price) }}</td>
              <td>{{ travelPackage.durationDays }}</td>
              <td :class="{ 'low-seats': travelPackage.seatsAvailable <= 5 }">{{ travelPackage.seatsAvailable }}</td>
              <td>
                <button
                  type="button"
                  class="toggle"
                  :class="{ on: travelPackage.isActive }"
                  :aria-label="'Toggle visibility of ' + travelPackage.title"
                  @click="toggleField(travelPackage, 'isActive')"
                >
                  <span></span>
                </button>
              </td>
              <td>
                <button
                  type="button"
                  class="toggle"
                  :class="{ on: travelPackage.featured }"
                  :aria-label="'Toggle featured status of ' + travelPackage.title"
                  @click="toggleField(travelPackage, 'featured')"
                >
                  <span></span>
                </button>
              </td>
              <td>
                <div class="actions">
                  <button type="button" class="btn btn-outline btn-small" @click="openEditModal(travelPackage)">Edit</button>
                  <button type="button" class="btn btn-danger btn-small" @click="openDeleteModal(travelPackage)">Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="filteredPackages.length === 0" class="empty-state">No package found.</p>
    </div>

    <!-- ===== Create / edit modal ===== -->
    <BaseModal v-if="isFormModalOpen" large @close="closeFormModal">
      <template #header>
        <h2 class="modal-title">{{ packageBeingEdited ? "Edit " + packageBeingEdited.title : "New travel package" }}</h2>
      </template>

      <PackageForm
        form-id="packageForm"
        :initial-package="packageBeingEdited"
        :errors="formErrors"
        @submit-package="savePackage"
      />

      <template #footer>
        <button type="button" class="btn btn-outline" @click="closeFormModal">Cancel</button>
        <button type="submit" form="packageForm" class="btn btn-primary">
          {{ packageBeingEdited ? "Save changes" : "Create package" }}
        </button>
      </template>
    </BaseModal>

    <!-- ===== Delete confirmation ===== -->
    <BaseModal v-if="packageToDelete !== null" @close="closeDeleteModal">
      <template #header>
        <h2 class="modal-title">Delete this package?</h2>
      </template>

      <p>
        You are about to delete <strong>{{ packageToDelete.title }}</strong>.
        This action cannot be undone.
      </p>
      <p v-if="deleteError" class="alert alert-error delete-error">{{ deleteError }}</p>

      <template #footer>
        <button type="button" class="btn btn-outline" @click="closeDeleteModal">Cancel</button>
        <button v-if="deleteError" type="button" class="btn btn-secondary" @click="deactivateInstead">
          Hide it instead
        </button>
        <button v-else type="button" class="btn btn-danger" @click="confirmDelete">Delete</button>
      </template>
    </BaseModal>
  </div>
</template>

<script>
import BaseModal from "../BaseModal.vue";
import SearchInput from "../SearchInput.vue";
import PackageForm from "./PackageForm.vue";
import {
  getAllPackages,
  getCategories,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackageField
} from "../../services/packageService.js";
import { formatPrice, useFallbackImage } from "../../utils/formatters.js";

export default {
  name: "AdminPackages",
  components: {
    BaseModal,
    SearchInput,
    PackageForm
  },
  data() {
    return {
      packages: getAllPackages(),
      categories: getCategories(),
      searchText: "",
      categoryFilter: "",
      isFormModalOpen: false,
      packageBeingEdited: null,
      formErrors: {},
      packageToDelete: null,
      deleteError: "",
      successMessage: "",
      errorMessage: ""
    };
  },
  computed: {
    filteredPackages() {
      const searchText = this.searchText.trim().toLowerCase();

      return this.packages.filter(travelPackage => {
        const text = (travelPackage.title + " " + travelPackage.destination + " " + travelPackage.country).toLowerCase();
        const matchesSearch = searchText === "" || text.includes(searchText);
        const matchesCategory = this.categoryFilter === "" || travelPackage.category === this.categoryFilter;
        return matchesSearch && matchesCategory;
      });
    }
  },
  methods: {
    formatPrice,
    useFallbackImage,
    // Reads the packages again from the storage after each change
    refreshPackages() {
      this.packages = getAllPackages();
    },
    clearMessages() {
      this.successMessage = "";
      this.errorMessage = "";
    },
    openCreateModal() {
      this.clearMessages();
      this.packageBeingEdited = null;
      this.formErrors = {};
      this.isFormModalOpen = true;
    },
    openEditModal(travelPackage) {
      this.clearMessages();
      this.packageBeingEdited = travelPackage;
      this.formErrors = {};
      this.isFormModalOpen = true;
    },
    closeFormModal() {
      this.isFormModalOpen = false;
      this.packageBeingEdited = null;
    },
    savePackage(packageData) {
      let result;

      if (this.packageBeingEdited === null) {
        result = createPackage(packageData);
      } else {
        result = updatePackage(this.packageBeingEdited.id, packageData);
      }

      if (!result.success) {
        this.formErrors = result.errors;
        return;
      }

      this.successMessage = this.packageBeingEdited === null
        ? "\"" + result.travelPackage.title + "\" has been created."
        : "\"" + result.travelPackage.title + "\" has been updated.";

      this.closeFormModal();
      this.refreshPackages();
    },
    toggleField(travelPackage, fieldName) {
      this.clearMessages();
      const result = togglePackageField(travelPackage.id, fieldName);

      if (!result.success) {
        this.errorMessage = "The package could not be updated.";
      }
      this.refreshPackages();
    },
    openDeleteModal(travelPackage) {
      this.clearMessages();
      this.deleteError = "";
      this.packageToDelete = travelPackage;
    },
    closeDeleteModal() {
      this.packageToDelete = null;
      this.deleteError = "";
    },
    confirmDelete() {
      const title = this.packageToDelete.title;
      const result = deletePackage(this.packageToDelete.id);

      if (!result.success) {
        this.deleteError = result.errors.general;
        return;
      }

      this.closeDeleteModal();
      this.refreshPackages();
      this.successMessage = "\"" + title + "\" has been deleted.";
    },
    // A package with bookings cannot be deleted, but it can be hidden
    deactivateInstead() {
      const title = this.packageToDelete.title;

      if (this.packageToDelete.isActive) {
        togglePackageField(this.packageToDelete.id, "isActive");
      }

      this.closeDeleteModal();
      this.refreshPackages();
      this.successMessage = "\"" + title + "\" is now hidden from the website.";
    }
  }
};
</script>

<style scoped>
.admin-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}

.admin-header h1 {
  font-size: 1.8rem;
}

.admin-header p {
  color: #64748b;
}

.table-panel {
  padding: 0;
  overflow: hidden;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px;
  border-bottom: 1px solid #e2e8f0;
}

.toolbar > div {
  flex: 1;
  min-width: 220px;
}

.toolbar select {
  width: 200px;
}

.package-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 240px;
}

.package-cell img {
  width: 64px;
  height: 44px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
  background-color: #e2e8f0;
}

.package-name {
  font-weight: 600;
  color: #12263f;
}

.package-place {
  color: #64748b;
  font-size: 0.82rem;
}

tr.inactive td {
  color: #94a3b8;
}

tr.inactive img {
  opacity: 0.5;
}

.low-seats {
  color: #b45309;
  font-weight: 700;
}

/* On/off switch made with a button */
.toggle {
  position: relative;
  width: 42px;
  height: 24px;
  border: none;
  border-radius: 12px;
  background-color: #cbd5e1;
  cursor: pointer;
  transition: background-color 0.2s;
}

.toggle span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: #ffffff;
  transition: left 0.2s;
}

.toggle.on {
  background-color: #15803d;
}

.toggle.on span {
  left: 21px;
}

.actions {
  display: flex;
  gap: 6px;
}

.delete-error {
  margin-top: 14px;
}
</style>
