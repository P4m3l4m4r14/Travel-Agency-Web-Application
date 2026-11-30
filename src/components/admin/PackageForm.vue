<!--
  PackageForm — form used to create or edit a travel package.
  - "initialPackage" (prop): package to edit, or null to create a new one
  - "errors" (prop): validation errors returned by the package service
  - "submit-package" (event): sends the data of the form to the parent
  The parent (AdminPackages) calls the service and shows the errors.
-->
<template>
  <form :id="formId" class="package-form" @submit="handleSubmit">
    <div v-if="errors.general" class="alert alert-error">{{ errors.general }}</div>

    <div class="form-row">
      <div class="form-group" :class="{ 'has-error': errors.title }">
        <label for="packageTitle">Title</label>
        <input id="packageTitle" v-model="title" type="text" minlength="3" maxlength="80" required>
        <p v-if="errors.title" class="field-error">{{ errors.title }}</p>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.category }">
        <label for="packageCategory">Category</label>
        <select id="packageCategory" v-model="category" required>
          <option value="" disabled>Choose a category</option>
          <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
        </select>
        <p v-if="errors.category" class="field-error">{{ errors.category }}</p>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group" :class="{ 'has-error': errors.destination }">
        <label for="packageDestination">Destination</label>
        <input id="packageDestination" v-model="destination" type="text" minlength="2" maxlength="50" required>
        <p v-if="errors.destination" class="field-error">{{ errors.destination }}</p>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.country }">
        <label for="packageCountry">Country</label>
        <input id="packageCountry" v-model="country" type="text" minlength="2" maxlength="50" required>
        <p v-if="errors.country" class="field-error">{{ errors.country }}</p>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group" :class="{ 'has-error': errors.price }">
        <label for="packagePrice">Price per person (€)</label>
        <input id="packagePrice" v-model="price" type="number" min="1" max="50000" step="1" required>
        <p v-if="errors.price" class="field-error">{{ errors.price }}</p>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.durationDays }">
        <label for="packageDuration">Duration (days)</label>
        <input id="packageDuration" v-model="durationDays" type="number" min="1" max="60" step="1" required>
        <p v-if="errors.durationDays" class="field-error">{{ errors.durationDays }}</p>
      </div>

      <div class="form-group" :class="{ 'has-error': errors.seatsAvailable }">
        <label for="packageSeats">Seats available</label>
        <input id="packageSeats" v-model="seatsAvailable" type="number" min="0" max="500" step="1" required>
        <p v-if="errors.seatsAvailable" class="field-error">{{ errors.seatsAvailable }}</p>
      </div>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.image }">
      <label for="packageImage">Image URL</label>
      <div class="image-field">
        <input id="packageImage" v-model="image" type="text" maxlength="500" placeholder="https://..." required>
        <img v-if="image" :src="image" alt="Preview" class="image-preview" @error="useFallbackImage">
      </div>
      <p v-if="errors.image" class="field-error">{{ errors.image }}</p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.shortDescription }">
      <label for="packageShortDescription">Short description <span class="counter">{{ shortDescription.length }}/160</span></label>
      <input id="packageShortDescription" v-model="shortDescription" type="text" minlength="10" maxlength="160" required>
      <p v-if="errors.shortDescription" class="field-error">{{ errors.shortDescription }}</p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.description }">
      <label for="packageDescription">Full description</label>
      <textarea id="packageDescription" v-model="description" minlength="20" maxlength="1500" rows="4" required></textarea>
      <p v-if="errors.description" class="field-error">{{ errors.description }}</p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.departureDates }">
      <label for="newDepartureDate">Departure dates</label>
      <div class="date-adder">
        <input id="newDepartureDate" v-model="newDepartureDate" type="date" :min="today">
        <button type="button" class="btn btn-secondary btn-small" @click="addDepartureDate">Add date</button>
      </div>
      <p v-if="dateMessage" class="field-error">{{ dateMessage }}</p>
      <ul class="date-tags">
        <li v-for="date in departureDates" :key="date" :class="{ past: date <= today }">
          {{ formatDate(date) }}
          <button type="button" :aria-label="'Remove ' + date" @click="removeDepartureDate(date)">&times;</button>
        </li>
      </ul>
      <p v-if="errors.departureDates" class="field-error">{{ errors.departureDates }}</p>
    </div>

    <div class="form-group" :class="{ 'has-error': errors.included }">
      <label for="packageIncluded">Included services <span class="counter">(one per line)</span></label>
      <textarea id="packageIncluded" v-model="includedText" rows="4" placeholder="Return flights&#10;4-star hotel&#10;Airport transfers"></textarea>
      <p v-if="errors.included" class="field-error">{{ errors.included }}</p>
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
  </form>
</template>

<script>
import { getCategories } from "../../services/packageService.js";
import { getTodayString } from "../../services/validationService.js";
import { formatDate, useFallbackImage } from "../../utils/formatters.js";

export default {
  name: "PackageForm",
  props: {
    initialPackage: {
      type: Object,
      default: null
    },
    errors: {
      type: Object,
      default() {
        return {};
      }
    },
    formId: {
      type: String,
      default: "packageForm"
    }
  },
  emits: ["submit-package"],
  data() {
    // The prop must not be modified: we copy its values into local data
    const source = this.initialPackage;

    return {
      categories: getCategories(),
      today: getTodayString(),
      title: source ? source.title : "",
      destination: source ? source.destination : "",
      country: source ? source.country : "",
      category: source ? source.category : "",
      price: source ? source.price : "",
      durationDays: source ? source.durationDays : "",
      seatsAvailable: source ? source.seatsAvailable : 20,
      image: source ? source.image : "",
      shortDescription: source ? source.shortDescription : "",
      description: source ? source.description : "",
      departureDates: source ? source.departureDates.slice() : [],
      includedText: source ? source.included.join("\n") : "",
      featured: source ? source.featured : false,
      isActive: source ? source.isActive : true,
      newDepartureDate: "",
      dateMessage: ""
    };
  },
  methods: {
    formatDate,
    useFallbackImage,
    addDepartureDate() {
      this.dateMessage = "";

      if (this.newDepartureDate === "") {
        this.dateMessage = "Choose a date first.";
      } else if (this.newDepartureDate <= this.today) {
        this.dateMessage = "The departure date must be in the future.";
      } else if (this.departureDates.includes(this.newDepartureDate)) {
        this.dateMessage = "This date is already in the list.";
      } else {
        this.departureDates.push(this.newDepartureDate);
        this.departureDates.sort();
        this.newDepartureDate = "";
      }
    },
    removeDepartureDate(dateToRemove) {
      this.departureDates = this.departureDates.filter(date => date !== dateToRemove);
    },
    handleSubmit(event) {
      event.preventDefault();

      this.$emit("submit-package", {
        title: this.title,
        destination: this.destination,
        country: this.country,
        category: this.category,
        price: this.price,
        durationDays: this.durationDays,
        seatsAvailable: this.seatsAvailable,
        image: this.image,
        shortDescription: this.shortDescription,
        description: this.description,
        departureDates: this.departureDates,
        included: this.includedText.split("\n"),
        featured: this.featured,
        isActive: this.isActive
      });
    }
  }
};
</script>

<style scoped>
.counter {
  color: #94a3b8;
  font-weight: 400;
}

.image-field {
  display: flex;
  align-items: center;
  gap: 12px;
}

.image-preview {
  width: 84px;
  height: 52px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
  background-color: #e2e8f0;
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

/* Dates already passed are shown in grey */
.date-tags li.past {
  background-color: #f1f5f9;
  color: #94a3b8;
  text-decoration: line-through;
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
}
</style>
