<template>
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click.self="closeModal"
  >
    <div
      class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
    >
      <!-- Modal Header -->
      <div
        class="flex items-center justify-between p-6 border-b border-gray-200"
      >
        <h2 class="text-xl font-semibold text-gray-900">
          Add Students into New Group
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
        <!-- Group Information Form -->
        <div class="space-y-6">
          <!-- Group Basic Info -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Group Name <span class="text-red-500">*</span>
              </label>
              <input
                v-model="groupForm.name"
                type="text"
                placeholder="Enter group name"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-500': errors.name }"
              />
              <p v-if="errors.name" class="text-red-500 text-xs mt-1">
                {{ errors.name }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Group Program <span class="text-red-500">*</span>
              </label>
              <select
                v-model="groupForm.program"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-500': errors.program }"
              >
                <option value="">Select Program</option>
                <option value="Bachelor">Bachelor</option>
                <option value="Associate">Associate</option>
                <option value="Master">Master</option>
              </select>
              <p v-if="errors.program" class="text-red-500 text-xs mt-1">
                {{ errors.program }}
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Group Department <span class="text-red-500">*</span>
              </label>
              <select
                v-model="groupForm.department"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-500': errors.department }"
              >
                <option value="">Select Department</option>
                <option value="ITC">ITC</option>
                <option value="Business">Business</option>
                <option value="ABA">ABA</option>
                <option value="Arts">Arts</option>
                <option value="Engineering">Engineering</option>
              </select>
              <p v-if="errors.department" class="text-red-500 text-xs mt-1">
                {{ errors.department }}
              </p>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Group Section <span class="text-red-500">*</span>
              </label>
              <select
                v-model="groupForm.section"
                class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="{ 'border-red-500': errors.section }"
              >
                <option value="">Select Section</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
              <p v-if="errors.section" class="text-red-500 text-xs mt-1">
                {{ errors.section }}
              </p>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Group Shift <span class="text-red-500">*</span>
            </label>
            <select
              v-model="groupForm.shift"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              :class="{ 'border-red-500': errors.shift }"
            >
              <option value="">Select Shift</option>
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>
            <p v-if="errors.shift" class="text-red-500 text-xs mt-1">
              {{ errors.shift }}
            </p>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Group Description
            </label>
            <textarea
              v-model="groupForm.description"
              rows="3"
              placeholder="Enter group description (optional)"
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            ></textarea>
          </div>

          <!-- Student Selection -->
          <div class="border-t border-gray-200 pt-6">
            <h3 class="text-lg font-medium text-gray-900 mb-4">
              Selected Students for this Group
            </h3>

            <!-- Students List -->
            <div class="border border-gray-200 rounded-lg max-h-60 overflow-y-auto">
              <div class="p-3 border-b border-gray-200 bg-gray-50">
                <span class="text-sm font-medium text-gray-700">
                  {{ props.students.length }} student{{ props.students.length !== 1 ? 's' : '' }} selected
                </span>
              </div>
              <div class="divide-y divide-gray-200">
                <div
                  v-for="student in props.students"
                  :key="student.id"
                  class="flex items-center gap-3 p-3"
                >
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">
                      {{ student.full_name }}
                    </p>
                    <p class="text-xs text-gray-500">
                      {{ student.department }} - {{ student.section }} - {{ student.academic_year }}
                    </p>
                  </div>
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
          @click="createGroupWithStudents"
          :disabled="!isFormValid"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Create Group
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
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
const emit = defineEmits(["close", "create-group"]);

// State
const groupForm = ref({
  name: "",
  program: "",
  department: "",
  section: "",
  shift: "",
  description: "",
});

const errors = ref({});

const isFormValid = computed(() => {
  return (
    groupForm.value.name &&
    groupForm.value.program &&
    groupForm.value.department &&
    groupForm.value.section &&
    groupForm.value.shift
  );
});

// Methods
const closeModal = () => {
  emit("close");
  resetForm();
};

const resetForm = () => {
  groupForm.value = {
    name: "",
    program: "",
    department: "",
    section: "",
    shift: "",
    description: "",
  };
  
  errors.value = {};
};

const validateForm = () => {
  errors.value = {};

  if (!groupForm.value.name) {
    errors.value.name = "Group name is required";
  }

  if (!groupForm.value.program) {
    errors.value.program = "Program is required";
  }

  if (!groupForm.value.department) {
    errors.value.department = "Department is required";
  }

  if (!groupForm.value.section) {
    errors.value.section = "Section is required";
  }

  if (!groupForm.value.shift) {
    errors.value.shift = "Shift is required";
  }

  return Object.keys(errors.value).length === 0;
};

const createGroupWithStudents = () => {
  if (!validateForm()) {
    return;
  }

  const newGroup = {
    ...groupForm.value,
    id: Date.now(), // Temporary ID - should be generated by backend
    students: props.students, // Use all the pre-selected students
    created_at: new Date().toISOString(),
    status: "Active",
  };

  emit("create-group", newGroup);
  closeModal();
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
