<template>
  <Filter
    :filter-definitions="studentFilterDefinitions"
    :initial-filters="initialStudentFilters"
    clear-button-text="Clear"
    :auto-clear="true"
    @update:filters="handleFiltersUpdate"
    @clear-filters="handleClearFilters"
    @filter-change="handleFilterChange"
  />
</template>

<script setup>
import { computed } from "vue";
import Filter from "@/components/features/Filter.vue";
import provincesData from "@/db/CambodiaAdministrationArea/provinces.json";

/** Props */
const props = defineProps({
  filterDefs: {
    type: Array,
    default: () => []
  }
});

/** Emits */
const emit = defineEmits(["update:filters", "clear-filters", "filter-change"]);

/** Computed Properties */

// Generate origin options from provinces data
const originOptions = computed(() => [
  "All",
  ...provincesData.map((province) => province.name).sort(),
]);

// Get current academic year as default
const getCurrentAcademicYear = () => {
  const currentYear = new Date().getFullYear();
  return `${currentYear}-${currentYear + 1}`;
};

// Student-specific filter definitions
const studentFilterDefinitions = computed(() => {
  // Use provided filter definitions or default student filters
  if (props.filterDefs.length > 0) {
    return props.filterDefs;
  }
  
  return [
    {
      key: "academic_year",
      label: "Academic Year",
      options: ["All", "2022-2023", "2023-2024", "2024-2025", "2025-2026"],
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
    { 
      key: "origin", 
      label: "Origin", 
      options: originOptions.value 
    },
    { 
      key: "gender", 
      label: "Gender", 
      options: ["All", "M", "F"] 
    },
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
});

// Initial filter values for students
const initialStudentFilters = computed(() => ({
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
}));

/** Event Handlers */
const handleFiltersUpdate = (filters) => {
  emit("update:filters", filters);
};

const handleClearFilters = () => {
  emit("clear-filters");
};

const handleFilterChange = (changeInfo) => {
  emit("filter-change", changeInfo);
};

// Expose computed properties for parent component access if needed
defineExpose({
  studentFilterDefinitions,
  initialStudentFilters,
});
</script>
