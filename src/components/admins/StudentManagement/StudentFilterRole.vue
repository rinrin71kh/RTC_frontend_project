<template>
  <Filter
    :key="filterKey"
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
import { computed, ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
const { t, locale } = useI18n();
import Filter from "@/components/features/Filter.vue";
import provincesData from "@/db/CambodiaAdministrationArea/provinces.json";
import { useDepartment } from "@/stores/global/useDepartment.js";
import { useProgram } from "@/stores/global/useProgram.js";
import { useSection } from "@/stores/global/useSection.js";

/** Props */
const props = defineProps({
  filterDefs: {
    type: Array,
    default: () => []
  }
});

/** Emits */
const emit = defineEmits(["update:filters", "clear-filters", "filter-change"]);

/** 🎯 USE THE NEW API COMPOSABLES */
const { 
  departments, 
  loading: departmentsLoading, 
  departmentNames,
  getAllDepartments 
} = useDepartment();

const { 
  programs, 
  loading: programsLoading, 
  programNames,
  getAllPrograms 
} = useProgram();

const { 
  sections, 
  loading: sectionsLoading, 
  sectionNames,
  getAllSections 
} = useSection();

/** Reactive Data */
// Loading state for all API data
const loadingData = computed(() => 
  departmentsLoading.value || programsLoading.value || sectionsLoading.value
);

// Filter key to force re-render when data loads
const filterKey = computed(() => {
  return `filter-${loadingData.value ? 'loading' : 'loaded'}-${departments.value.length}-${programs.value.length}-${sections.value.length}`;
});

// Fetch data from APIs using composables
onMounted(async () => {
  await Promise.all([
    getAllDepartments(),
    getAllPrograms(),
    getAllSections()
  ]);
});

/** Computed Properties */

// Generate origin options from provinces data
const originOptions = computed(() => [
  "All",
  ...provincesData.map((province) => province.name).sort(),
]);

// Generate dynamic options from API data using composables
const departmentOptions = computed(() => {
  if (loadingData.value) return ["All", "Loading..."];
  return ["All", ...departmentNames.value];
});

const sectionOptions = computed(() => {
  if (loadingData.value) return ["All", "Loading..."];
  return ["All", ...sectionNames.value];
});

const programOptions = computed(() => {
  if (loadingData.value) return ["All", "Loading..."];
  return ["All", ...programNames.value];
});

// Get current academic year as default
const getCurrentAcademicYear = () => {
  const currentYear = new Date().getFullYear();
  return `${currentYear}-${currentYear + 1}`;
};

// Student-specific filter definitions
const studentFilterDefinitions = computed(() => {
  // Make this computed property reactive to locale changes
  const currentLocale = locale.value;
  if (props.filterDefs.length > 0) {
    return props.filterDefs;
  }
  const khmerClass = currentLocale === 'kh' ? 'khmer-text' : '';
  return [
    {
      key: "academic_year",
      label: t("academic_year"),
      options: ["All", "2022-2023", "2023-2024", "2024-2025"],
      className: khmerClass,
    },
    {
      key: "program",
      label: t("program"),
      options: programOptions.value,
      className: khmerClass,
    },
    {
      key: "department",
      label: t("department"),
      options: departmentOptions.value,
      className: khmerClass,
    },
    {
      key: "section",
      label: t("section"),
      options: sectionOptions.value,
      className: khmerClass,
    },
    { 
      key: "origin", 
      label: t("origin"), 
      options: originOptions.value,
      className: khmerClass,
    },
    { 
      key: "gender", 
      label: t("gender"), 
      options: ["All", "Male", "Female"],
      className: khmerClass,
    },
    {
      key: "promotion",
      label: t("promotion"),
      options: ["All", "Promoted", "Repeat"],
      className: khmerClass,
    },
    {
      key: "shift",
      label: t("shift"),
      options: ["All", "Morning", "Afternoon", "Evening"],
      className: khmerClass,
    },
    {
      key: "score_range",
      label: t("score_range"),
      options: ["All", "90-100", "80-89", "70-79", "<70"],
      className: khmerClass,
    },
    {
      key: "pass_fail",
      label: t("pass_fail"),
      options: ["All", "Pass", "Fail"],
      className: khmerClass,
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
  departments,
  sections,
  programs,
  loadingData,
});
</script>
