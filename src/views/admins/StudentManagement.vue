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
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.5"
              d="M21 21l-4.35-4.35M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"
            />
          </svg>
        </span>
      </div>

      <!-- Button -->
      <div class="flex gap-3">
        <button
          @click="openAdd"
          class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-[#235AA6] text-white px-4 py-2.5 transition"
        >
          <Plus />
          Add Student
        </button>

        <!-- Export -->
        <button
          @click="exportCsv"
          class="self-start md:self-auto inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 transition"
        >
          <Download />
          Export
        </button>
      </div>
    </div>

    <!-- Filters -->
    <StudentFilterRole
      :filter-defs="filterDefs"
      @update:filters="handleFiltersUpdate"
      @clear-filters="handleClearFilters"
    />

    <!-- Student Table -->
    <StudentTable
      :students="pagedRows"
      :selected-ids="selectedIds"
      :sort-field="currentSortField"
      :sort-direction="currentSortDirection"
      :columns="tableColumns"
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
      item-label="students"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    />

    <!-- Add Student Modal -->
    <AddStudentModal
      :showAdd="showAddModal"
      :rows="rows"
      :filterDefs="filterDefs"
      @close="closeAddModal"
    />

    <!-- Edit Student Modal -->
    <EditStudentModal
      v-model="showEditModal"
      :student="selectedStudent"
      :academic-years="['2022-2023', '2023-2024', '2024-2025']"
      :promotion-options="['Promoted', 'Repeat']"
      :degree-options="['Bachelor', 'Associate', 'Master']"
      :departments="['ITC', 'Business', 'Arts']"
      :branches="['Battambang', 'Phnom Penh']"
      @save="handleEditSave"
      @promote="handlePromoteStudent"
    />

    <!-- View Student Modal -->
    <ViewStudentModal v-model="showViewModal" :student="viewStudent" />
  </div>
</template>

<script setup>
import { Download, Plus } from "lucide-vue-next";
import { ref, computed, watch } from "vue";
import AddStudentModal from "@/components/admins/AddStudentModal.vue";
import EditStudentModal from "@/components/admins/EditStudentModal.vue";
import ViewStudentModal from "@/components/admins/ViewStudentModal.vue";
import StudentFilterRole from "@/components/admins/StudentFilterRole.vue";
import StudentTable from "@/components/admins/StudentTable.vue";
import Pagination from "@/components/features/Pagination.vue";

/** ------- Fake data (replace with API) ------- */
const rows = ref(
  Array.from({ length: 53 }).map((_, i) => ({
    id: String(109833 + i),
    idCard: `ID${String(109833 + i).slice(-4)}`,
    fullname: "Piseth",
    firstname: "Aba",
    lastname: "ABA",
    nameKh: "បិសាច",
    nameLatin: "Piseth Aba",
    dob: new Date(
      2023,
      Math.floor(Math.random() * 12),
      1 + Math.floor(Math.random() * 28)
    ).toLocaleDateString(),
    pob: "Battambang",
    gender: Math.random() > 0.5 ? "M" : "F",
    department: "ITC",
    section: ["RTC", "RTA", "RTB"][Math.floor(Math.random() * 3)],
    gradeCount: 1,
    grade: ["A", "B", "C"][Math.floor(Math.random() * 3)],
    origin: "Local",
    phone: "+855 12 345 678",
    email: "student@example.com",
    currentAddress: "123 Street, Battambang",
    permanentAddress: "456 Village, Battambang Province",
    fatherName: "Father Name",
    fatherPhone: "+855 12 111 111",
    motherName: "Mother Name",
    motherPhone: "+855 12 222 222",
    guardian: "Guardian Name",
    highSchool: "Battambang High School",
    academicYear: "2024-2025",
    promotion: "Promoted",
    degree: "Bachelor",
    option: "Software Engineering",
    group: "Group A",
    history: "Good student",
    scholarships: "Merit Scholarship",
    branch: "Battambang",
    bio: "A dedicated student",
    isRadie: false,
    active: true,
    photoUrl: "",
  }))
);

/** ------- Search + Filters ------- */
const search = ref("");

// Add Student Modal state
const showAddModal = ref(false);

// Edit Student Modal state
const showEditModal = ref(false);
const selectedStudent = ref(null);

// View Student Modal state
const showViewModal = ref(false);
const viewStudent = ref(null);

const openAdd = () => {
  showAddModal.value = true;
};

const closeAddModal = () => {
  showAddModal.value = false;
};

const openEdit = (student) => {
  selectedStudent.value = student;
  showEditModal.value = true;
};

const closeEditModal = () => {
  showEditModal.value = false;
  selectedStudent.value = null;
};

const handleEditSave = (updatedStudent) => {
  // Find and update the student in the rows array
  const index = rows.value.findIndex((s) => s.id === updatedStudent.id);
  if (index !== -1) {
    rows.value[index] = { ...rows.value[index], ...updatedStudent };
  }
  closeEditModal();
};

const handlePromoteStudent = (promotionData) => {
  // Handle student promotion logic here
  console.log("Promoting student:", promotionData);
  closeEditModal();
};

const openView = (student) => {
  // Create academic history data for the view modal
  const studentWithHistory = {
    ...student,
    address:
      student.currentAddress ||
      student.permanentAddress ||
      "No address provided",
    subDepartment: student.section || "N/A",
    photoUrl: student.photoUrl || "",
    academicHistory: {
      "2022-2023": {
        gpaYear: 3.5,
        sem1: [
          { subject: "Mathematics", credit: 3, absence: 2, score: 85 },
          { subject: "Physics", credit: 4, absence: 1, score: 90 },
          { subject: "Chemistry", credit: 3, absence: 0, score: 88 },
        ],
        sem2: [
          { subject: "English", credit: 2, absence: 1, score: 92 },
          { subject: "Programming", credit: 4, absence: 0, score: 95 },
          { subject: "Database", credit: 3, absence: 1, score: 87 },
        ],
      },
      "2023-2024": {
        gpaYear: 3.7,
        sem1: [
          { subject: "Advanced Math", credit: 3, absence: 1, score: 88 },
          { subject: "Data Structures", credit: 4, absence: 0, score: 93 },
          { subject: "Networks", credit: 3, absence: 2, score: 85 },
        ],
        sem2: [
          { subject: "Web Development", credit: 4, absence: 0, score: 96 },
          { subject: "Software Engineering", credit: 3, absence: 1, score: 89 },
          { subject: "Mobile Development", credit: 3, absence: 0, score: 91 },
        ],
      },
    },
  };

  viewStudent.value = studentWithHistory;
  showViewModal.value = true;
};

const closeViewModal = () => {
  showViewModal.value = false;
  viewStudent.value = null;
};

// Filter handling
const filters = ref({
  academicYear: "2024-2025",
  department: "All",
  section: "All",
  origin: "All",
  gender: "All",
  grade: "All",
  promotion: "All",
  shift: "All",
  scoreRange: "All",
  passfail: "All",
});

const handleFiltersUpdate = (newFilters) => {
  filters.value = { ...newFilters };
};

const handleClearFilters = () => {
  search.value = "";
};

// 1) Define filterDefs first
const filterDefs = [
  {
    key: "academicYear",
    label: "Academic Year",
    options: ["All", "2022-2023", "2023-2024", "2024-2025"],
  },
  {
    key: "department",
    label: "Department",
    options: ["All", "ITC", "Business", "Arts"],
  },
  { key: "section", label: "Section", options: ["All", "RTC", "RTA", "RTB"] },
  {
    key: "origin",
    label: "Origin",
    options: ["All", "Local", "International"],
  },
  { key: "gender", label: "Gender", options: ["All", "M", "F"] },
  { key: "grade", label: "Grade", options: ["All", "A", "B", "C", "D", "F"] },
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
    key: "scoreRange",
    label: "Score Range",
    options: ["All", "90-100", "80-89", "70-79", "<70"],
  },
  { key: "passfail", label: "Pass/Fail", options: ["All", "Pass", "Fail"] },
];

/** ------- Selection ------- */
const selectedIds = ref([]);

// Table configuration
const tableColumns = ref([
  { key: "id", label: "ID", visible: true, sortable: true },
  { key: "fullname", label: "Khmer Fullname", visible: true, sortable: true },
  { key: "name", label: "Latin Fullname", visible: true, sortable: true },
  { key: "dob", label: "Date of Birth", visible: true, sortable: true },
  { key: "gender", label: "Gender", visible: true, sortable: false },
  { key: "department", label: "Department", visible: true, sortable: true },
  { key: "section", label: "Section", visible: true, sortable: true },
  { key: "grade", label: "Grade", visible: true, sortable: true },
]);

// Sorting state
const currentSortField = ref("");
const currentSortDirection = ref("asc");

// Table event handlers
const handleRowSelect = (studentId) => {
  if (selectedIds.value.includes(studentId)) {
    selectedIds.value = selectedIds.value.filter((id) => id !== studentId);
  } else {
    selectedIds.value.push(studentId);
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
    list = list.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.fullname.toLowerCase().includes(q) ||
        r.firstname.toLowerCase().includes(q) ||
        r.lastname.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
    );
  }

  if (filters.value.section !== "All")
    list = list.filter((r) => r.section === filters.value.section);
  if (filters.value.gender !== "All")
    list = list.filter((r) => r.gender === filters.value.gender);
  if (filters.value.grade !== "All")
    list = list.filter((r) => r.grade === filters.value.grade);

  return list;
});

/** ------- Pagination ------- */
const page = ref(1);
const pageSize = ref(25);

const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return filteredRows.value.slice(start, start + pageSize.value);
});

watch([filteredRows, pageSize], () => {
  page.value = 1;
});

// Pagination event handlers
const handlePageChange = (paginationData) => {
  // The page is already updated via v-model, but we can add additional logic here if needed
  console.log("Page changed:", paginationData);
};

const handlePageSizeChange = (paginationData) => {
  // The pageSize is already updated via v-model, but we can add additional logic here if needed
  console.log("Page size changed:", paginationData);
};

/** ------- Actions ------- */
function view(row) {
  openView(row);
}
function edit(row) {
  openEdit(row);
}
function remove(row) {
  rows.value = rows.value.filter((r) => r.id !== row.id);
}
function exportCsv() {
  const header = [
    "ID",
    "Khmer Fullname",
    "Latin Fullname",
    "DOB",
    "Gender",
    "Department",
    "Section",
    "Grade Count",
    "Grade",
  ];
  const body = filteredRows.value.map((r) => [
    r.id,
    r.fullname,
    `${r.lastname} ${r.firstname}`,
    r.dob,
    r.gender,
    r.department,
    r.section,
    r.gradeCount,
    r.grade,
  ]);
  const csv = [header, ...body]
    .map((r) => r.map((x) => `"${String(x).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "students.csv";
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
