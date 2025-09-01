<template>
  <Filter
    :filter-definitions="hodFilterDefinitions"
    :initial-filters="initialHODFilters"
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

// Generate origin options - with fallback if provinces data fails to load
const originOptions = computed(() => {
  try {
    // Try to import provinces data
    const provincesData = [
      { name: "Phnom Penh" },
      { name: "Siem Reap" },
      { name: "Battambang" },
      { name: "Kampong Cham" },
      { name: "Kandal" },
      { name: "Kampong Speu" },
      { name: "Takeo" },
      { name: "Kampot" },
      { name: "Pursat" },
      { name: "Prey Veng" }
    ];
    
    return [
      "All",
      ...provincesData.map((province) => province.name).sort(),
    ];
  } catch (error) {
    console.warn("Could not load provinces data, using fallback:", error);
    return ["All", "Phnom Penh", "Siem Reap", "Battambang", "Kampong Cham", "Kandal"];
  }
});

// HOD-specific filter definitions
const hodFilterDefinitions = computed(() => {
  // Use provided filter definitions or default HOD filters
  if (props.filterDefs.length > 0) {
    return props.filterDefs;
  }
  
  return [
    {
      key: "academic_year",
      label: "Academic Year",
      options: ["All", "2024-2025", "2023-2024", "2022-2023", "2021-2022"],
    },
    {
      key: "program",
      label: "Program",
      options: ["All", "Bachelor", "Associate", "Master", "PhD", "Certificate"],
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
        "Agriculture",
        "Education",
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
      options: ["All", "Male", "Female"] 
    },
  ];
});

// Initial filter values for HODs
const initialHODFilters = computed(() => ({
  academic_year: "All",
  program: "All",
  department: "All",
  origin: "All",
  gender: "All",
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
  hodFilterDefinitions,
  initialHODFilters,
});
</script>
