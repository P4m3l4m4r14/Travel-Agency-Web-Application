<template>
  <span class="status-badge" :class="statusClass">{{ status }}</span>
</template>

<script>
export default {
  props: {
    status: {
      type: String,
      required: true
    }
  },
  computed: {
    statusClass() {
      if (this.status === "Confirmed") {
        return "status-confirmed";
      } else if (this.status === "Cancelled") {
        return "status-cancelled";
      } else {
        return "status-pending";
      }
    }
  }
};
</script>

<style scoped>
.status-badge {
  display: inline-block;
  padding: 3px 12px;
  border-radius: 20px;
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
}

.status-pending {
  background-color: #fef3c7;
  color: #92400e;
}

.status-confirmed {
  background-color: #dcfce7;
  color: #166534;
}

.status-cancelled {
  background-color: #fee2e2;
  color: #991b1b;
}
</style>
