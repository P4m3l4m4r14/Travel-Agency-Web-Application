<!--
  PackageForm: form used by the admin to create or edit a package.
  - prop "travelPackage": the package to edit, or null to create a new one
  - event "save": sends the checked data to the admin page
  - event "cancel": closes the form
-->
<template>
  <form class="panel package-form" @submit.prevent="submitForm">
    <h2>{{ travelPackage === null ? "New travel package" : "Edit " + travelPackage.title }}</h2>

    <div v-if="errorMessages.length > 0" class="alert alert-error">
      <p>Please correct the following errors:</p>
      <ul class="error-list">
        <li v-for="message in errorMessages" :key="message">{{ message }}</li>
      </ul>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="title">Title</label>
        <input id="title" v-model="title" type="text" required>
      </div>
      <div class="form-group">
        <label for="category">Category</label>
        <select id="category" v-model="category" required>
          <option value="">Choose a category</option>
          <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
        </select>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="destination">Destination</label>
        <input id="destination" v-model="destination" type="text" required>
      </div>
      <div class="form-group">
        <label for="country">Country</label>
        <input id="country" v-model="country" type="text" required>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="price">Price per person (€)</label>
        <input id="price" v-model="price" type="number" min="1" max="50000" required>
      </div>
      <div class="form-group">
        <label for="duration">Duration (days)</label>
        <input id="duration" v-model="durationDays" type="number" min="1" max="60" required>
      </div>
      <div class="form-group">
        <label for="seats">Seats available</label>
        <input id="seats" v-model="seatsAvailable" type="number" min="0" max="500" required>
      </div>
    </div>

    <div class="form-group">
      <label for="image">Image URL</label>
      <input id="image" v-model="image" type="text" placeholder="https://..." required>
    </div>

    <div class="form-group">
      <label for="description">Description</label>
      <textarea id="description" v-model="description" rows="4" required></textarea>
    </div>

    <div class="form-group">
      <label for="newDate">Departure dates</label>
      <div class="date-adder">
        <input id="newDate" v-model="newDate" type="date">
        <button type="button" class="btn btn-secondary btn-small" @click="addDate">Add date</button>
      </div>
      <ul class="date-tags">
        <li v-for="date in departureDates" :key="date">
          {{ date }}
          <button type="button" @click="removeDate(date)">&times;</button>
        </li>
      </ul>
    </div>

    <div class="checkbox-row">
      <label class="checkbox-label">
        <input v-model="isActive" type="checkbox">
        <span>Visible on the website</span>
      </label>
      <label class="checkbox-label">
        <input v-model="featured" type="checkbox">
        <span>Featured on the home page</span>
      </label>
    </div>

    <div class="form-buttons">
      <button type="button" class="btn btn-outline" @click="$emit('cancel')">Cancel</button>
      <button type="submit" class="btn btn-primary">
        {{ travelPackage === null ? "Create package" : "Save changes" }}
      </button>
    </div>
  </form>
</template>

<script>
export default {
  props: {
    travelPackage: {
      type: Object,
      default: null
    }
  },
  emits: ["save", "cancel"],
  data() {
    // The form starts with the values of the package to edit (or empty values).
    // The prop itself is never modified.
    return {
      categories: ["Beach", "City", "Culture", "Adventure"],
      title: this.travelPackage ? this.travelPackage.title : "",
      category: this.travelPackage ? this.travelPackage.category : "",
      destination: this.travelPackage ? this.travelPackage.destination : "",
      country: this.travelPackage ? this.travelPackage.country : "",
      price: this.travelPackage ? this.travelPackage.price : "",
      durationDays: this.travelPackage ? this.travelPackage.durationDays : "",
      seatsAvailable: this.travelPackage ? this.travelPackage.seatsAvailable : 20,
      image: this.travelPackage ? this.travelPackage.image : "",
      description: this.travelPackage ? this.travelPackage.description : "",
      departureDates: this.travelPackage ? this.travelPackage.departureDates.map(date => date) : [],
      isActive: this.travelPackage ? this.travelPackage.isActive : true,
      featured: this.travelPackage ? this.travelPackage.featured : false,
      newDate: "",
      errorMessages: []
    };
  },
  methods: {
    addDate() {
      if (this.newDate !== "" && !this.departureDates.includes(this.newDate)) {
        this.departureDates.push(this.newDate);
      }
      this.newDate = "";
    },
    removeDate(dateToRemove) {
      this.departureDates = this.departureDates.filter(date => date !== dateToRemove);
    },
    // Checks every field. Returns the list of error messages (empty if the form is valid).
    validateForm() {
      const errors = [];
      const price = Number(this.price);
      const duration = Number(this.durationDays);
      const seats = Number(this.seatsAvailable);

      if (this.title.trim().length < 3) {
        errors.push("The title must contain at least 3 characters.");
      }
      if (this.category === "") {
        errors.push("Please choose a category.");
      }
      if (this.destination.trim() === "" || this.country.trim() === "") {
        errors.push("The destination and the country are required.");
      }
      if (!(price >= 1 && price <= 50000)) {
        errors.push("The price must be between 1 and 50,000.");
      }
      if (!(duration >= 1 && duration <= 60) || Math.floor(duration) !== duration) {
        errors.push("The duration must be a whole number between 1 and 60.");
      }
      if (!(seats >= 0 && seats <= 500) || Math.floor(seats) !== seats) {
        errors.push("The number of seats must be a whole number between 0 and 500.");
      }
      if (this.image.trim() === "") {
        errors.push("The image URL is required.");
      }
      if (this.description.trim().length < 20) {
        errors.push("The description must contain at least 20 characters.");
      }
      if (this.departureDates.length === 0) {
        errors.push("Add at least one departure date.");
      }

      return errors;
    },
    submitForm() {
      this.errorMessages = this.validateForm();

      if (this.errorMessages.length > 0) {
        return;
      }

      // A clean object is sent to the admin page
      this.$emit("save", {
        title: this.title.trim(),
        category: this.category,
        destination: this.destination.trim(),
        country: this.country.trim(),
        price: Number(this.price),
        durationDays: Number(this.durationDays),
        seatsAvailable: Number(this.seatsAvailable),
        image: this.image.trim(),
        description: this.description.trim(),
        departureDates: this.departureDates,
        isActive: this.isActive,
        featured: this.featured
      });
    }
  }
};
</script>

<style scoped>
.package-form h2 {
  font-size: 1.4rem;
  margin-bottom: 20px;
}

.error-list {
  list-style: disc;
  padding-left: 20px;
  margin-top: 6px;
}

.date-adder {
  display: flex;
  gap: 10px;
}

.date-adder input {
  max-width: 220px;
}

.date-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.date-tags li {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 6px 4px 12px;
  border-radius: 20px;
  background-color: #e0f2fe;
  color: #0c4a6e;
  font-size: 0.85rem;
  font-weight: 600;
}

.date-tags button {
  border: none;
  background: none;
  color: inherit;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
}

.checkbox-row {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  margin-bottom: 24px;
}

.form-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 20px;
  border-top: 1px solid #e2e8f0;
}
</style>
