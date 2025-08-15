<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Header -->
    <div
      class="flex flex-col md:flex-row md:items-center md:justify-between px-5"
    >
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Group Management</h1>
        <p class="text-gray-600 mt-1">
          Manage student groups and class sections
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-3 mt-4 md:mt-0">
        <button
          @click="openAddModal"
          class="inline-flex items-center gap-2 rounded-lg bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5 transition-colors"
        >
          <Plus class="w-4 h-4" />
          Add Group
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
          placeholder="Search groups..."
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

      <!-- Academic Year Filter -->
      <div class="relative">
        <select
          v-model="selectedAcademicYear"
          class="rounded-lg border border-gray-300 px-3 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
        >
          <option value="">All Years</option>
          <option value="2024-2025">2024-2025</option>
          <option value="2023-2024">2023-2024</option>
          <option value="2022-2023">2022-2023</option>
        </select>
      </div>
    </div>

    <!-- Groups Table -->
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
                Group Name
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
                Academic Year
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Students
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Capacity
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Class Representative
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
              v-for="group in filteredGroups"
              :key="group.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <input
                  type="checkbox"
                  :value="group.id"
                  v-model="selectedIds"
                  class="rounded border-gray-300"
                />
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ group.name }}
                </div>
                <div class="text-sm text-gray-500">{{ group.description }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ group.code }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ group.department }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ group.academic_year }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <span class="font-medium">{{ group.current_students }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ group.max_capacity }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ group.class_representative || "Not Selected" }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="
                    group.status === 'Active'
                      ? 'inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800'
                      : 'inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800'
                  "
                >
                  {{ group.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center gap-2">
                  <button
                    @click="viewGroup(group)"
                    class="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                    title="View"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="editGroup(group)"
                    class="text-yellow-600 hover:text-yellow-900 p-1 rounded hover:bg-yellow-50"
                    title="Edit"
                  >
                    <Edit class="w-4 h-4" />
                  </button>
                  <button
                    @click="manageStudents(group)"
                    class="text-purple-600 hover:text-purple-900 p-1 rounded hover:bg-purple-50"
                    title="Manage Students"
                  >
                    <Users class="w-4 h-4" />
                  </button>
                  <button
                    @click="deleteGroup(group)"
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
        {{ Math.min(currentPage * pageSize, filteredGroups.length) }} of
        {{ filteredGroups.length }} groups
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
import {
  Plus,
  Download,
  Search,
  Eye,
  Edit,
  Trash2,
  Users,
} from "lucide-vue-next";

// State
const search = ref("");
const selectedDepartment = ref("");
const selectedAcademicYear = ref("");
const selectedIds = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);

// Sample data - replace with actual API calls
const groups = ref([
  {
    id: 1,
    name: "ITC Year 1 Group A",
    code: "ITC1A",
    description: "First year Information Technology students - Group A",
    department: "ITC",
    academic_year: "2024-2025",
    current_students: 28,
    max_capacity: 35,
    class_representative: "Sophea Chan",
    status: "Active",
  },
  {
    id: 2,
    name: "ITC Year 1 Group B",
    code: "ITC1B",
    description: "First year Information Technology students - Group B",
    department: "ITC",
    academic_year: "2024-2025",
    current_students: 32,
    max_capacity: 35,
    class_representative: "Dara Kim",
    status: "Active",
  },
  {
    id: 3,
    name: "Business Year 2",
    code: "BUS2A",
    description: "Second year Business Administration students",
    department: "Business",
    academic_year: "2023-2024",
    current_students: 25,
    max_capacity: 30,
    class_representative: "Sokha Lim",
    status: "Active",
  },
  {
    id: 4,
    name: "Arts Year 3",
    code: "ART3A",
    description: "Third year Arts and Humanities students",
    department: "Arts",
    academic_year: "2022-2023",
    current_students: 18,
    max_capacity: 25,
    class_representative: null,
    status: "Active",
  },
  {
    id: 5,
    name: "Engineering Test Group",
    code: "ENG1T",
    description: "Test group for Engineering department",
    department: "Engineering",
    academic_year: "2024-2025",
    current_students: 0,
    max_capacity: 30,
    class_representative: null,
    status: "Inactive",
  },
]);

// Computed
const filteredGroups = computed(() => {
  let filtered = groups.value;

  if (search.value.trim()) {
    const query = search.value.toLowerCase();
    filtered = filtered.filter(
      (group) =>
        group.name.toLowerCase().includes(query) ||
        group.code.toLowerCase().includes(query) ||
        group.department.toLowerCase().includes(query) ||
        (group.class_representative &&
          group.class_representative.toLowerCase().includes(query))
    );
  }

  if (selectedDepartment.value) {
    filtered = filtered.filter(
      (group) => group.department === selectedDepartment.value
    );
  }

  if (selectedAcademicYear.value) {
    filtered = filtered.filter(
      (group) => group.academic_year === selectedAcademicYear.value
    );
  }

  return filtered;
});

const totalPages = computed(() => {
  return Math.ceil(filteredGroups.value.length / pageSize.value);
});

// Methods
const openAddModal = () => {
  console.log("Open add group modal");
  // TODO: Implement add group modal
};

const viewGroup = (group) => {
  console.log("View group:", group);
  // TODO: Implement view group modal with student list
};

const editGroup = (group) => {
  console.log("Edit group:", group);
  // TODO: Implement edit group modal
};

const manageStudents = (group) => {
  console.log("Manage students for group:", group);
  // TODO: Implement student management modal for the group
};

const deleteGroup = (group) => {
  if (confirm(`Are you sure you want to delete the ${group.name} group?`)) {
    groups.value = groups.value.filter((g) => g.id !== group.id);
    console.log("Deleted group:", group);
  }
};

const selectAll = (event) => {
  if (event.target.checked) {
    selectedIds.value = filteredGroups.value.map((group) => group.id);
  } else {
    selectedIds.value = [];
  }
};

const exportData = () => {
  console.log("Export groups data");
  // TODO: Implement export functionality
};

onMounted(() => {
  // Load groups data
  console.log("Group Management loaded");
});
</script>
