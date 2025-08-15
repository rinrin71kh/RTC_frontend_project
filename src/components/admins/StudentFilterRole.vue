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
import provincesData from "@/db/CambodiaAdministrationArea/provinces.json";

/** Props */
const props = defineProps({
  filterDefs: {
    type: Array,
    default: () => {
      // Generate origin options from provinces data
      const originOptions = [
        "All",
        ...provincesData.map((province) => province.name).sort(),
      ];

      return [
        {
          key: "academic_year",
          label: "Academic Year",
          options: ["All", "2022-2023", "2023-2024", "2024-2025"],
        },
        {
          key: "program",
          label: "Program",
          options: ["All", "Bachelor", "Associate", "Master"],
        },
        {
          key: "department",
          label: "Department",
          options: ["All", "ITC", "Business", "Arts"],
        },
        {
          key: "section",
          label: "Section",
          options: ["All", "RTC", "RTA", "RTB"],
        },
        { key: "origin", label: "Origin", options: originOptions },
        { key: "gender", label: "Gender", options: ["All", "M", "F"] },
        {
          key: "promotion",
          label: "Promotion",
          options: ["All", "Promoted", "Repeat"],
        },
        {
          key: "shift",
          label: "Shift",
          options: ["All", "Morning", "Afternoon", "Evening"],
        },
        {
          key: "score_range",
          label: "Score Range",
          options: ["All", "90-100", "80-89", "70-79", "<70"],
        },
        {
          key: "pass_fail",
          label: "Pass/Fail",
          options: ["All", "Pass", "Fail"],
        },
      ];
    },
  },
});

/** Emits */
const emit = defineEmits(["update:filters", "clear-filters"]);

/** State */
const activeDropdown = ref(null);

// Get current academic year as default
const getCurrentAcademicYear = () => {
  const ay = props.filterDefs.find((f) => f.key === "academic_year");
  const years = (ay?.options || []).filter((o) => o !== "All");
  return years.length ? years[years.length - 1] : "All";
};

// Initialize filters
const filters = reactive({
  academic_year: getCurrentAcademicYear(),
  department: "All",
  program: "All",
  section: "All",
  origin: "All",
  gender: "All",
  promotion: "All",
  shift: "All",
  score_range: "All",
  pass_fail: "All",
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
    academic_year: getCurrentAcademicYear(),
    department: "All",
    program: "All",
    section: "All",
    origin: "All",
    gender: "All",
    promotion: "All",
    shift: "All",
    score_range: "All",
    pass_fail: "All",
  });
  emit("clear-filters");
  emit("update:filters", { ...filters });
};

// Expose filters for parent component access
defineExpose({
  filters,
});
</script>
