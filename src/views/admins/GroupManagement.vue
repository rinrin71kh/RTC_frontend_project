<template>
  <div class="flex flex-col gap-4 py-5">
    
    <!-- Search and Filters -->
    <div class="flex flex-col gap-4 px-5">
      <!-- Search Bar -->
      <div class="relative max-w-md w-full">
        <input
          v-model="search"
          type="text"
          placeholder="Search"
          class="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Search
          class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4"
        />
      </div>

      <!-- Filter Pills -->
      <div class="flex flex-wrap items-center gap-3">
        <!-- Academic Year Filter -->
        <div class="relative">
          <button
            type="button"
            class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50"
            @click="toggleDropdown('academic_year')"
          >
            <span class="text-sm font-medium">
              {{ selectedAcademicYear || 'Academic Year' }}
            </span>
            <ChevronDown 
              class="w-4 h-4 transition-transform duration-200" 
              :class="{ 'rotate-180': activeDropdown === 'academic_year' }" 
            />
          </button>
          
          <div
            v-if="activeDropdown === 'academic_year'"
            class="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
          >
            <ul class="py-1 max-h-60 overflow-auto">
              <li>
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('academic_year', '')"
                >
                  All Years
                </button>
              </li>
              <li v-for="year in academicYears" :key="year">
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('academic_year', year)"
                >
                  {{ year }}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- Department Filter -->
        <div class="relative">
          <button
            type="button"
            class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50"
            @click="toggleDropdown('department')"
          >
            <span class="text-sm font-medium">
              {{ selectedDepartment || 'Department' }}
            </span>
            <ChevronDown 
              class="w-4 h-4 transition-transform duration-200" 
              :class="{ 'rotate-180': activeDropdown === 'department' }" 
            />
          </button>
          
          <div
            v-if="activeDropdown === 'department'"
            class="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
          >
            <ul class="py-1 max-h-60 overflow-auto">
              <li>
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('department', '')"
                >
                  All Departments
                </button>
              </li>
              <li v-for="dept in departments" :key="dept">
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('department', dept)"
                >
                  {{ dept }}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- Section Filter -->
        <div class="relative">
          <button
            type="button"
            class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50"
            @click="toggleDropdown('section')"
          >
            <span class="text-sm font-medium">
              {{ selectedSection || 'Section' }}
            </span>
            <ChevronDown 
              class="w-4 h-4 transition-transform duration-200" 
              :class="{ 'rotate-180': activeDropdown === 'section' }" 
            />
          </button>
          
          <div
            v-if="activeDropdown === 'section'"
            class="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
          >
            <ul class="py-1 max-h-60 overflow-auto">
              <li>
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('section', '')"
                >
                  All Sections
                </button>
              </li>
              <li v-for="section in sections" :key="section">
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('section', section)"
                >
                  {{ section }}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <!-- Shift Filter -->
        <div class="relative">
          <button
            type="button"
            class="inline-flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50"
            @click="toggleDropdown('shift')"
          >
            <span class="text-sm font-medium">
              {{ selectedShift || 'Shift' }}
            </span>
            <ChevronDown 
              class="w-4 h-4 transition-transform duration-200" 
              :class="{ 'rotate-180': activeDropdown === 'shift' }" 
            />
          </button>
          
          <div
            v-if="activeDropdown === 'shift'"
            class="absolute left-0 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
          >
            <ul class="py-1 max-h-60 overflow-auto">
              <li>
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('shift', '')"
                >
                  All Shifts
                </button>
              </li>
              <li v-for="shift in shifts" :key="shift">
                <button
                  type="button"
                  class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                  @click="selectFilter('shift', shift)"
                >
                  {{ shift }}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <button 
          @click="clearAllFilters" 
          class="ml-auto text-sm text-gray-600 hover:text-gray-900"
        >
          Clear
        </button>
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
                Department
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Section
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="group in pagedGroups"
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
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ group.department }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatDate(group.created_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center gap-2">
                  <button
                    @click="viewGroup(group)"
                    class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200"
                    title="View"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="deleteGroup(group)"
                    class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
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
    <Pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :total-items="filteredGroups.length"
      :page-size-options="[10, 25, 50, 100]"
      item-label="groups"
      @page-change="handlePageChange"
      @page-size-change="handlePageSizeChange"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import {
  Plus,
  Download,
  Search,
  Eye,
  Edit,
  Trash2,
  Users,
  ChevronDown,
} from "lucide-vue-next";
import Pagination from "@/components/features/Pagination.vue";

// State
const search = ref("");
const selectedDepartment = ref("");
const selectedAcademicYear = ref("");
const selectedSection = ref("");
const selectedShift = ref("");
const selectedIds = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const activeDropdown = ref(null);

// Filter options
const academicYears = ["2024-2025", "2023-2024", "2022-2023"];
const departments = ["ABA", "ITC", "Business", "Arts", "Engineering"];
const sections = ["A", "B", "C", "Morning", "Afternoon"];
const shifts = ["Morning", "Afternoon", "Evening"];

// Sample data - updated to match the image
const groups = ref([
  {
    id: 1,
    name: "A",
    department: "ABA",
    section: "12 Jan 2023",
    created_at: "2023-01-12",
    status: "Active",
  },
  {
    id: 2,
    name: "Piseth",
    department: "ABA",
    section: "4 Feb 2023",
    created_at: "2023-02-04",
    status: "Active",
  },
  {
    id: 3,
    name: "Piseth",
    department: "ABA",
    section: "18 Mar 2023",
    created_at: "2023-03-18",
    status: "Active",
  },
  {
    id: 4,
    name: "Piseth",
    department: "ABA",
    section: "27 Apr 2023",
    created_at: "2023-04-27",
    status: "Active",
  },
  {
    id: 5,
    name: "Piseth",
    department: "ABA",
    section: "18 May 2023",
    created_at: "2023-05-18",
    status: "Active",
  },
  {
    id: 6,
    name: "Piseth",
    department: "ABA",
    section: "21 Jun 2023",
    created_at: "2023-06-21",
    status: "Active",
  },
  {
    id: 7,
    name: "Piseth",
    department: "ABA",
    section: "28 Jul 2023",
    created_at: "2023-07-28",
    status: "Active",
  },
  {
    id: 8,
    name: "Piseth",
    department: "ABA",
    section: "22 Aug 2023",
    created_at: "2023-08-22",
    status: "Active",
  },
  {
    id: 9,
    name: "Piseth",
    department: "ABA",
    section: "13 Sep 2023",
    created_at: "2023-09-13",
    status: "Active",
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
        group.department.toLowerCase().includes(query) ||
        group.section.toLowerCase().includes(query)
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

  if (selectedSection.value) {
    filtered = filtered.filter(
      (group) => group.section === selectedSection.value
    );
  }

  if (selectedShift.value) {
    filtered = filtered.filter(
      (group) => group.shift === selectedShift.value
    );
  }

  return filtered;
});

const totalPages = computed(() => {
  return Math.ceil(filteredGroups.value.length / pageSize.value);
});

const pagedGroups = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredGroups.value.slice(start, start + pageSize.value);
});

// Watch for changes in filtered data and reset to page 1
watch([filteredGroups, pageSize], () => {
  currentPage.value = 1;
});

// Methods
const toggleDropdown = (key) => {
  activeDropdown.value = activeDropdown.value === key ? null : key;
};

const selectFilter = (type, value) => {
  switch (type) {
    case 'academic_year':
      selectedAcademicYear.value = value;
      break;
    case 'department':
      selectedDepartment.value = value;
      break;
    case 'section':
      selectedSection.value = value;
      break;
    case 'shift':
      selectedShift.value = value;
      break;
  }
  activeDropdown.value = null;
};

const clearAllFilters = () => {
  selectedAcademicYear.value = "";
  selectedDepartment.value = "";
  selectedSection.value = "";
  selectedShift.value = "";
  search.value = "";
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
};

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

// Pagination event handlers
const handlePageChange = (paginationData) => {
  console.log("Page changed:", paginationData);
};

const handlePageSizeChange = (paginationData) => {
  console.log("Page size changed:", paginationData);
};

onMounted(() => {
  // Load groups data
  console.log("Group Management loaded");
});
</script>
