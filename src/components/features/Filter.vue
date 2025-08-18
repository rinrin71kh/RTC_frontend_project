<template>
  <div class="flex flex-wrap items-center gap-3 px-5">
    <div v-for="f in filterDefinitions" :key="f.key" class="relative">
      <!-- pill as trigger -->
      <button
        type="button"
        class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-2 py-1.5 cursor-pointer hover:bg-gray-50"
        @click="toggleDropdown(f.key)"
      >
        <span class="text-sm font-bold">
          {{ currentFilters[f.key] === "All" ? f.label : currentFilters[f.key] }}
        </span>
        <ChevronDown
          class="transition-transform duration-200"
          :class="{ 'rotate-180': activeDropdown === f.key }"
        />
      </button>

      <!-- dropdown menu -->
      <div
        v-if="activeDropdown === f.key"
        class="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
      >
        <ul class="py-1 max-h-60 overflow-auto">
          <li v-for="opt in f.options" :key="opt">
            <button
              type="button"
              class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
              @click="selectOption(f.key, opt)"
            >
              {{ opt }}
            </button>
          </li>
        </ul>
      </div>
    </div>

    <button
      @click="clearFilters"
      class="ml-auto text-sm text-gray-600 hover:text-gray-900"
    >
      {{ clearButtonText }}
    </button>
  </div>
</template>

<script setup>
import { ChevronDown } from "lucide-vue-next";
import { ref, reactive, watch, onMounted } from "vue";

/** Props */
const props = defineProps({
  // Filter definitions - array of filter configurations
  filterDefinitions: {
    type: Array,
    required: true,
    validator: (filters) => {
      return filters.every(f => 
        f.key && 
        f.label && 
        Array.isArray(f.options) && 
        f.options.length > 0
      );
    }
  },
  
  // Initial filter values
  initialFilters: {
    type: Object,
    default: () => ({})
  },
  
  // Clear button text
  clearButtonText: {
    type: String,
    default: "Clear"
  },
  
  // Auto-clear behavior
  autoClear: {
    type: Boolean,
    default: true
  }
});

/** Emits */
const emit = defineEmits(["update:filters", "clear-filters", "filter-change"]);

/** State */
const activeDropdown = ref(null);

// Initialize filters based on filter definitions and initial values
const initializeFilters = () => {
  const filters = {};
  
  props.filterDefinitions.forEach(filterDef => {
    // Use initial value if provided, otherwise use first option or "All"
    const initialValue = props.initialFilters[filterDef.key];
    if (initialValue && filterDef.options.includes(initialValue)) {
      filters[filterDef.key] = initialValue;
    } else {
      // Default to "All" if available, otherwise first option
      filters[filterDef.key] = filterDef.options.includes("All") 
        ? "All" 
        : filterDef.options[0];
    }
  });
  
  return filters;
};

const currentFilters = reactive(initializeFilters());

/** Methods */
const toggleDropdown = (key) => {
  activeDropdown.value = activeDropdown.value === key ? null : key;
};

const selectOption = (key, value) => {
  currentFilters[key] = value;
  activeDropdown.value = null;
  
  // Emit events
  emit("update:filters", { ...currentFilters });
  emit("filter-change", { key, value, allFilters: { ...currentFilters } });
};

const clearFilters = () => {
  // Reset all filters to their default values
  props.filterDefinitions.forEach(filterDef => {
    const defaultValue = filterDef.options.includes("All") 
      ? "All" 
      : filterDef.options[0];
    currentFilters[filterDef.key] = defaultValue;
  });
  
  // Emit events
  emit("clear-filters");
  emit("update:filters", { ...currentFilters });
};

const resetFilters = () => {
  Object.assign(currentFilters, initializeFilters());
  emit("update:filters", { ...currentFilters });
};

// Watch for changes in filter definitions to reinitialize
watch(() => props.filterDefinitions, () => {
  Object.assign(currentFilters, initializeFilters());
}, { deep: true });

// Watch for changes in initial filters
watch(() => props.initialFilters, () => {
  Object.assign(currentFilters, initializeFilters());
}, { deep: true });

// Initialize on mount
onMounted(() => {
  emit("update:filters", { ...currentFilters });
});

// Expose methods and state for parent component access
defineExpose({
  currentFilters,
  clearFilters,
  resetFilters,
  selectOption
});
</script>

<style scoped>
/* Custom dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>