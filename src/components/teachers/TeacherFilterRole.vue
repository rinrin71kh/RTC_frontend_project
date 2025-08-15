<template>
  <div class="flex flex-wrap items-center gap-3 px-5">
    <div v-for="f in filterDefs" :key="f.key" class="relative">
      <!-- pill as trigger -->
      <button
        type="button"
        class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-2 py-1.5 cursor-pointer hover:bg-gray-50"
        @click="toggleDropdown(f.key)"
      >
        <span class="text-sm font-bold">
          {{ filters[f.key] === "All" ? f.label : filters[f.key] }}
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
      Clear
    </button>
  </div>
</template>

<script setup>
import { ChevronDown } from "lucide-vue-next";
import { ref, reactive } from "vue";

/** Props */
const props = defineProps({
  filterDefs: {
    type: Array,
    default: () => [
      {
        key: "department",
        label: "Department",
        options: [
          "All",
          "ITC",
          "Business",
          "Arts",
          "Engineering",
          "Health Sciences",
        ],
      },
      {
        key: "section",
        label: "Section",
        options: [
          "All",
          "Lecturer",
          "Assistant Professor",
          "Associate Professor",
          "Professor",
          "Instructor",
        ],
      },
      {
        key: "gender",
        label: "Gender",
        options: ["All", "M", "F"],
      },
      {
        key: "status",
        label: "Status",
        options: ["All", "Active", "Inactive", "On Leave"],
      },
      {
        key: "experience",
        label: "Experience",
        options: ["All", "0-2 years", "3-5 years", "6-10 years", "10+ years"],
      },
    ],
  },
});

/** Emits */
const emit = defineEmits(["update:filters", "clear-filters"]);

/** State */
const activeDropdown = ref(null);

// Initialize filters
const filters = reactive({
  department: "All",
  section: "All",
  gender: "All",
  status: "All",
  experience: "All",
});

/** Methods */
const toggleDropdown = (key) => {
  activeDropdown.value = activeDropdown.value === key ? null : key;
};

const selectOption = (key, val) => {
  filters[key] = val;
  activeDropdown.value = null;
  emit("update:filters", { ...filters });
};

const clearFilters = () => {
  Object.assign(filters, {
    department: "All",
    section: "All",
    gender: "All",
    status: "All",
    experience: "All",
  });
  emit("clear-filters");
  emit("update:filters", { ...filters });
};

// Expose filters for parent component access
defineExpose({
  filters,
});
</script>

<style scoped>
/* No additional styles needed - inheriting from parent layout */
</style>
