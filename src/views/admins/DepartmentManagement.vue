<template>
  <div class="flex flex-col gap-4 py-5">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between px-5">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Department Management</h1>
        <p class="text-gray-600 mt-1">Manage academic departments and their information</p>
      </div>
      
      <!-- Action Buttons -->
      <div class="flex gap-3 mt-4 md:mt-0">
        <button
          @click="openAddModal"
          class="inline-flex items-center gap-2 rounded-lg bg-[#235AA6] hover:bg-[#1e4a94] text-white px-4 py-2.5 transition-colors"
        >
          <Plus class="w-4 h-4" />
          Add Department
        </button>
        
        <button
          @click="exportData"
          class="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 transition-colors"
        >
          <Download class="w-4 h-4" />
          Export
        </button>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="flex flex-col md:flex-row md:items-center gap-4 px-5">
      <div class="relative max-w-md w-full">
        <input
          v-model="search"
          type="text"
          placeholder="Search departments..."
          class="w-full rounded-xl border border-gray-300 pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
        />
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
      </div>
    </div>

    <!-- Departments Table -->
    <div class="mx-5 bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <input type="checkbox" @change="selectAll" class="rounded border-gray-300" />
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Department Name
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Code
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Head of Department
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Students
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="department in filteredDepartments" :key="department.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap">
                <input 
                  type="checkbox" 
                  :value="department.id"
                  v-model="selectedIds"
                  class="rounded border-gray-300" 
                />
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ department.name }}</div>
                <div class="text-sm text-gray-500">{{ department.description }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ department.code }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ department.hod_name || 'Not Assigned' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ department.student_count }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span 
                  :class="department.status === 'Active' 
                    ? 'inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800'
                    : 'inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800'"
                >
                  {{ department.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div class="flex items-center gap-2">
                  <button
                    @click="viewDepartment(department)"
                    class="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                    title="View"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    @click="editDepartment(department)"
                    class="text-yellow-600 hover:text-yellow-900 p-1 rounded hover:bg-yellow-50"
                    title="Edit"
                  >
                    <Edit class="w-4 h-4" />
                  </button>
                  <button
                    @click="deleteDepartment(department)"
                    class="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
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
    <div class="flex items-center justify-between px-5">
      <div class="text-sm text-gray-700">
        Showing {{ ((currentPage - 1) * pageSize) + 1 }} to {{ Math.min(currentPage * pageSize, filteredDepartments.length) }} 
        of {{ filteredDepartments.length }} departments
      </div>
      <div class="flex items-center gap-2">
        <button
          @click="currentPage--"
          :disabled="currentPage === 1"
          class="px-3 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span class="px-3 py-2 text-sm font-medium text-gray-700">
          Page {{ currentPage }} of {{ totalPages }}
        </span>
        <button
          @click="currentPage++"
          :disabled="currentPage === totalPages"
          class="px-3 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Plus, Download, Search, Eye, Edit, Trash2 } from 'lucide-vue-next'

// State
const search = ref('')
const selectedIds = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

// Sample data - replace with actual API calls
const departments = ref([
  {
    id: 1,
    name: 'Information Technology and Communication',
    code: 'ITC',
    description: 'Computer Science and Information Technology',
    hod_name: 'Dr. John Smith',
    student_count: 245,
    status: 'Active',
    created_at: '2024-01-15',
  },
  {
    id: 2,
    name: 'Business Administration',
    code: 'BUS',
    description: 'Business and Management Studies',
    hod_name: 'Prof. Sarah Johnson',
    student_count: 189,
    status: 'Active',
    created_at: '2024-01-15',
  },
  {
    id: 3,
    name: 'Arts and Humanities',
    code: 'ART',
    description: 'Liberal Arts and Humanities',
    hod_name: 'Dr. Michael Brown',
    student_count: 156,
    status: 'Active',
    created_at: '2024-01-15',
  },
  {
    id: 4,
    name: 'Engineering',
    code: 'ENG',
    description: 'Engineering and Applied Sciences',
    hod_name: null,
    student_count: 87,
    status: 'Inactive',
    created_at: '2024-01-15',
  },
])

// Computed
const filteredDepartments = computed(() => {
  let filtered = departments.value

  if (search.value.trim()) {
    const query = search.value.toLowerCase()
    filtered = filtered.filter(dept => 
      dept.name.toLowerCase().includes(query) ||
      dept.code.toLowerCase().includes(query) ||
      (dept.hod_name && dept.hod_name.toLowerCase().includes(query))
    )
  }

  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredDepartments.value.length / pageSize.value)
})

// Methods
const openAddModal = () => {
  console.log('Open add department modal')
  // TODO: Implement add department modal
}

const viewDepartment = (department) => {
  console.log('View department:', department)
  // TODO: Implement view department modal
}

const editDepartment = (department) => {
  console.log('Edit department:', department)
  // TODO: Implement edit department modal
}

const deleteDepartment = (department) => {
  if (confirm(`Are you sure you want to delete the ${department.name} department?`)) {
    departments.value = departments.value.filter(d => d.id !== department.id)
    console.log('Deleted department:', department)
  }
}

const selectAll = (event) => {
  if (event.target.checked) {
    selectedIds.value = filteredDepartments.value.map(dept => dept.id)
  } else {
    selectedIds.value = []
  }
}

const exportData = () => {
  console.log('Export departments data')
  // TODO: Implement export functionality
}

onMounted(() => {
  // Load departments data
  console.log('Department Management loaded')
})
</script>
