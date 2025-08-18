<template>
  <ListTable
    :data="teachers"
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

    <!-- Full Name Column Slot with Avatar -->
    <template #column-full_name="{ row }">
      <div class="flex items-center">
        <div class="flex-shrink-0 h-10 w-10">
          <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
            <span class="text-sm font-medium text-gray-700">
              {{ getInitials(row.full_name) }}
            </span>
          </div>
        </div>
        <div class="ml-4">
          <div class="text-sm font-medium text-gray-900">
            {{ row.full_name }}
          </div>
        </div>
      </div>
    </template>

    <!-- Status Column Slot -->
    <template #column-status="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
        :class="getStatusBadgeClass(value)"
      >
        {{ value }}
      </span>
    </template>

    <!-- Department Column Slot -->
    <template #column-department="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-medium"
      >
        {{ value }}
      </span>
    </template>

    <!-- Program Column Slot -->
    <template #column-program="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-md bg-orange-50 text-orange-700 text-xs font-medium"
      >
        {{ value }}
      </span>
    </template>

    <!-- Subject Column Slot -->
    <template #column-subject="{ value }">
      <span
        class="inline-flex items-center px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium"
      >
        {{ value }}
      </span>
    </template>

    <!-- Phone Column Slot -->
    <template #column-phone="{ value }">
      <span class="text-sm text-gray-600">
        {{ formatPhone(value) }}
      </span>
    </template>

    <!-- Email Column Slot -->
    <template #column-email="{ value }">
      <span class="text-sm text-blue-600 hover:text-blue-800">
        {{ value }}
      </span>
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
  teachers: {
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
        label: "Full Name",
        visible: true,
        sortable: true,
      },
      { key: "email", label: "Email", visible: true, sortable: true },
      { key: "phone", label: "Phone", visible: true, sortable: false },
      { key: "program", label: "Program", visible: true, sortable: true },
      { key: "department", label: "Department", visible: true, sortable: true },
    
      { key: "subject", label: "Subject", visible: true, sortable: true },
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
    default: "View teacher details",
  },
  editActionTitle: {
    type: String,
    default: "Edit teacher",
  },
  deleteActionTitle: {
    type: String,
    default: "Delete teacher",
  },

  // Empty state customization
  emptyStateTitle: {
    type: String,
    default: "No teachers found",
  },
  emptyStateMessage: {
    type: String,
    default:
      "There are no teachers to display. Try adjusting your filters or add some teachers.",
  },

  // Loading message
  loadingMessage: {
    type: String,
    default: "Loading teachers...",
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

// Helper methods (teacher-specific formatting)
const getInitials = (name) => {
  if (!name) return "T";
  const parts = name.split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name[0].toUpperCase();
};

const getStatusBadgeClass = (status) => {
  const classes = {
    Active: "bg-green-100 text-green-800",
    Inactive: "bg-red-100 text-red-800",
    Pending: "bg-yellow-100 text-yellow-800",
    Suspended: "bg-red-100 text-red-800",
  };
  return classes[status] || "bg-gray-100 text-gray-800";
};

const formatPhone = (phone) => {
  if (!phone) return "N/A";
  // Format phone number (you can customize this based on your needs)
  return phone.replace(/(\d{3})(\d{3})(\d{4})/, "($1) $2-$3");
};

// Expose methods for parent component
defineExpose({
  getInitials,
  getStatusBadgeClass,
  formatPhone,
});
</script>


