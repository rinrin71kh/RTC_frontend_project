<template>
  <Filter
    :filter-definitions="teacherFilterDefinitions"
    :initial-filters="initialTeacherFilters"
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

// Teacher-specific filter definitions matching the image
const teacherFilterDefinitions = computed(() => {
  // Use provided filter definitions or default teacher filters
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
      options: ["All", "Bachelor", "Associate", "Master", "PhD"],
    },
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
      key: "grade",
      label: "Grade",
      options: ["All", "A", "B", "C", "D", "F"],
    },
  ];
});

// Initial filter values for teachers
const initialTeacherFilters = computed(() => ({
  academic_year: getCurrentAcademicYear(),
  program: "All",
  department: "All",
  origin: "All",
  gender: "All",
  grade: "All",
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
  teacherFilterDefinitions,
  initialTeacherFilters,
});
</script>
