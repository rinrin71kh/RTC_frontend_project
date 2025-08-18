<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="closeModal"
  >
    <div
      class="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
    >
      <!-- Modal Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200"
      >
        <h2 class="text-xl font-semibold text-gray-900">
          Add Students into Existing Group
        </h2>
        <button
          @click="closeModal"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X class="w-6 h-6" />
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
        <!-- Group Selection -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Select Group
          </label>
          <select
            v-model="selectedGroup"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            @change="loadGroupStudents"
          >
            <option value="">Choose a group...</option>
            <option
              v-for="group in availableGroups"
              :key="group.id"
              :value="group"
            >
              {{ group.name }} - {{ group.department }}
            </option>
          </select>
        </div>

        <!-- Selected Students List -->
        <div class="mb-6">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Selected Students to Add
          </label>
          <div class="border border-gray-200 rounded-lg p-3 bg-gray-50">
            <p class="text-sm text-gray-600 mb-2">
              {{ props.students.length }} student{{ props.students.length !== 1 ? 's' : '' }} will be added to the selected group
            </p>
            <div class="max-h-32 overflow-y-auto">
              <div class="space-y-1">
                <div 
                  v-for="student in props.students" 
                  :key="student.id"
                  class="text-sm text-gray-700"
                >
                  • {{ student.full_name }} ({{ student.department }} - {{ student.section }})
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div
        class="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50"
      >
        <button
          @click="closeModal"
          class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          @click="addStudentsToGroup"
          :disabled="!selectedGroup"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Add to Group
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { X } from "lucide-vue-next";

// Props
const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  students: {
    type: Array,
    default: () => [],
  },
});

// Emits
const emit = defineEmits(["close", "add-students"]);

// State
const selectedGroup = ref(null);

// Sample groups data - should come from props or API
const availableGroups = ref([
  { id: 1, name: "Group A", department: "ITC", section: "A" },
  { id: 2, name: "Group B", department: "ITC", section: "B" },
  { id: 3, name: "Group C", department: "Business", section: "A" },
  { id: 4, name: "Group D", department: "ABA", section: "A" },
]);

// Methods
const closeModal = () => {
  emit("close");
  resetForm();
};

const resetForm = () => {
  selectedGroup.value = null;
};

const loadGroupStudents = () => {
  if (selectedGroup.value) {
    console.log("Loading students for group:", selectedGroup.value);
    // TODO: Load existing group students to show/hide already added students
  }
};

const addStudentsToGroup = () => {
  if (selectedGroup.value) {
    emit("add-students", {
      group: selectedGroup.value,
      students: props.students, // Use all pre-selected students
    });

    closeModal();
  }
};

// Watch for modal open/close
watch(
  () => props.isOpen,
  (newValue) => {
    if (!newValue) {
      resetForm();
    }
  }
);
</script>
