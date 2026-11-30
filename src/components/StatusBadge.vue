<template>
  <span class="status-badge" :class="statusClass">{{ status }}</span>
</template>

<script>
export default {
  name: "StatusBadge",
  props: {
    status: {
      type: String,
      required: true
    }
  },
  computed: {
    // "Pending" -> "status-pending"
    statusClass() {
      return "status-" + this.status.toLowerCase();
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
