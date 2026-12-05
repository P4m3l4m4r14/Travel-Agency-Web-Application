<template>
  <article class="package-card">
    <div class="card-image">
      <img :src="travelPackage.image" :alt="travelPackage.title">
      <span class="category-tag">{{ travelPackage.category }}</span>
      <span v-if="travelPackage.featured" class="featured-tag">Featured</span>
    </div>

    <div class="card-body">
      <p class="card-location">{{ travelPackage.destination }}, {{ travelPackage.country }}</p>
      <h3 class="card-title">{{ travelPackage.title }}</h3>
      <p class="card-description">{{ travelPackage.description }}</p>

      <ul class="card-facts">
        <li>{{ travelPackage.durationDays }} days</li>
        <li :class="{ 'few-seats': travelPackage.seatsAvailable <= 5 }">{{ seatsText }}</li>
      </ul>
    </div>

    <div class="card-footer">
      <p class="card-price">
        <span>From</span>
        <strong>€{{ travelPackage.price }}</strong>
        <span>/ person</span>
      </p>
      <button type="button" class="btn btn-outline btn-small" @click="viewDetails">View details</button>
    </div>
  </article>
</template>

<script>
export default {
  props: {
    travelPackage: {
      type: Object,
      required: true
    }
  },
  emits: ["view"],
  computed: {
    seatsText() {
      if (this.travelPackage.seatsAvailable === 0) {
        return "Sold out";
      } else if (this.travelPackage.seatsAvailable <= 5) {
        return "Only " + this.travelPackage.seatsAvailable + " seats left";
      } else {
        return this.travelPackage.seatsAvailable + " seats available";
      }
    }
  },
  methods: {
    viewDetails() {
      this.$emit("view", this.travelPackage.id);
    }
  }
};
</script>

<style scoped>
.package-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 20px rgba(18, 38, 63, 0.06);
  transition: transform 0.25s, box-shadow 0.25s;
}

.package-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 14px 32px rgba(18, 38, 63, 0.13);
}

.card-image {
  position: relative;
  height: 210px;
  overflow: hidden;
  background-color: #1d3d63;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s;
}

.package-card:hover .card-image img {
  transform: scale(1.05);
}

.category-tag,
.featured-tag {
  position: absolute;
  top: 14px;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 700;
}

.category-tag {
  left: 14px;
  background-color: rgba(255, 255, 255, 0.92);
  color: #12263f;
}

.featured-tag {
  right: 14px;
  background-color: #e8604c;
  color: #ffffff;
}

.card-body {
  flex: 1;
  padding: 20px 20px 8px;
}

.card-location {
  color: #e8604c;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.card-title {
  font-size: 1.2rem;
  margin: 4px 0 8px;
}

/* The description is cut after 3 lines on the card */
.card-description {
  color: #64748b;
  font-size: 0.92rem;
  height: 4.4em;
  overflow: hidden;
}

.card-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.card-facts li {
  background-color: #f1f5f9;
  color: #334155;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 600;
}

.card-facts li.few-seats {
  background-color: #fef3c7;
  color: #92400e;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px 20px;
}

.card-price span {
  color: #64748b;
  font-size: 0.8rem;
}

.card-price strong {
  color: #12263f;
  font-size: 1.3rem;
  margin: 0 4px;
}
</style>
