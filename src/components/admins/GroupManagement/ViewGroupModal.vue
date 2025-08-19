<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="closeModal"
  >
    <div
      class="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden"
    >
      <!-- Modal Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200"
      >
        <h2 class="text-xl font-semibold text-gray-900">
          Group {{ group?.name || '{name}' }}
        </h2>
        <button
          @click="closeModal"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X class="w-6 h-6" />
        </button>
      </div>

      <!-- Group Information -->
      <div class="p-6 border-b border-gray-200" v-if="group">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span class="font-medium text-gray-700">Department:</span>
            <span class="ml-2 text-gray-900">{{ group.department }}</span>
          </div>
          <div>
            <span class="font-medium text-gray-700">Program:</span>
            <span class="ml-2 text-gray-900">{{ group.program }}</span>
          </div>
          <div>
            <span class="font-medium text-gray-700">Section:</span>
            <span class="ml-2 text-gray-900">{{ group.section }}</span>
          </div>
          <div>
            <span class="font-medium text-gray-700">Students:</span>
            <span class="ml-2 text-gray-900">{{ studentsList.length }}</span>
          </div>
        </div>
        <div class="mt-3" v-if="group.description">
          <span class="font-medium text-gray-700">Description:</span>
          <span class="ml-2 text-gray-900">{{ group.description }}</span>
        </div>
      </div>

      <!-- Modal Body - Students Table -->
      <div class="overflow-y-auto max-h-[calc(90vh-280px)]">
        <!-- Loading state -->
        <div v-if="loading" class="p-8 text-center">
          <div class="flex items-center justify-center gap-2 text-gray-500">
            <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            Loading students...
          </div>
        </div>

        <!-- Empty state -->
        <div v-else-if="studentsList.length === 0" class="p-8 text-center text-gray-500">
          No students found in this group
        </div>

        <!-- Students Table -->
        <table v-else class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fullname
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Latin Fullname
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date of Birth
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Gender
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="student in studentsList"
              :key="student.id"
              class="hover:bg-gray-50"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                #{{ student.id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ student.khmer_name || student.full_name || 'N/A' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ student.latin_name || student.full_name || 'N/A' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatDate(student.date_of_birth) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ student.gender === 'M' ? 'Male' : student.gender === 'F' ? 'Female' : student.gender }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button
                  @click="removeStudentFromGroup(student)"
                  :disabled="removingStudents.includes(student.id)"
                  class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Remove from group"
                >
                  <div v-if="removingStudents.includes(student.id)" class="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                  <X v-else class="w-4 h-4" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modal Footer -->
      <div class="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
        <div class="text-sm text-gray-600">
          Total students: {{ studentsList.length }}
        </div>
        <button
          @click="closeModal"
          class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { X } from "lucide-vue-next";
import { StudentCRUD } from "@/stores/apis/StudentCRUD.js";
import { GroupCRUD } from "@/stores/apis/GroupCRUD.js";
import { showNotification } from "@/lib/notifications.js";

// Props
const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  group: {
    type: Object,
    default: null,
  },
});

// Emits
const emit = defineEmits(["close", "student-removed"]);

// State
const studentsList = ref([]);
const loading = ref(false);
const removingStudents = ref([]);

// Methods
const closeModal = () => {
  emit("close");
  resetData();
};

const resetData = () => {
  studentsList.value = [];
  removingStudents.value = [];
};

const loadGroupStudents = async () => {
  if (!props.group || !props.group.student_ids || props.group.student_ids.length === 0) {
    studentsList.value = [];
    return;
  }

  loading.value = true;
  try {
    // Fetch all students and filter by IDs in the group
    const result = await StudentCRUD.getAllStudents();
    if (result.success) {
      // Filter students that are in this group
      studentsList.value = result.data.filter(student => 
        props.group.student_ids.includes(student.id)
      );
    } else {
      console.error("Failed to load students:", result.error);
      showNotification("Failed to load group students", 'error');
    }
  } catch (error) {
    console.error("Error loading group students:", error);
    showNotification("Error loading group students", 'error');
  } finally {
    loading.value = false;
  }
};

const removeStudentFromGroup = async (student) => {
  if (!confirm(`Are you sure you want to remove "${student.full_name || student.khmer_name}" from this group?`)) {
    return;
  }

  // Add to removing state
  removingStudents.value.push(student.id);

  try {
    // Remove student from group
    const result = await GroupCRUD.removeStudentsFromGroup(props.group.id, [student.id]);
    
    if (result.success) {
      // Remove from local list
      studentsList.value = studentsList.value.filter(s => s.id !== student.id);
      
      // Update the group's student_ids in the parent component
      emit("student-removed", {
        groupId: props.group.id,
        studentId: student.id,
        studentName: student.full_name || student.khmer_name
      });

      showNotification(`${student.full_name || student.khmer_name} removed from group successfully`, 'success');
    } else {
      console.error("Failed to remove student from group:", result.error);
      showNotification("Failed to remove student from group", 'error');
    }
  } catch (error) {
    console.error("Error removing student from group:", error);
    showNotification("Error removing student from group", 'error');
  } finally {
    // Remove from removing state
    removingStudents.value = removingStudents.value.filter(id => id !== student.id);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  });
};

// Watch for modal open/close and group changes
watch(
  () => [props.isOpen, props.group],
  ([isOpen, group]) => {
    if (isOpen && group) {
      loadGroupStudents();
    } else if (!isOpen) {
      resetData();
    }
  },
  { immediate: true }
);
</script>

<style scoped>
/* Add any custom styles if needed */
</style>
