<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Top bar -->
    <div
      class="flex flex-col md:flex-row md:items-center md:justify-between px-5"
    >
      <!-- Search -->
      <div class="relative max-w-md w-full">
        <input
          v-model="search"
          type="text"
          placeholder="Search HODs"
          class="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Search />
        </span>
      </div>

      <!-- Button -->
      <div class="flex flex-col md:flex-row md:items-center gap-3">
        <button
          @click="openAdd"
          class="flex items-center gap-2 px-4 py-2 bg-[#235AA6] text-white rounded-lg hover:bg-[#1e4a94] transition-colors"
        >
          <Plus class="w-4 h-4" />
          Add HOD
        </button>
        <button
          @click="exportCsv"
          class="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <Download class="w-4 h-4" />
          Export
        </button>
        
      </div>
    </div>

    <!-- Filters -->
    <HODFilter
      @update:filters="handleFiltersUpdate"
      @clear-filters="handleClearFilters"
    />

    <!-- HOD Table -->
    <HODTable
      :hods="pagedRows"
      :loading="loading"
      :selected-ids="selectedIds"
      :columns="tableColumns"
      :sort-field="currentSortField"
      :sort-direction="currentSortDirection"
      @view="view"
      @edit="edit"
      @delete="remove"
      @select="handleRowSelect"
      @selectAll="handleSelectAll"
      @sort="handleSort"
    />

    <!-- Pagination -->
    <Pagination
      :current-page="page"
      :page-size="pageSize"
      :total-items="filteredRows.length"
      :total-pages="Math.ceil(filteredRows.length / pageSize)"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    />

    <!-- Add HOD Modal -->
    <AddHODModal
      :show-add="showAddModal"
      @close="closeAddModal"
      @save="handleAddSave"
    />

    <!-- Edit HOD Modal -->
    <EditHODModal
      v-model="showEditModal"
      :hod="selectedHOD"
      @save="handleEditSave"
    />

    <!-- View HOD Modal -->
    <ViewHODModal
      v-model="showViewModal"
      :hod="viewHOD"
    />
  </div>
</template>

<script setup>
import { Download, Plus, Search } from "lucide-vue-next";
import { ref, computed, watch, onMounted } from "vue";
import AddHODModal from "@/components/admins/HeadOfDepartmentManagement/AddHODModal.vue";
import EditHODModal from "@/components/admins/HeadOfDepartmentManagement/EditHODModal.vue";
import ViewHODModal from "@/components/admins/HeadOfDepartmentManagement/ViewHODModal.vue";
import HODFilter from "@/components/admins/HeadOfDepartmentManagement/HODFilter.vue";
import HODTable from "@/components/admins/HeadOfDepartmentManagement/HODTable.vue";
import Pagination from "@/components/features/Pagination.vue";
import HODCRUD from "@/stores/apis/HeadOfDepartmentCRUD.js";
// import { useNotifications } from '@/lib/notifications';

// const { showNotification } = useNotifications();

/** ------- Load HOD data from API ------- */
const rows = ref([]);
const loading = ref(false);

// Clear any potential localStorage issues
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('hods');
    sessionStorage.removeItem('hods');
  } catch (e) {
    console.warn('Could not clear storage:', e);
  }
}

onMounted(async () => {
  await loadHODs();
});

const loadHODs = async () => {
  loading.value = true;
  try {
    console.log("🔍 Loading HODs from API...");
    const result = await HODCRUD.getAllHODs();
    if (result.success) {
      rows.value = result.data;
      console.log("✅ HODs loaded successfully:", rows.value.length, "HODs");
    } else {
      console.error("❌ Failed to load HODs:", result.message);
      showNotification('Failed to load HODs', 'error');
    }
  } catch (error) {
    console.error("💥 Error loading HODs:", error);
    showNotification('Error loading HODs', 'error');
  } finally {
    loading.value = false;
  }
};

/** ------- Search + Filters ------- */
const search = ref("");

// Add HOD Modal state
const showAddModal = ref(false);

// Edit HOD Modal state
const showEditModal = ref(false);
const selectedHOD = ref(null);

// View HOD Modal state
const showViewModal = ref(false);
const viewHOD = ref(null);

const openAdd = () => {
  showAddModal.value = true;
};

const closeAddModal = () => {
  showAddModal.value = false;
};

const handleAddSave = async (hodData) => {
  try {
    console.log("Creating HOD:", hodData);
    const result = await HODCRUD.createHOD(hodData);
    if (result.success) {
      showNotification('HOD created successfully', 'success');
      await loadHODs(); // Reload the data
    } else {
      console.error("Failed to create HOD:", result.message);
      showNotification(result.message || 'Failed to create HOD', 'error');
    }
  } catch (error) {
    console.error("Error creating HOD:", error);
    showNotification('Error creating HOD', 'error');
  }
  closeAddModal();
};

const openEdit = (hod) => {
  selectedHOD.value = hod;
  showEditModal.value = true;
};

const closeEditModal = () => {
  showEditModal.value = false;
  selectedHOD.value = null;
};

const handleEditSave = async (updatedHOD) => {
  try {
    console.log("Updating HOD:", updatedHOD);
    const result = await HODCRUD.updateHOD(updatedHOD.id, updatedHOD);
    if (result.success) {
      showNotification('HOD updated successfully', 'success');
      await loadHODs(); // Reload the data
    } else {
      console.error("Failed to update HOD:", result.message);
      showNotification(result.message || 'Failed to update HOD', 'error');
    }
  } catch (error) {
    console.error("Error updating HOD:", error);
    showNotification('Error updating HOD', 'error');
  }
  closeEditModal();
};

const openView = (hod) => {
  // Create HOD data for the view modal with enhanced details
  const hodWithDetails = {
    ...hod,
    photo_url: hod.photo_url || "",
    hire_date: hod.hire_date || hod.appointment_date || new Date().toISOString().split("T")[0],
    experience_years: hod.experience_years || 0,
    qualifications: hod.qualifications || [],
    responsibilities: hod.responsibilities || [],
    management_experience: hod.management_experience || "N/A",
    education_level: hod.education_level || hod.qualification || "N/A",
  };

  viewHOD.value = hodWithDetails;
  showViewModal.value = true;
};

const closeViewModal = () => {
  showViewModal.value = false;
  viewHOD.value = null;
};

// Filter handling
const filters = ref({
  academic_year: "All",
  program: "All",
  department: "All",
  origin: "All",
  gender: "All",
});

const handleFiltersUpdate = (newFilters) => {
  filters.value = { ...newFilters };
};

const handleClearFilters = () => {
  search.value = "";
  filters.value = {
    academic_year: "All",
    program: "All",
    department: "All",
    origin: "All",
    gender: "All",
  };
};

/** ------- Selection ------- */
const selectedIds = ref([]);

// Table configuration
const tableColumns = ref([
  { key: "id", label: "ID", visible: true, sortable: true },
  { key: "khmer_name", label: "Khmer Name", visible: true, sortable: true },
  { key: "latin_name", label: "Latin Name", visible: true, sortable: true },
  { key: "email", label: "Email", visible: true, sortable: true },
  { key: "phone", label: "Phone", visible: true, sortable: false },
  { key: "department", label: "Department", visible: true, sortable: true },
  { key: "position", label: "Position", visible: true, sortable: true },
  { key: "status", label: "Status", visible: true, sortable: true },
]);

// Sorting state
const currentSortField = ref("");
const currentSortDirection = ref("asc");

// Table event handlers
const handleRowSelect = (hodId) => {
  if (selectedIds.value.includes(hodId)) {
    selectedIds.value = selectedIds.value.filter((id) => id !== hodId);
  } else {
    selectedIds.value.push(hodId);
  }
};

const handleSelectAll = (ids) => {
  selectedIds.value = ids;
};

const handleSort = ({ field, direction }) => {
  currentSortField.value = field;
  currentSortDirection.value = direction;

  // Apply sorting to the data
  if (field && direction) {
    rows.value.sort((a, b) => {
      let aVal = a[field];
      let bVal = b[field];

      // Handle null/undefined values
      if (aVal == null) aVal = "";
      if (bVal == null) bVal = "";

      // Convert to strings for comparison
      aVal = String(aVal).toLowerCase();
      bVal = String(bVal).toLowerCase();

      if (direction === "asc") {
        return aVal.localeCompare(bVal);
      } else {
        return bVal.localeCompare(aVal);
      }
    });
  }
};

/** ------- Filtering / Searching ------- */
const filteredRows = computed(() => {
  let list = rows.value;

  const q = search.value.trim().toLowerCase();
  
  if (q) {
    list = list.filter((r) => {
      return (
        r.khmer_name?.toLowerCase().includes(q) ||
        r.latin_name?.toLowerCase().includes(q) ||
        r.full_name?.toLowerCase().includes(q) ||
        r.email?.toLowerCase().includes(q) ||
        r.phone?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q) ||
        r.position?.toLowerCase().includes(q) ||
        r.employee_id?.toLowerCase().includes(q)
      );
    });
  }

  // Apply all filters
  if (filters.value.academic_year !== "All")
    list = list.filter((r) => r.academic_year === filters.value.academic_year);
  if (filters.value.program !== "All")
    list = list.filter((r) => r.program === filters.value.program);
  if (filters.value.department !== "All")
    list = list.filter((r) => r.department === filters.value.department);
  if (filters.value.origin !== "All")
    list = list.filter((r) => r.origin === filters.value.origin);
  if (filters.value.gender !== "All") {
    list = list.filter((r) => {
      const gender = r.gender === "M" ? "Male" : r.gender === "F" ? "Female" : r.gender;
      return gender === filters.value.gender;
    });
  }

  return list;
});

/** ------- Pagination ------- */
const page = ref(1);
const pageSize = ref(25);

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  const result = filteredRows.value.slice(start, start + pageSize.value);
  
  return result;
});

watch([filteredRows, pageSize], () => {
  page.value = 1;
});

// Pagination event handlers
const handlePageChange = (paginationData) => {
  page.value = paginationData.currentPage;
  console.log("Page changed:", paginationData);
};

const handlePageSizeChange = (paginationData) => {
  pageSize.value = paginationData.pageSize;
  page.value = 1; // Reset to first page
  console.log("Page size changed:", paginationData);
};

/** ------- Actions ------- */
function view(row) {
  openView(row);
}

function edit(row) {
  openEdit(row);
}

const remove = async (row) => {
  try {
    console.log("Deleting HOD:", row.id);
    const result = await HODCRUD.deleteHOD(row.id);
    if (result.success) {
      showNotification('HOD deleted successfully', 'success');
      await loadHODs(); // Reload the data
    } else {
      console.error("Failed to delete HOD:", result.message);
      showNotification(result.message || 'Failed to delete HOD', 'error');
    }
  } catch (error) {
    console.error("Error deleting HOD:", error);
    showNotification('Error deleting HOD', 'error');
  }
};

function exportCsv() {
  const header = [
    "ID",
    "Khmer Name",
    "Latin Name",
    "Email",
    "Phone",
    "Department",
    "Position",
    "Program",
    "Origin",
    "Gender",
    "Status",
    "Experience Years",
    "Hire Date",
  ];
  const body = filteredRows.value.map((r) => [
    r.id,
    r.khmer_name,
    r.latin_name,
    r.email,
    r.phone,
    r.department,
    r.position,
    r.program,
    r.origin,
    r.gender,
    r.status,
    r.experience_years,
    r.hire_date || r.appointment_date,
  ]);
  const csv = [header, ...body]
    .map((row) => row.map((cell) => `"${cell || ""}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hods.csv";
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<style scoped>
@media (max-width: 768px) {
  table {
    font-size: 0.875rem;
  }
  
  .overflow-x-auto {
    -webkit-overflow-scrolling: touch;
  }
}
</style>