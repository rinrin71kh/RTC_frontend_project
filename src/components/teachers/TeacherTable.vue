<template>
  <div class="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
    <!-- Table Header -->
    <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-medium text-gray-900">Teachers</h3>
        <div class="text-sm text-gray-500">
          {{ teachers.length }} teachers
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="p-8 text-center">
      <div class="inline-flex items-center">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span class="ml-2 text-gray-600">Loading teachers...</span>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="teachers.length === 0" class="p-8 text-center text-gray-500">
      <div class="mb-4">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No teachers found</h3>
      <p class="text-gray-500">Get started by adding a new teacher.</p>
    </div>

    <!-- Table -->
    <div v-else class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <!-- Select All Checkbox -->
            <th class="px-6 py-3 text-left">
              <input
                type="checkbox"
                :checked="selectedIds.length === teachers.length && teachers.length > 0"
                :indeterminate="selectedIds.length > 0 && selectedIds.length < teachers.length"
                @change="handleSelectAll"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </th>
            <!-- Column Headers -->
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              @click="column.sortable ? handleSort(column.key) : null"
            >
              <div class="flex items-center gap-1">
                {{ column.label }}
                <div v-if="column.sortable" class="flex flex-col">
                  <svg
                    :class="[
                      'w-3 h-3',
                      sortField === column.key && sortDirection === 'asc'
                        ? 'text-blue-600'
                        : 'text-gray-400'
                    ]"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" />
                  </svg>
                  <svg
                    :class="[
                      'w-3 h-3 -mt-1',
                      sortField === column.key && sortDirection === 'desc'
                        ? 'text-blue-600'
                        : 'text-gray-400'
                    ]"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                  </svg>
                </div>
              </div>
            </th>
            <!-- Actions -->
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr
            v-for="teacher in teachers"
            :key="teacher.id"
            :class="[
              'hover:bg-gray-50 transition-colors',
              selectedIds.includes(teacher.id) ? 'bg-blue-50' : ''
            ]"
          >
            <!-- Select Checkbox -->
            <td class="px-6 py-4">
              <input
                type="checkbox"
                :checked="selectedIds.includes(teacher.id)"
                @change="$emit('select', teacher.id)"
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </td>
            <!-- Data Cells -->
            <td
              v-for="column in visibleColumns"
              :key="column.key"
              class="px-6 py-4 whitespace-nowrap"
            >
              <div v-if="column.key === 'id'" class="text-sm font-medium text-gray-900">
                {{ teacher.id }}
              </div>
              <div v-else-if="column.key === 'full_name'" class="flex items-center">
                <div class="flex-shrink-0 h-10 w-10">
                  <div class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <span class="text-sm font-medium text-gray-700">
                      {{ getInitials(teacher.full_name) }}
                    </span>
                  </div>
                </div>
                <div class="ml-4">
                  <div class="text-sm font-medium text-gray-900">
                    {{ teacher.full_name }}
                  </div>
                </div>
              </div>
              <div v-else-if="column.key === 'status'" class="text-sm text-gray-900">
                <span
                  :class="[
                    'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                    teacher.status === 'Active'
                      ? 'bg-green-100 text-green-800'
                      : teacher.status === 'Inactive'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  ]"
                >
                  {{ teacher.status }}
                </span>
              </div>
              <div v-else class="text-sm text-gray-900">
                {{ teacher[column.key] || '-' }}
              </div>
            </td>
            <!-- Actions -->
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <div class="flex gap-2">
                <button
                  @click="$emit('view', teacher)"
                  class="text-blue-600 hover:text-blue-900 transition-colors"
                  title="View Teacher"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
                <button
                  @click="$emit('edit', teacher)"
                  class="text-indigo-600 hover:text-indigo-900 transition-colors"
                  title="Edit Teacher"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button
                  @click="$emit('delete', teacher)"
                  class="text-red-600 hover:text-red-900 transition-colors"
                  title="Delete Teacher"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// Props
const props = defineProps({
  teachers: {
    type: Array,
    default: () => []
  },
  selectedIds: {
    type: Array,
    default: () => []
  },
  sortField: {
    type: String,
    default: ''
  },
  sortDirection: {
    type: String,
    default: 'asc'
  },
  columns: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['view', 'edit', 'delete', 'select', 'selectAll', 'sort'])

// Computed
const visibleColumns = computed(() => {
  return props.columns.filter(col => col.visible)
})

// Methods
const getInitials = (name) => {
  if (!name) return 'T'
  const parts = name.split(' ')
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return name[0].toUpperCase()
}

const handleSelectAll = (event) => {
  if (event.target.checked) {
    emit('selectAll', props.teachers.map(t => t.id))
  } else {
    emit('selectAll', [])
  }
}

const handleSort = (field) => {
  const newDirection = props.sortField === field && props.sortDirection === 'asc' ? 'desc' : 'asc'
  emit('sort', { field, direction: newDirection })
}
</script>

<style scoped>
/* Custom checkbox styles */
input[type="checkbox"]:indeterminate {
  background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M5.707 7.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4a1 1 0 0 0-1.414-1.414L7 8.586 5.707 7.293z'/%3e%3c/svg%3e");
  border-color: #3b82f6;
  background-color: #3b82f6;
}
</style>
