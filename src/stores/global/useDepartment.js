import { ref, computed } from 'vue'
import axios from '@/stores/apis/axios'

// Global state for departments
const departments = ref([])
const loading = ref(false)
const error = ref(null)

export function useDepartment() {
  // Computed properties for easy access
  const departmentOptions = computed(() => {
    return departments.value.map(dept => ({
      id: dept.id,
      name: dept.department_name,
      value: dept.department_name,
      label: dept.department_name
    }))
  })

  const departmentNames = computed(() => {
    return departments.value.map(dept => dept.department_name)
  })

  // Get all departments from API
  const getAllDepartments = async () => {
    loading.value = true
    error.value = null
    
    try {
      console.log('🏢 Fetching all departments...')
      const response = await axios.get('/managements/get_all_department')
      
      // Handle different possible response structures
      if (response.data.all_department) {
        departments.value = response.data.all_department
      } else if (response.data.departments) {
        departments.value = response.data.departments
      } else if (Array.isArray(response.data)) {
        departments.value = response.data
      } else {
        departments.value = []
        console.warn('⚠️ Unexpected API response structure:', response.data)
      }
      
      console.log('✅ Departments fetched successfully:', departments.value.length, 'departments')
      return {
        success: true,
        data: departments.value,
        count: departments.value.length
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch departments'
      console.error('❌ Error fetching departments:', error.value)
      
      return {
        success: false,
        error: error.value,
        data: []
      }
    } finally {
      loading.value = false
    }
  }

  // Get department by ID
  const getDepartmentById = (id) => {
    return departments.value.find(dept => dept.id === id) || null
  }

  // Get department by name
  const getDepartmentByName = (name) => {
    return departments.value.find(dept => dept.department_name === name) || null
  }

  // Get department ID by name
  const getDepartmentId = (departmentName) => {
    const dept = departments.value.find(d => d.department_name === departmentName)
    return dept ? dept.id : null
  }

  // Clear departments data
  const clearDepartments = () => {
    departments.value = []
    error.value = null
  }

  // Refresh departments (force reload)
  const refreshDepartments = async () => {
    clearDepartments()
    return await getAllDepartments()
  }

  return {
    // State
    departments: computed(() => departments.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    
    // Computed properties
    departmentOptions,
    departmentNames,
    
    // Methods
    getAllDepartments,
    getDepartmentById,
    getDepartmentByName,
    getDepartmentId,
    clearDepartments,
    refreshDepartments
  }
}

// Auto-fetch departments when the module is first imported (optional)
// Uncomment the line below if you want departments to be fetched automatically
// getAllDepartments()
