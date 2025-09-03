import { ref, computed } from 'vue'
import axios from '@/stores/apis/axios'

// Global state for programs
const programs = ref([])
const loading = ref(false)
const error = ref(null)

export function useProgram() {
  // Computed properties for easy access
  const programOptions = computed(() => {
    return programs.value.map(program => ({
      id: program.id,
      name: program.program_name,
      value: program.program_name,
      label: program.program_name,
      degree_level: program.degree_level,
      duration_years: program.duration_years,
      department_id: program.department_id,
      sub_department_id: program.sub_department_id
    }))
  })

  const programNames = computed(() => {
    return programs.value.map(program => program.program_name)
  })

  // Get programs by department
  const programsByDepartment = computed(() => {
    return (departmentId) => {
      return programs.value.filter(program => program.department_id === departmentId)
    }
  })

  // Get programs by degree level
  const programsByDegreeLevel = computed(() => {
    return (degreeLevel) => {
      return programs.value.filter(program => program.degree_level === degreeLevel)
    }
  })

  // Get all programs from API
  const getAllPrograms = async () => {
    loading.value = true
    error.value = null
    
    try {
      console.log('🎓 Fetching all programs...')
      const response = await axios.get('/managements/get_all_program')
      
      // Handle different possible response structures
      if (response.data.programs) {
        programs.value = response.data.programs
      } else if (response.data.all_program) {
        programs.value = response.data.all_program
      } else if (Array.isArray(response.data)) {
        programs.value = response.data
      } else {
        programs.value = []
        console.warn('⚠️ Unexpected API response structure:', response.data)
      }
      
      console.log('✅ Programs fetched successfully:', programs.value.length, 'programs')
      return {
        success: true,
        data: programs.value,
        count: programs.value.length
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Failed to fetch programs'
      console.error('❌ Error fetching programs:', error.value)
      
      return {
        success: false,
        error: error.value,
        data: []
      }
    } finally {
      loading.value = false
    }
  }

  // Get program by ID
  const getProgramById = (id) => {
    return programs.value.find(program => program.id === id) || null
  }

  // Get program by name
  const getProgramByName = (name) => {
    return programs.value.find(program => program.program_name === name) || null
  }

  // Get program ID by name
  const getProgramId = (programName) => {
    const program = programs.value.find(p => p.program_name === programName)
    return program ? program.id : null
  }

  // Get programs by department ID
  const getProgramsByDepartmentId = (departmentId) => {
    return programs.value.filter(program => program.department_id === departmentId)
  }

  // Get programs by sub-department ID
  const getProgramsBySubDepartmentId = (subDepartmentId) => {
    return programs.value.filter(program => program.sub_department_id === subDepartmentId)
  }

  // Get unique degree levels
  const getDegreeLevels = computed(() => {
    const levels = [...new Set(programs.value.map(p => p.degree_level))]
    return levels.filter(level => level) // Remove null/undefined values
  })

  // Get unique duration years
  const getDurationYears = computed(() => {
    const durations = [...new Set(programs.value.map(p => p.duration_years))]
    return durations.filter(duration => duration) // Remove null/undefined values
  })

  // Clear programs data
  const clearPrograms = () => {
    programs.value = []
    error.value = null
  }

  // Refresh programs (force reload)
  const refreshPrograms = async () => {
    clearPrograms()
    return await getAllPrograms()
  }

  return {
    // State
    programs: computed(() => programs.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    
    // Computed properties
    programOptions,
    programNames,
    programsByDepartment,
    programsByDegreeLevel,
    getDegreeLevels,
    getDurationYears,
    
    // Methods
    getAllPrograms,
    getProgramById,
    getProgramByName,
    getProgramId,
    getProgramsByDepartmentId,
    getProgramsBySubDepartmentId,
    clearPrograms,
    refreshPrograms
  }
}

// Auto-fetch programs when the module is first imported (optional)
// Uncomment the line below if you want programs to be fetched automatically
// getAllPrograms()
