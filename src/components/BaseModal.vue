<!--
  BaseModal — reusable dialog window built with named slots:
    #header  -> title of the window
    default  -> main content
    #footer  -> action buttons
  The parent decides when to display it (v-if) and listens to the
  "close" event to hide it.
-->
<template>
  <div class="modal-overlay" @click="handleOverlayClick">
    <div class="modal-window" :class="{ 'modal-large': large }" role="dialog" aria-modal="true">
      <header class="modal-header">
        <slot name="header"></slot>
        <button type="button" class="close-button" aria-label="Close" @click="$emit('close')">
          &times;
        </button>
      </header>

      <div class="modal-body">
        <slot></slot>
      </div>

      <footer class="modal-footer">
        <slot name="footer"></slot>
      </footer>
    </div>
  </div>
</template>

<script>
export default {
  name: "BaseModal",
  props: {
    large: {
      type: Boolean,
      default: false
    }
  },
  emits: ["close"],
  methods: {
    // Closes the window only when the dark background itself is clicked
    handleOverlayClick(event) {
      if (event.target === event.currentTarget) {
        this.$emit("close");
      }
    }
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 100;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 5vh 16px;
  background-color: rgba(11, 26, 44, 0.6);
  overflow-y: auto;
}

.modal-window {
  width: 100%;
  max-width: 520px;
  background-color: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
}

.modal-large {
  max-width: 860px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 24px;
  border-bottom: 1px solid #e2e8f0;
}

.close-button {
  border: none;
  background: none;
  font-size: 1.8rem;
  line-height: 1;
  color: #64748b;
  cursor: pointer;
}

.close-button:hover {
  color: #12263f;
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
  background-color: #f8fafc;
  border-radius: 0 0 16px 16px;
}
</style>
