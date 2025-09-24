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
          placeholder="Search"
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
          {{ selectedIds.length }} teacher{{ selectedIds.length > 1 ? 's' : '' }} selected
        </div>

        <div class="flex gap-3">
          <!--Add teacher-->
          <button
            @click="openAdd"
            class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 hover:bg-blue-700 transition"
          >
            <Plus class="w-4 h-4" />
            Add Teacher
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
    <TeacherFilterRole
      @update:filters="handleFiltersUpdate"
      @clear-filters="handleClearFilters"
    />

    <!-- Teacher Table -->
    <TeacherTable
      :teachers="pagedRows"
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
      item-label="teachers"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    />

    <!-- Add Teacher Modal -->
    <AddTeacherModal
      :showAdd="showAddModal"
      @close="closeAddModal"
      @save="handleAddSave"
    />

    <!-- Edit Teacher Modal -->
    <EditTeacherModal
      v-model="showEditModal"
      :teacher="selectedTeacher"
      :departments="[
        'ITC',
        'Business',
        'Arts',
        'Engineering',
        'Health Sciences',
      ]"
      :positions="[
        'Lecturer',
        'Assistant Professor',
        'Associate Professor',
        'Professor',
        'Instructor',
      ]"
      @save="handleEditSave"
    />

    <!-- View Teacher Modal -->
    <ViewTeacherModal v-model="showViewModal" :teacher="viewTeacher" />
  </div>
</template>

<script setup>
import { Download, Plus, Search } from "lucide-vue-next";
import { ref, computed, watch, onMounted } from "vue";
import AddTeacherModal from "@/components/admins/TeacherManagement/AddTeacherModal.vue";
import EditTeacherModal from "@/components/admins/TeacherManagement/EditTeacherModal.vue";
import ViewTeacherModal from "@/components/admins/TeacherManagement/ViewTeacherModal.vue";
import TeacherFilterRole from "@/components/admins/TeacherManagement/TeacherFilterRole.vue";
import TeacherTable from "@/components/admins/TeacherManagement/TeacherTable.vue";
import Pagination from "@/components/features/Pagination.vue";
import { TeacherCRUD } from "@/stores/apis/TeacherCRUD.js";

/** ------- Load teacher data from API ------- */
const rows = ref([]);
const loading = ref(false);

// Clear any potential localStorage issues
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('teachers');
    sessionStorage.removeItem('teachers');
  } catch (e) {
    console.warn('Could not clear storage:', e);
  }
}

onMounted(async () => {
  await loadTeachers();
});

const loadTeachers = async () => {
  loading.value = true;
  try {
    console.log("🔍 Attempting to load teachers...");
    const result = await TeacherCRUD.getAllTeachers();
    console.log("📊 Teacher API result:", result);
    if (result.success) {
      rows.value = result.data;
      console.log("✅ Teachers loaded successfully:", result.data.length, "teachers");
    } else {
      console.error("❌ Failed to load teachers:", result.error);
    }
  } catch (error) {
    console.error("💥 Error loading teachers:", error);
  } finally {
    loading.value = false;
  }
};

/** ------- Search + Filters ------- */
const search = ref("");

// Add Teacher Modal state
const showAddModal = ref(false);

// Edit Teacher Modal state
const showEditModal = ref(false);
const selectedTeacher = ref(null);

// View Teacher Modal state
const showViewModal = ref(false);
const viewTeacher = ref(null);

const openAdd = () => {
  showAddModal.value = true;
};

const closeAddModal = () => {
  showAddModal.value = false;
};

const handleAddSave = async (teacherData) => {
  try {
    const result = await TeacherCRUD.createTeacher(teacherData);
    if (result.success) {
      console.log("Teacher created successfully");
      // Reload teachers from server
      await loadTeachers();
    } else {
      console.error("Failed to create teacher:", result.error);
    }
  } catch (error) {
    console.error("Error creating teacher:", error);
  }
  closeAddModal();
};

const openEdit = (teacher) => {
  selectedTeacher.value = teacher;
  showEditModal.value = true;
};

const closeEditModal = () => {
  showEditModal.value = false;
  selectedTeacher.value = null;
};

const handleEditSave = async (updatedTeacher) => {
  try {
    const result = await TeacherCRUD.updateTeacher(
      updatedTeacher.id,
      updatedTeacher
    );
    if (result.success) {
      console.log("Teacher updated successfully");
      // Reload teachers from server
      await loadTeachers();
    } else {
      console.error("Failed to update teacher:", result.error);
    }
  } catch (error) {
    console.error("Error updating teacher:", error);
  }
  closeEditModal();
};

const openView = (teacher) => {
  // Create teacher data for the view modal
  const teacherWithDetails = {
    ...teacher,
    photo_url: teacher.photo_url || "",
    hire_date: teacher.hire_date || new Date().toISOString().split("T")[0],
    experience_years: teacher.experience_years || 0,
    qualifications: teacher.qualifications || [],
    courses_taught: teacher.courses_taught || [],
  };

  viewTeacher.value = teacherWithDetails;
  showViewModal.value = true;
};

const closeViewModal = () => {
  showViewModal.value = false;
  viewTeacher.value = null;
};

// Filter handling
const filters = ref({
  academic_year: "All",
  program: "All",
  department: "All",
  origin: "All",
  gender: "All",
  grade: "All",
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
  { key: "id_card", label: "ID", visible: true, sortable: true },
  { key: "khmer_name", label: "Khmer Name", visible: true, sortable: true },  
  { key: "latin_name", label: "Latin Name", visible: true, sortable: true },
  { key: "email", label: "Email", visible: true, sortable: true },
  { key: "phone_number", label: "Phone", visible: true, sortable: false },
  { key: "department", label: "Department", visible: true, sortable: true },
  { key: "section", label: "Section", visible: true, sortable: true },
]);

// Sorting state
const currentSortField = ref("");
const currentSortDirection = ref("asc");

// Table event handlers
const handleRowSelect = (teacherId) => {
  if (selectedIds.value.includes(teacherId)) {
    selectedIds.value = selectedIds.value.filter((id) => id !== teacherId);
  } else {
    selectedIds.value.push(teacherId);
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

      // Handle different data types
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
      // Safe property access with fallback to empty string
      const searchFields = [
        r.id_card || r.id || '',
        r.name || '',          // Main name field
        r.khmer_name || '',     // Khmer name
        r.latin_name || '',    // Latin name
        r.email || '',         // Email
        r.phone_number || '',  // Phone number
        r.department || '',    // Department 
        r.section || ''        // Section
      ];
      
      return searchFields.some(field => 
        field.toString().toLowerCase().includes(q)
      );
    });
  }

  // Apply available filters (remove filters for fields not provided by backend)
  if (filters.value.academic_year !== "All")
    list = list.filter((r) => r.academic_year === filters.value.academic_year);
  if (filters.value.department !== "All")
    list = list.filter((r) => r.department === filters.value.department);
  if (filters.value.gender !== "All")
    list = list.filter((r) => r.gender === filters.value.gender);
  // Note: program, origin, grade filters disabled until backend provides these fields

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
    const result = await TeacherCRUD.deleteTeacher(row.id);
    if (result.success) {
      console.log("Teacher deleted successfully");
      // Reload teachers from server
      await loadTeachers();
    } else {
      console.error("Failed to delete teacher:", result.error);
    }
  } catch (error) {
    console.error("Error deleting teacher:", error);
  }
};

function exportCsv() {
  const header = [
    "ID Card",
    "Khmer Name",
    "Latin Name", 
    "Email",
    "Phone",
    "Department",
    "Section",
    "Status"
  ];
  const body = filteredRows.value.map((r) => [
    r.id_card || r.id,
    r.khmer_name || '',
    r.latin_name || '',
    r.email,
    r.phone_number || 'N/A',
    r.department,
    r.section || '',
    r.status || 'Active'
  ]);
  const csv = [header, ...body]
    .map((r) => r.map((x) => `"${String(x).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "teachers.csv";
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
