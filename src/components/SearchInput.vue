<!--
  SearchInput — reusable search field.
  It works with v-model on the parent side (component v-model):
    - the value is received with the "modelValue" prop
    - every change is sent back with the "update:modelValue" event
-->
<template>
  <div class="search-input">
    <span class="search-icon" aria-hidden="true">&#9906;</span>
    <input
      type="search"
      :id="inputId"
      :value="modelValue"
      :placeholder="placeholder"
      maxlength="60"
      @input="$emit('update:modelValue', $event.target.value)"
    >
    <button
      v-if="modelValue !== ''"
      type="button"
      class="clear-button"
      aria-label="Clear the search"
      @click="$emit('update:modelValue', '')"
    >
      &times;
    </button>
  </div>
</template>

<script>
export default {
  name: "SearchInput",
  props: {
    modelValue: {
      type: String,
      default: ""
    },
    placeholder: {
      type: String,
      default: "Search..."
    },
    inputId: {
      type: String,
      default: "search"
    }
  },
  emits: ["update:modelValue"]
};
</script>

<style scoped>
.search-input {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 14px;
  color: #94a3b8;
  font-size: 1.1rem;
  transform: rotate(-45deg);
}

.search-input input {
  padding-left: 40px;
  padding-right: 40px;
}

.clear-button {
  position: absolute;
  right: 10px;
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 50%;
  background-color: #e2e8f0;
  color: #334155;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
}

.clear-button:hover {
  background-color: #cbd5e1;
}
</style>
