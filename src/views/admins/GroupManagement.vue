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
          class="text-sm text-gray-600 hover:text-gray-900"
        >
          Clear
        </button>

        <button 
          @click="loadGroups" 
          :disabled="loading"
          class="ml-2 inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
        >
          <div v-if="loading" class="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
          {{ loading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>
    </div>

    <!-- Groups Table -->
    <div class="mx-5">
      <GroupTable
        :groups="pagedGroups"
        :loading="loading"
        :show-selection="true"
        :selected-ids="selectedIds"
        @view="viewGroup"
        @edit="editGroup"
        @delete="deleteGroup"
        @select="id => { if (!selectedIds.includes(id)) selectedIds.push(id); else selectedIds.splice(selectedIds.indexOf(id), 1); }"
        @selectAll="ids => selectedIds = ids"
      />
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

    <!-- View Group Modal -->
    <ViewGroupModal
      :is-open="showViewModal"
      :group="selectedGroup"
      @close="closeViewModal"
      @student-removed="handleStudentRemoved"
    />

    <!-- Edit Group Modal -->
    <UpdateGroupModal
      :is-open="showEditModal"
      :group="selectedGroup"
      @close="closeEditModal"
      @update-group="handleUpdateGroup"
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
import ViewGroupModal from "@/components/admins/GroupManagement/ViewGroupModal.vue";
import { GroupCRUD } from "@/stores/apis/GroupCRUD.js";
import { showNotification } from "@/lib/notifications.js";

import GroupTable from '@/components/admins/GroupManagement/GroupTable.vue';
import UpdateGroupModal from '@/components/admins/GroupManagement/UpdateGroupModal.vue';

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
const groups = ref([]);
const loading = ref(false);

// Modal states
const showViewModal = ref(false);
const showEditModal = ref(false);
const selectedGroup = ref(null);

// Filter options
const academicYears = ["2024-2025", "2023-2024", "2022-2023"];
const departments = ["ABA", "ITC", "Business", "Arts", "Engineering"];
const sections = ["A", "B", "C", "Morning", "Afternoon"];
const shifts = ["Morning", "Afternoon", "Evening"];

// Load groups data from API
const loadGroups = async () => {
  loading.value = true;
  try {
    const result = await GroupCRUD.getAllGroups();
    if (result.success) {
      groups.value = result.data;
      console.log("Groups loaded:", result.data);
    } else {
      console.error("Failed to load groups:", result.error);
      showNotification("Failed to load groups", 'error');
    }
  } catch (error) {
    console.error("Error loading groups:", error);
    showNotification("Error loading groups", 'error');
  } finally {
    loading.value = false;
  }
};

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
  selectedGroup.value = group;
  showViewModal.value = true;
};

const closeViewModal = () => {
  showViewModal.value = false;
  selectedGroup.value = null;
};

const handleStudentRemoved = (data) => {
  console.log("Student removed from group:", data);
  
  // Update the local groups data to reflect the change
  const groupIndex = groups.value.findIndex(g => g.id === data.groupId);
  if (groupIndex !== -1) {
    groups.value[groupIndex].student_ids = groups.value[groupIndex].student_ids.filter(
      id => id !== data.studentId
    );
  }
  
  showNotification(`${data.studentName} removed from group successfully`, 'success');
};

const editGroup = (group) => {
  selectedGroup.value = { ...group };
  showEditModal.value = true;
};

const closeEditModal = () => {
  showEditModal.value = false;
  selectedGroup.value = null;
};

const handleUpdateGroup = async (updatedGroup) => {
  loading.value = true;
  try {
    // Call API to update group
    const result = await GroupCRUD.updateGroup(selectedGroup.value.id, updatedGroup);
    if (result.success) {
      // Update local group list
      const idx = groups.value.findIndex(g => g.id === selectedGroup.value.id);
      if (idx !== -1) {
        groups.value[idx] = { ...groups.value[idx], ...updatedGroup };
      }
      showNotification(`Group "${updatedGroup.name}" updated successfully`, 'success');
      closeEditModal();
    } else {
      showNotification(result.message || "Failed to update group", 'error');
    }
  } catch (error) {
    showNotification("Error updating group", 'error');
  } finally {
    loading.value = false;
  }
};

const manageStudents = (group) => {
  console.log("Manage students for group:", group);
  // TODO: Implement student management modal for the group
};

const deleteGroup = async (group) => {
  if (window.confirm(`Are you sure you want to delete the "${group.name}" group?`)) {
    loading.value = true;
    try {
      const result = await GroupCRUD.deleteGroup(group.id);
      if (result.success) {
        // Remove from local array
        groups.value = groups.value.filter((g) => g.id !== group.id);
        showNotification(`Group "${group.name}" deleted successfully`, 'success');
        console.log("Deleted group:", group);
      } else {
        console.error("Failed to delete group:", result.error);
        showNotification(result.message || "Failed to delete group", 'error');
      }
    } catch (error) {
      console.error("Error deleting group:", error);
      showNotification("Error deleting group", 'error');
    } finally {
      loading.value = false;
    }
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

onMounted(async () => {
  // Load groups data from API
  await loadGroups();
  console.log("Group Management loaded");
});
</script>
