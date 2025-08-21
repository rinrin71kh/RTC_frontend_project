<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Header -->
    <div
      class="flex flex-col md:flex-row md:items-center md:justify-between px-5"
    >
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Subject Management</h1>
        <p class="text-gray-600 mt-1">
          Manage academic subjects and course curriculum
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-3 mt-4 md:mt-0">
        <button
          @click="openAddModal"
          class="inline-flex items-center gap-2 rounded-lg bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5 transition-colors"
        >
          <Plus class="w-4 h-4" />
          Add Subject
        </button>

        <button
          @click="exportData"
          class="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 transition-colors"
        >
          <Download class="w-4 h-4" />
          Export
        </button>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="flex flex-col md:flex-row md:items-center gap-4 px-5">
      <div class="relative max-w-md w-full">
        <input
          v-model="search"
          type="text"
          placeholder="Search subjects..."
          class="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4"
        />
      </div>

      <!-- Department Filter -->
      <div class="relative">
        <select
          v-model="selectedDepartment"
          class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
        >
          <option value="">All Departments</option>
          <option value="ITC">ITC</option>
          <option value="Business">Business</option>
          <option value="Arts">Arts</option>
          <option value="Engineering">Engineering</option>
        </select>
      </div>
    </div>

    <!-- Subjects Table -->
    <div
      class="mx-5 bg-white rounded-lg border border-gray-200 overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                <input
                  type="checkbox"
                  @change="selectAll"
                  class="rounded border-gray-300"
                />
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Subject Name
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Code
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Department
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Credits
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Semester
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Instructor
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="subject in filteredSubjects"
              :key="subject.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <input
                  type="checkbox"
                  :value="subject.id"
                  v-model="selectedIds"
                  class="rounded border-gray-300"
                />
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ subject.name }}
                </div>
                <div class="text-sm text-gray-500">
                  {{ subject.description }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ subject.code }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ subject.department }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ subject.credits }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ subject.semester }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ subject.instructor || "Not Assigned" }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="
                    subject.status === 'Active'
                      ? 'inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800'
                      : 'inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800'
                  "
                >
                  {{ subject.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center gap-2">
                  <button
                    @click="viewSubject(subject)"
                    class="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                    title="View"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="editSubject(subject)"
                    class="text-yellow-600 hover:text-yellow-900 p-1 rounded hover:bg-yellow-50"
                    title="Edit"
                  >
                    <Edit class="w-4 h-4" />
                  </button>
                  <button
                    @click="deleteSubject(subject)"
                    class="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Pagination -->
    <div class="flex items-center justify-between px-5">
      <div class="text-sm text-gray-700">
        Showing {{ (currentPage - 1) * pageSize + 1 }} to
        {{ Math.min(currentPage * pageSize, filteredSubjects.length) }} of
        {{ filteredSubjects.length }} subjects
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="currentPage--"
          :disabled="currentPage === 1"
          class="px-3 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span class="px-3 py-2 text-sm font-medium text-gray-700">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <button
          @click="currentPage++"
          :disabled="currentPage === totalPages"
          class="px-3 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { Plus, Download, Search, Eye, Edit, Trash2 } from "lucide-vue-next";

// State
const search = ref("");
const selectedDepartment = ref("");
const selectedIds = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);

// Sample data - replace with actual API calls
const subjects = ref([
  {
    id: 1,
    name: "Introduction to Programming",
    code: "CS101",
    description: "Basic programming concepts and fundamentals",
    department: "ITC",
    credits: 3,
    semester: 1,
    instructor: "Dr. John Smith",
    status: "Active",
  },
  {
    id: 2,
    name: "Database Management Systems",
    code: "CS201",
    description: "Database design and management principles",
    department: "ITC",
    credits: 4,
    semester: 3,
    instructor: "Prof. Sarah Johnson",
    status: "Active",
  },
  {
    id: 3,
    name: "Business Ethics",
    code: "BUS301",
    description: "Ethical considerations in business practices",
    department: "Business",
    credits: 2,
    semester: 5,
    instructor: "Dr. Michael Brown",
    status: "Active",
  },
  {
    id: 4,
    name: "Web Development",
    code: "CS301",
    description: "Modern web development technologies",
    department: "ITC",
    credits: 4,
    semester: 5,
    instructor: null,
    status: "Inactive",
  },
  {
    id: 5,
    name: "Art History",
    code: "ART201",
    description: "Survey of world art movements",
    department: "Arts",
    credits: 3,
    semester: 3,
    instructor: "Dr. Emily Davis",
    status: "Active",
  },
]);

// Computed
const filteredSubjects = computed(() => {
  let filtered = subjects.value;

  if (search.value.trim()) {
    const query = search.value.toLowerCase();
    filtered = filtered.filter(
      (subject) =>
        subject.name.toLowerCase().includes(query) ||
        subject.code.toLowerCase().includes(query) ||
        subject.department.toLowerCase().includes(query) ||
        (subject.instructor && subject.instructor.toLowerCase().includes(query))
    );
  }

  if (selectedDepartment.value) {
    filtered = filtered.filter(
      (subject) => subject.department === selectedDepartment.value
    );
  }

  return filtered;
});

const totalPages = computed(() => {
  return Math.ceil(filteredSubjects.value.length / pageSize.value);
});

// Methods
const openAddModal = () => {
  console.log("Open add subject modal");
  // TODO: Implement add subject modal
};

const viewSubject = (subject) => {
  console.log("View subject:", subject);
  // TODO: Implement view subject modal
};

const editSubject = (subject) => {
  console.log("Edit subject:", subject);
  // TODO: Implement edit subject modal
};

const deleteSubject = (subject) => {
  if (confirm(`Are you sure you want to delete the ${subject.name} subject?`)) {
    subjects.value = subjects.value.filter((s) => s.id !== subject.id);
    console.log("Deleted subject:", subject);
  }
};

const selectAll = (event) => {
  if (event.target.checked) {
    selectedIds.value = filteredSubjects.value.map((subject) => subject.id);
  } else {
    selectedIds.value = [];
  }
};

const exportData = () => {
  console.log("Export subjects data");
  // TODO: Implement export functionality
};

onMounted(() => {
  // Load subjects data
  console.log("Subject Management loaded");
});
</script>
