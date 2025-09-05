<template>
  <div class="flex flex-col gap-4 py-5">
    
    <!-- Search and Filters -->
    <div class="px-5">
      <GroupFilter
        v-model="filters"
        :groups="groups"
        :loading="loading"
        @refresh="loadGroups"
      />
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
import Pagination from "@/components/features/Pagination.vue";
import ViewGroupModal from "@/components/admins/GroupManagement/ViewGroupModal.vue";
import { GroupCRUD } from "@/stores/apis/GroupCRUD.js";
import { showNotification } from "@/lib/notifications.js";

import GroupTable from '@/components/admins/GroupManagement/GroupTable.vue';
import UpdateGroupModal from '@/components/admins/GroupManagement/UpdateGroupModal.vue';
import GroupFilter from '@/components/admins/GroupManagement/GroupFilter.vue';
import { useDepartment } from "@/stores/global/useDepartment.js";
import { useProgram } from "@/stores/global/useProgram.js";
import { useSection } from "@/stores/global/useSection.js";

// Composables for dynamic name resolution
const { getDepartmentById, getDepartmentByName } = useDepartment();
const { getProgramById, getProgramByName } = useProgram();
const { getSectionById, getSectionByName } = useSection();

// State
const filters = ref({
  search: "",
  academicYear: "",
  department: "",
  program: "",
  section: "",
  shift: ""
});
const selectedIds = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const groups = ref([]);
const loading = ref(false);

// Modal states
const showViewModal = ref(false);
const showEditModal = ref(false);
const selectedGroup = ref(null);

// Load groups data from API
const loadGroups = async () => {
  loading.value = true;
  try {
    const result = await GroupCRUD.getAllGroups();
    if (result.success) {
      // Enhance groups with student count information
      const groupsWithStudentCount = await Promise.all(
        result.data.map(async (group) => {
          try {
            // Fetch detailed group info to get student count
            const groupDetail = await GroupCRUD.getGroupById(group.id);
            if (groupDetail.success && groupDetail.data) {
              return {
                ...group,
                students: groupDetail.data.students || [],
                student_ids: groupDetail.data.student_ids || [],
                student_count: groupDetail.data.students ? groupDetail.data.students.length : 0
              };
            }
            return group;
          } catch (error) {
            console.warn(`Failed to fetch details for group ${group.id}:`, error);
            return group;
          }
        })
      );
      
      groups.value = groupsWithStudentCount;
      console.log("Groups loaded with student counts:", groupsWithStudentCount);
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

  if (filters.value.search?.trim()) {
    const query = filters.value.search.toLowerCase();
    filtered = filtered.filter((group) => {
      try {
        // Get resolved names for search with fallbacks
        const department = getDepartmentById(group.department_id) || getDepartmentById(group.dept_id);
        const program = getProgramById(group.program_id) || getProgramById(group.programme_id);
        const section = getSectionById(group.section_id) || getSectionById(group.sub_department_id);
        
        const departmentName = department?.department_name || group.department || group.department_name || '';
        const programName = program?.program_name || group.program || group.program_name || '';
        const sectionName = section?.name || group.section || group.section_name || '';
        
        return (
          group.name?.toLowerCase().includes(query) ||
          departmentName.toLowerCase().includes(query) ||
          programName.toLowerCase().includes(query) ||
          sectionName.toLowerCase().includes(query) ||
          group.academic_year?.toLowerCase().includes(query) ||
          group.shift?.toLowerCase().includes(query)
        );
      } catch (error) {
        console.warn('Error in search filter:', error);
        // Fallback to basic search if resolution fails
        return (
          group.name?.toLowerCase().includes(query) ||
          group.department?.toLowerCase().includes(query) ||
          group.program?.toLowerCase().includes(query) ||
          group.section?.toLowerCase().includes(query)
        );
      }
    });
  }

  if (filters.value.department) {
    filtered = filtered.filter((group) => {
      try {
        const department = getDepartmentById(group.department_id) || getDepartmentById(group.dept_id);
        const departmentName = department?.department_name || group.department || group.department_name;
        return departmentName === filters.value.department;
      } catch (error) {
        console.warn('Error in department filter:', error);
        return group.department === filters.value.department;
      }
    });
  }

  if (filters.value.program) {
    filtered = filtered.filter((group) => {
      try {
        const program = getProgramById(group.program_id) || getProgramById(group.programme_id);
        const programName = program?.program_name || group.program || group.program_name;
        return programName === filters.value.program;
      } catch (error) {
        console.warn('Error in program filter:', error);
        return group.program === filters.value.program;
      }
    });
  }

  if (filters.value.academicYear) {
    filtered = filtered.filter(
      (group) => group.academic_year === filters.value.academicYear
    );
  }

  if (filters.value.section) {
    filtered = filtered.filter((group) => {
      try {
        const section = getSectionById(group.section_id) || getSectionById(group.sub_department_id);
        const sectionName = section?.name || group.section || group.section_name;
        return sectionName === filters.value.section;
      } catch (error) {
        console.warn('Error in section filter:', error);
        return group.section === filters.value.section;
      }
    });
  }

  if (filters.value.shift) {
    filtered = filtered.filter(
      (group) => group.shift === filters.value.shift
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
  // Find and update group immediately - no async operations
  const group = groups.value.find(g => g.id === data.groupId);
  
  if (group) {
    // Update arrays efficiently
    if (group.student_ids) {
      group.student_ids = group.student_ids.filter(id => id !== data.studentId);
    }
    if (group.students) {
      group.students = group.students.filter(s => s.id !== data.studentId && s.id_card !== data.studentId);
    }
  }
  
  // Immediate notification
  showNotification(`${data.studentName} removed`, 'success');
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
