<template>
  <div class="overflow-hidden rounded-xl border border-gray-200 bg-white">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr class="text-xs uppercase text-gray-500">
          <th v-if="showSelection" class="w-10 px-3 py-3">
            <input
              type="checkbox"
              :checked="isAllSelected"
              @change="handleSelectAll"
              :indeterminate="isIndeterminate"
            />
          </th>
          <th
            v-for="column in visibleColumns"
            :key="column.key"
            class="px-3 py-3 text-left font-medium"
            :class="column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''"
            @click="column.sortable ? handleSort(column.key) : null"
          >
            <div class="flex items-center gap-1">
              <span>{{ column.label }}</span>
              <span
                v-if="column.sortable && sortField === column.key"
                class="text-gray-400"
              >
                {{ sortDirection === "asc" ? "↑" : "↓" }}
              </span>
            </div>
          </th>
          <th v-if="showActions" class="px-3 py-3 text-left font-medium">
            Action
          </th>
        </tr>
      </thead>

      <tbody class="divide-y divide-gray-100 text-sm">
        <tr
          v-for="row in students"
          :key="row.id"
          class="hover:bg-gray-50 transition-colors"
          :class="{ 'bg-blue-50': selectedIds.includes(row.id) }"
        >
          <td v-if="showSelection" class="px-3 py-3">
            <input
              type="checkbox"
              :value="row.id"
              :checked="selectedIds.includes(row.id)"
              @change="handleRowSelect(row.id)"
            />
          </td>

          <!-- ID Column -->
          <td v-if="isColumnVisible('id')" class="px-3 py-3 text-gray-700">
            <span class="font-medium text-gray-700">#{{ row.id }}</span>
          </td>

          <!-- Khmer Fullname Column -->
          <td
            v-if="isColumnVisible('full_name')"
            class="px-3 py-3 text-gray-700"
          >
            {{ row.full_name }}
          </td>

          <!-- Latin Fullname Column -->
          <td v-if="isColumnVisible('latin_name')" class="px-3 py-3 text-gray-700">
            {{ row.latin_name }}
          </td>

          <!-- Date of Birth Column -->
          <td v-if="isColumnVisible('date_of_birth')" class="px-3 py-3 text-gray-700">
            {{ formatDate(row.date_of_birth) }}
          </td>

          <!-- Gender Column -->
          <td v-if="isColumnVisible('gender')" class="px-3 py-3 text-gray-700">
            <span
              class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
              :class="getGenderBadgeClass(row.gender)"
            >
              {{ getGenderLabel(row.gender) }}
            </span>
          </td>

          <!-- Department Column -->
          <td
            v-if="isColumnVisible('department')"
            class="px-3 py-3 text-gray-700"
          >
            <span
              class="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium"
            >
              {{ row.department }}
            </span>
          </td>

          <!-- Section Column -->
          <td v-if="isColumnVisible('section')" class="px-3 py-3 text-gray-700">
            <span
              class="inline-flex items-center px-2 py-1 rounded-md bg-green-50 text-green-700 text-xs font-medium"
            >
              {{ row.section }}
            </span>
          </td>

          <!-- Grade Column -->
          <td v-if="isColumnVisible('grade')" class="px-3 py-3 text-gray-700">
            <span class="inline-flex items-center gap-1">
              <span class="text-xs text-gray-500"
                >{{ row.gradeCount }} time</span
              >
              <span
                class="rounded-md bg-blue-50 text-blue-600 text-xs px-2 py-0.5"
              >
                {{ row.grade }}
              </span>
            </span>
          </td>

          <!-- Actions Column -->
          <td v-if="showActions" class="px-3 py-3 text-gray-700">
            <div class="flex items-center gap-2">
              <button
                v-if="showViewAction"
                class="inline-flex items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 px-2.5 py-1.5 transition-colors"
                :title="viewActionTitle"
                @click="$emit('view', row)"
              >
                <Eye class="size-4" />
              </button>
              <button
                v-if="showEditAction"
                class="inline-flex items-center justify-center rounded-md border border-blue-200 text-blue-600 hover:bg-blue-50 px-2.5 py-1.5 transition-colors"
                :title="editActionTitle"
                @click="$emit('edit', row)"
              >
                <Pencil class="size-4" />
              </button>
              <button
                v-if="showDeleteAction"
                class="inline-flex items-center justify-center rounded-md border border-red-200 text-red-600 hover:bg-red-50 px-2.5 py-1.5 transition-colors"
                :title="deleteActionTitle"
                @click="$emit('delete', row)"
              >
                <Trash2 class="size-4" />
              </button>

              <!-- Custom Actions Slot -->
              <slot
                name="actions"
                :row="row"
                :index="students.indexOf(row)"
              ></slot>
            </div>
          </td>
        </tr>

        <!-- Empty State -->
        <tr v-if="!students.length">
          <td
            :colspan="totalColumns"
            class="px-3 py-12 text-center text-gray-500"
          >
            <div class="flex flex-col items-center gap-2">
              <div class="text-gray-400">
                <svg
                  class="w-12 h-12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.5"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div class="text-lg font-medium text-gray-900">
                {{ emptyStateTitle }}
              </div>
              <div class="text-sm text-gray-500">{{ emptyStateMessage }}</div>
            </div>
          </td>
        </tr>

        <!-- Loading State -->
        <tr v-if="loading">
          <td :colspan="totalColumns" class="px-3 py-12 text-center">
            <div class="flex flex-col items-center gap-2">
              <div
                class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"
              ></div>
              <div class="text-sm text-gray-500">{{ loadingMessage }}</div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed, defineProps, defineEmits } from "vue";
import { Eye, Pencil, Trash2 } from "lucide-vue-next";

// Props
const props = defineProps({
  // Data props
  students: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },

  // Selection props
  showSelection: {
    type: Boolean,
    default: true,
  },
  selectedIds: {
    type: Array,
    default: () => [],
  },

  // Column configuration
  columns: {
    type: Array,
    default: () => [
      { key: "id", label: "ID", visible: true, sortable: true },
      {
        key: "full_name",
        label: "Khmer Fullname",
        visible: true,
        sortable: true,
      },
      { key: "latin_name", label: "Latin Fullname", visible: true, sortable: true },
      { key: "date_of_birth", label: "Date of Birth", visible: true, sortable: true },
      { key: "gender", label: "Gender", visible: true, sortable: false },
      { key: "department", label: "Department", visible: true, sortable: true },
      { key: "section", label: "Section", visible: true, sortable: true },
      { key: "grade", label: "Grade", visible: true, sortable: true },
    ],
  },

  // Sorting props
  sortField: {
    type: String,
    default: "",
  },
  sortDirection: {
    type: String,
    default: "asc",
    validator: (value) => ["asc", "desc"].includes(value),
  },

  // Action props
  showActions: {
    type: Boolean,
    default: true,
  },
  showViewAction: {
    type: Boolean,
    default: true,
  },
  showEditAction: {
    type: Boolean,
    default: true,
  },
  showDeleteAction: {
    type: Boolean,
    default: true,
  },

  // Action titles (for accessibility)
  viewActionTitle: {
    type: String,
    default: "View student details",
  },
  editActionTitle: {
    type: String,
    default: "Edit student",
  },
  deleteActionTitle: {
    type: String,
    default: "Delete student",
  },

  // Empty state customization
  emptyStateTitle: {
    type: String,
    default: "No students found",
  },
  emptyStateMessage: {
    type: String,
    default:
      "There are no students to display. Try adjusting your filters or add some students.",
  },

  // Loading message
  loadingMessage: {
    type: String,
    default: "Loading students...",
  },
});

// Emits
const emit = defineEmits([
  "view",
  "edit",
  "delete",
  "select",
  "selectAll",
  "sort",
]);

// Computed properties
const visibleColumns = computed(() => {
  return props.columns.filter((column) => column.visible);
});

const totalColumns = computed(() => {
  let count = visibleColumns.value.length;
  if (props.showSelection) count++;
  if (props.showActions) count++;
  return count;
});

const isAllSelected = computed(() => {
  return (
    props.students.length > 0 &&
    props.selectedIds.length === props.students.length
  );
});

const isIndeterminate = computed(() => {
  return (
    props.selectedIds.length > 0 &&
    props.selectedIds.length < props.students.length
  );
});

// Helper methods
const isColumnVisible = (columnKey) => {
  const column = props.columns.find((col) => col.key === columnKey);
  return column ? column.visible : false;
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString();
  } catch (error) {
    return dateString;
  }
};

const getGenderLabel = (gender) => {
  const labels = {
    M: "Male",
    F: "Female",
    male: "Male",
    female: "Female",
  };
  return labels[gender] || gender || "N/A";
};

const getGenderBadgeClass = (gender) => {
  const classes = {
    M: "bg-blue-100 text-blue-800",
    F: "bg-pink-100 text-pink-800",
    male: "bg-blue-100 text-blue-800",
    female: "bg-pink-100 text-pink-800",
  };
  return classes[gender] || "bg-gray-100 text-gray-800";
};

// Event handlers
const handleSelectAll = () => {
  if (isAllSelected.value) {
    emit("selectAll", []);
  } else {
    emit(
      "selectAll",
      props.students.map((student) => student.id)
    );
  }
};

const handleRowSelect = (studentId) => {
  emit("select", studentId);
};

const handleSort = (field) => {
  const column = props.columns.find((col) => col.key === field);
  if (!column || !column.sortable) return;

  let direction = "asc";
  if (props.sortField === field && props.sortDirection === "asc") {
    direction = "desc";
  }

  emit("sort", { field, direction });
};

// Expose methods for parent component
defineExpose({
  isColumnVisible,
  formatDate,
  getGenderLabel,
  getGenderBadgeClass,
});
</script>

<style scoped>
/* Custom checkbox indeterminate state */
input[type="checkbox"]:indeterminate {
  background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M4 8h8'/%3e%3c/svg%3e");
  background-color: #3b82f6;
  border-color: #3b82f6;
}

/* Loading animation */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* Table responsive styles */
@media (max-width: 768px) {
  table {
    font-size: 12px;
  }

  .px-3 {
    padding-left: 0.5rem;
    padding-right: 0.5rem;
  }

  .py-3 {
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
  }
}

/* Hover effects */
tbody tr:hover {
  background-color: #f9fafb;
}

/* Selection highlight */
tbody tr.bg-blue-50:hover {
  background-color: #dbeafe;
}

/* Focus styles for accessibility */
button:focus,
input:focus {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* Button transitions */
button {
  transition: all 0.2s ease-in-out;
}

/* Badge styles */
.inline-flex {
  white-space: nowrap;
}
</style>
