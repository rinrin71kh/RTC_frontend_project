<template>
  <ListTable
    :data="students"
    :loading="loading"
    :show-selection="showSelection"
    :selected-ids="selectedIds"
    :columns="columns"
    :sort-field="sortField"
    :sort-direction="sortDirection"
    :show-actions="showActions"
    :show-view-action="showViewAction"
    :show-edit-action="showEditAction"
    :show-delete-action="showDeleteAction"
    :view-action-title="viewActionTitle"
    :edit-action-title="editActionTitle"
    :delete-action-title="deleteActionTitle"
    :empty-state-title="emptyStateTitle"
    :empty-state-message="emptyStateMessage"
    :loading-message="loadingMessage"
    row-key="id"
    @view="$emit('view', $event)"
    @edit="$emit('edit', $event)"
    @delete="$emit('delete', $event)"
    @select="$emit('select', $event)"
    @selectAll="$emit('selectAll', $event)"
    @sort="$emit('sort', $event)"
  >
    <!-- ID Column Slot -->
    <template #column-id="{ value }">
      <span class="font-medium text-gray-700">#{{ value }}</span>
    </template>

    <!-- Gender Column Slot -->
    <template #column-gender="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
        :class="getGenderBadgeClass(value)"
      >
        {{ getGenderLabel(value) }}
      </span>
    </template>

    <!-- Department Column Slot -->
    <template #column-department="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-medium"
      >
        {{ value }}
      </span>
    </template>

    <!-- Degree Column Slot -->
    <template #column-degree="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-md bg-green-50 text-green-700 text-xs font-medium"
      >
        {{ value }}
      </span>
    </template>

    <!-- Date of Birth Column Slot -->
    <template #column-date_of_birth="{ value }">
      {{ formatDate(value) }}
    </template>

    <!-- Custom Actions Slot -->
    <template #actions="{ row, index }">
      <slot name="actions" :row="row" :index="index"></slot>
    </template>

    <!-- Empty State Icon Slot -->
    <template #empty-icon>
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
    </template>
  </ListTable>
</template>

<script setup>
import { defineProps, defineEmits } from "vue";
import ListTable from "@/components/features/ListTable.vue";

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
        label: "Fullname",
        visible: true,
        sortable: true,
      },
      { key: "latin_name", label: "Last fullname", visible: true, sortable: true },
      { key: "date_of_birth", label: "Date of birth", visible: true, sortable: true, type: "date" },
      { key: "gender", label: "Gender", visible: true, sortable: false },
      { key: "department", label: "Department", visible: true, sortable: true },
      { key: "degree", label: "Degree", visible: true, sortable: true },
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

// Helper methods (student-specific formatting)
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

// Expose methods for parent component
defineExpose({
  formatDate,
  getGenderLabel,
  getGenderBadgeClass,
});
</script>
