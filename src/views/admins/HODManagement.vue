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
        <!-- Selected count indicator -->
        <div v-if="selectedIds.length > 0" class="text-sm text-gray-600 font-medium">
          {{ selectedIds.length }} HOD{{ selectedIds.length > 1 ? 's' : '' }} selected
        </div>

        <div class="flex gap-3">
          <!--Add HOD-->
          <button
            @click="openAdd"
            class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 hover:bg-blue-700 transition"
          >
            <Plus class="w-4 h-4" />
            Add HOD
          </button>

          <!-- Export -->
          <button
            @click="exportCsv"
            class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white text-gray-700 px-4 py-2.5 hover:bg-gray-50 transition"
          >
            <Download class="w-4 h-4" />
            Export
          </button>
        </div>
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
      :selected-ids="selectedIds"
      :sort-field="currentSortField"
      :sort-direction="currentSortDirection"
      :columns="tableColumns"
      :loading="loading"
      :show-selection="true"
      @view="view"
      @edit="edit"
      @delete="remove"
      @select="handleRowSelect"
      @selectAll="handleSelectAll"
      @sort="handleSort"
    />

    <!-- Pagination -->
    <Pagination
      v-model:current-page="page"
      v-model:page-size="pageSize"
      :total-items="filteredRows.length"
      :page-size-options="[10, 25, 50, 100]"
      item-label="HODs"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    />

    <!-- Add HOD Modal -->
    <AddHODModal
      :showAdd="showAddModal"
      @close="closeAddModal"
      @save="handleAddSave"
    />

    <!-- Edit HOD Modal -->
    <EditHODModal
      v-model="showEditModal"
      :hod="selectedHOD"
      :departments="[
        'ITC',
        'Business',
        'Arts',
        'Engineering',
        'Health Sciences',
      ]"
      :positions="[
        'Head of Department',
        'Associate Head',
        'Acting Head',
        'Deputy Head',
      ]"
      @save="handleEditSave"
    />

    <!-- View HOD Modal -->
    <ViewHODModal v-model="showViewModal" :hod="viewHOD" />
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
// import { HODCRUD } from "@/stores/apis/HODCRUD.js";

/** ------- Load HOD data from API ------- */
const rows = ref([]);
const loading = ref(false);

// Sample HOD data for demonstration
const sampleHODs = [
  {
    id: 1,
    full_name: "Dr. ស៊ុន សុខា",
    latin_name: "Dr. Sun Sokha",
    email: "sun.sokha@rtc.edu.kh",
    phone: "012345678",
    program: "Bachelor",
    department: "ITC",
    position: "Head of Department",
    origin: "Phnom Penh",
    gender: "Male",
    experience_years: 15,
    appointment_date: "2020-01-15",
    status: "Active"
  },
  {
    id: 2,
    full_name: "Dr. លី ម៉ាលី",
    latin_name: "Dr. Lee Mali",
    email: "lee.mali@rtc.edu.kh",
    phone: "012987654",
    program: "Master",
    department: "Business",
    position: "Head of Department",
    origin: "Siem Reap",
    gender: "Female",
    experience_years: 12,
    appointment_date: "2021-03-01",
    status: "Active"
  },
  {
    id: 3,
    full_name: "Mr. ច័ន្ទ ពុទ្ធី",
    latin_name: "Mr. Chan Puthi",
    email: "chan.puthi@rtc.edu.kh",
    phone: "012555666",
    program: "Associate",
    department: "Engineering",
    position: "Acting Head",
    origin: "Battambang",
    gender: "Male",
    experience_years: 8,
    appointment_date: "2022-06-15",
    status: "Active"
  },
];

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
    console.log("🔍 Attempting to load HODs...");
    // Temporarily use sample data
    rows.value = sampleHODs;
    console.log("✅ HODs loaded successfully:", rows.value.length, "HODs");
    
    // TODO: Implement actual API call when HODCRUD is ready
    // const result = await HODCRUD.getAllHODs();
    // if (result.success) {
    //   rows.value = result.data;
    // }
  } catch (error) {
    console.error("💥 Error loading HODs:", error);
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
    // TODO: Implement actual API call
    console.log("HOD created successfully", hodData);
    // Add to local data temporarily
    const newHOD = {
      ...hodData,
      id: Math.max(...rows.value.map(h => h.id)) + 1,
      status: "Active"
    };
    rows.value.push(newHOD);
    
    // const result = await HODCRUD.createHOD(hodData);
    // if (result.success) {
    //   await loadHODs();
    // }
  } catch (error) {
    console.error("Error creating HOD:", error);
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
    console.log("HOD updated successfully", updatedHOD);
    // Update local data temporarily
    const index = rows.value.findIndex(h => h.id === updatedHOD.id);
    if (index !== -1) {
      rows.value[index] = updatedHOD;
    }
    
    // TODO: Implement actual API call
    // const result = await HODCRUD.updateHOD(updatedHOD.id, updatedHOD);
    // if (result.success) {
    //   await loadHODs();
    // }
  } catch (error) {
    console.error("Error updating HOD:", error);
  }
  closeEditModal();
};

const openView = (hod) => {
  const hodWithDetails = {
    ...hod,
    photo_url: hod.photo_url || "",
    appointment_date: hod.appointment_date || new Date().toISOString().split("T")[0],
    experience_years: hod.experience_years || 0,
    qualifications: hod.qualifications || [],
    responsibilities: hod.responsibilities || [],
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
};

/** ------- Selection ------- */
const selectedIds = ref([]);

// Table configuration
const tableColumns = ref([
  { key: "id", label: "ID", visible: true, sortable: true },
  { key: "full_name", label: "Khmer Fullname", visible: true, sortable: true },
  { key: "latin_name", label: "Latin Fullname", visible: true, sortable: true },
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

  if (field && direction) {
    rows.value.sort((a, b) => {
      let aVal = a[field];
      let bVal = b[field];

      if (typeof aVal === "string") {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return direction === "asc" ? -1 : 1;
      if (aVal > bVal) return direction === "asc" ? 1 : -1;
      return 0;
    });
  }
};

/** ------- Filtering / Searching ------- */
const filteredRows = computed(() => {
  let list = rows.value;

  const q = search.value.trim().toLowerCase();
  
  if (q) {
    list = list.filter((r) => {
      const searchFields = [
        r.id || '',
        r.full_name || '',
        r.latin_name || '',
        r.email || '',
        r.department || '',
        r.position || '',
        r.status || ''
      ];
      
      return searchFields.some(field => 
        String(field).toLowerCase().includes(q)
      );
    });
  }

  // Apply all filters
  if (filters.value.program !== "All")
    list = list.filter((r) => r.program === filters.value.program);
  if (filters.value.department !== "All")
    list = list.filter((r) => r.department === filters.value.department);
  if (filters.value.origin !== "All")
    list = list.filter((r) => r.origin === filters.value.origin);
  if (filters.value.gender !== "All")
    list = list.filter((r) => r.gender === filters.value.gender);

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
  console.log("Page changed:", paginationData);
};

const handlePageSizeChange = (paginationData) => {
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
    console.log("HOD deleted successfully", row.id);
    // Remove from local data temporarily
    rows.value = rows.value.filter(h => h.id !== row.id);
    
    // TODO: Implement actual API call
    // const result = await HODCRUD.deleteHOD(row.id);
    // if (result.success) {
    //   await loadHODs();
    // }
  } catch (error) {
    console.error("Error deleting HOD:", error);
  }
};

function exportCsv() {
  const header = [
    "ID",
    "Khmer Fullname",
    "Latin Fullname",
    "Email",
    "Phone",
    "Department",
    "Position",
    "Status",
  ];
  const body = filteredRows.value.map((r) => [
    r.id,
    r.full_name,
    r.latin_name,
    r.email,
    r.phone,
    r.department,
    r.position,
    r.status,
  ]);
  const csv = [header, ...body]
    .map((r) => r.map((x) => `"${String(x).replaceAll('"', '""')}"`).join(","))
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
    font-size: 12px;
  }
}
</style>