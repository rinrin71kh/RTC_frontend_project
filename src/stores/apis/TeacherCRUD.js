import axios from 'axios'

// Base API configuration
const API_BASE_URL = 'http://localhost:3000'
const TEACHERS_ENDPOINT = '/teachers' // Teachers endpoint

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for debugging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

/**
 * Teacher CRUD Operations API
 */
export const TeacherCRUD = {

  /**
   * GET ALL TEACHERS
   * Fetches all teachers from the database
   * @param {Object} params - Query parameters for filtering, sorting, pagination
   * @returns {Promise<Array>} Array of teacher objects
   */
  async getAllTeachers(params = {}) {
    try {
      const response = await apiClient.get(TEACHERS_ENDPOINT, { params })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: 'Teachers fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Failed to fetch teachers'
      }
    }
  },

  /**
   * GET TEACHER BY ID
   * Fetches a single teacher by their ID
   * @param {string} teacherId - The teacher's ID
   * @returns {Promise<Object>} Teacher object
   */
  async getTeacherById(teacherId) {
    try {
      const response = await apiClient.get(`${TEACHERS_ENDPOINT}/${teacherId}`)
      return {
        success: true,
        data: response.data,
        message: 'Teacher fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to fetch teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * CREATE NEW TEACHER
   * Creates a new teacher record
   * @param {Object} teacherData - Teacher data object
   * @returns {Promise<Object>} Created teacher object
   */
  async createTeacher(teacherData) {
    try {
      // Generate new ID (you might want to implement a better ID generation strategy)
      const existingTeachers = await TeacherCRUD.getAllTeachers()
      const maxId = existingTeachers.data.reduce((max, teacher) => {
        const currentId = parseInt(teacher.id.replace('T', ''))
        return currentId > max ? currentId : max
      }, 1000)
      
      const newTeacher = {
        ...teacherData,
        id: `T${maxId + 1}`,
        status: 'Active',
        hire_date: new Date().toISOString().split('T')[0],
        experience_years: 0,
        created_at: new Date().toISOString()
      }

      const response = await apiClient.post(TEACHERS_ENDPOINT, newTeacher)
      return {
        success: true,
        data: response.data,
        message: 'Teacher created successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to create teacher'
      }
    }
  },

  /**
   * UPDATE TEACHER
   * Updates an existing teacher record
   * @param {string} teacherId - The teacher's ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated teacher object
   */
  async updateTeacher(teacherId, updateData) {
    try {
      const response = await apiClient.put(`${TEACHERS_ENDPOINT}/${teacherId}`, updateData)
      return {
        success: true,
        data: response.data,
        message: 'Teacher updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * PATCH TEACHER
   * Partially updates a teacher record
   * @param {string} teacherId - The teacher's ID
   * @param {Object} patchData - Partial data to update
   * @returns {Promise<Object>} Updated teacher object
   */
  async patchTeacher(teacherId, patchData) {
    try {
      const response = await apiClient.patch(`${TEACHERS_ENDPOINT}/${teacherId}`, patchData)
      return {
        success: true,
        data: response.data,
        message: 'Teacher updated successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to update teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * DELETE TEACHER
   * Deletes a teacher record
   * @param {string} teacherId - The teacher's ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  async deleteTeacher(teacherId) {
    try {
      await apiClient.delete(`${TEACHERS_ENDPOINT}/${teacherId}`)
      return {
        success: true,
        data: null,
        message: 'Teacher deleted successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: `Failed to delete teacher with ID: ${teacherId}`
      }
    }
  },

  /**
   * SEARCH TEACHERS
   * Searches teachers by various criteria
   * @param {Object} searchCriteria - Search parameters
   * @returns {Promise<Array>} Array of matching teachers
   */
  async searchTeachers(searchCriteria) {
    try {
      const params = {}
      
      // Build query parameters for json-server
      if (searchCriteria.q) {
        params.q = searchCriteria.q // Full-text search
      }
      if (searchCriteria.department) {
        params.department = searchCriteria.department
      }
      if (searchCriteria.program) {
        params.program = searchCriteria.program
      }
      if (searchCriteria.gender) {
        params.gender = searchCriteria.gender
      }
      if (searchCriteria.grade) {
        params.grade = searchCriteria.grade
      }
      if (searchCriteria.academic_year) {
        params.academic_year = searchCriteria.academic_year
      }

      const response = await apiClient.get(TEACHERS_ENDPOINT, { params })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: 'Search completed successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: 'Search failed'
      }
    }
  },

  /**
   * GET TEACHERS WITH PAGINATION
   * Fetches teachers with pagination support
   * @param {number} page - Page number (1-based)
   * @param {number} limit - Number of items per page
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} Paginated teachers data
   */
  async getTeachersPaginated(page = 1, limit = 25, filters = {}) {
    try {
      const params = {
        _page: page,
        _limit: limit,
        ...filters
      }

      const response = await apiClient.get(TEACHERS_ENDPOINT, { params })
      const totalCount = parseInt(response.headers['x-total-count'] || response.data.length)
      
      return {
        success: true,
        data: response.data,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit),
          hasNext: page < Math.ceil(totalCount / limit),
          hasPrev: page > 1
        },
        message: 'Teachers fetched successfully'
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        pagination: null,
        error: error.response?.data || error.message,
        message: 'Failed to fetch paginated teachers'
      }
    }
  },

  /**
   * GET TEACHERS BY DEPARTMENT
   * Fetches teachers filtered by department
   * @param {string} department - Department name
   * @returns {Promise<Array>} Array of teachers in the department
   */
  async getTeachersByDepartment(department) {
    try {
      const response = await apiClient.get(TEACHERS_ENDPOINT, {
        params: { department }
      })
      return {
        success: true,
        data: response.data,
        total: response.data.length,
        message: `Teachers from ${department} department fetched successfully`
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        error: error.response?.data || error.message,
        message: `Failed to fetch teachers from ${department} department`
      }
    }
  },

  /**
   * BULK DELETE TEACHERS
   * Deletes multiple teachers by their IDs
   * @param {Array<string>} teacherIds - Array of teacher IDs
   * @returns {Promise<Object>} Bulk deletion result
   */
  async bulkDeleteTeachers(teacherIds) {
    try {
      const deletePromises = teacherIds.map(id => 
        apiClient.delete(`${TEACHERS_ENDPOINT}/${id}`)
      )
      
      await Promise.all(deletePromises)
      
      return {
        success: true,
        data: null,
        deletedCount: teacherIds.length,
        message: `Successfully deleted ${teacherIds.length} teachers`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to delete some or all teachers'
      }
    }
  },

  /**
   * UPDATE TEACHER STATUS
   * Updates teacher active status
   * @param {string} teacherId - The teacher's ID
   * @param {boolean} active - Active status
   * @returns {Promise<Object>} Updated teacher object
   */
  async updateTeacherStatus(teacherId, active) {
    try {
      const response = await apiClient.patch(`${TEACHERS_ENDPOINT}/${teacherId}`, { active })
      return {
        success: true,
        data: response.data,
        message: `Teacher status updated to ${active ? 'active' : 'inactive'}`
      }
    } catch (error) {
      return {
        success: false,
        data: null,
        error: error.response?.data || error.message,
        message: 'Failed to update teacher status'
      }
    }
  }
}

// Export individual functions for convenience
export const {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  patchTeacher,
  deleteTeacher,
  searchTeachers,
  getTeachersPaginated,
  getTeachersByDepartment,
  bulkDeleteTeachers,
  updateTeacherStatus
} = TeacherCRUD

// Export default
export default TeacherCRUD
